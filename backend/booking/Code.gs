/**
 * Booking API for the portfolio site (Google Apps Script web app).
 *
 * GET  ?action=availability  -> { ok, slotMinutes, timeZone, slots: [ISO UTC start, ...] }
 * POST { start, name, email, notes, language, visitorTimeZone, website, turnstileToken }
 *                            -> { ok, booking: { start, end, meetUrl } } | { ok: false, error }
 *
 * The client sends the POST body as text/plain so the browser does not send a
 * CORS preflight (Apps Script web apps cannot answer OPTIONS requests).
 *
 * Requires the "Google Calendar API" advanced service (see appsscript.json).
 *
 * Visitor e-mails: a confirmation right after booking, and a reminder about an hour
 * before the call. The reminder needs a time trigger: run installReminderTrigger()
 * once from the editor (Run > installReminderTrigger) and approve the permissions.
 */

const CONFIG = {
  calendarId: 'primary',
  /** Shown in the invite's title; nothing the visitor types ever goes into the invite. */
  ownerName: 'Metin Akdaş',
  /** Owner's time zone; working hours below are read in this zone. */
  timeZone: 'Europe/Istanbul',
  slotMinutes: 30,
  /** Free time kept before and after every busy block. */
  bufferMinutes: 15,
  minNoticeHours: 12,
  maxDaysAhead: 21,
  /**
   * ISO weekday (1 = Monday ... 7 = Sunday) -> list of [start, end] in owner time.
   * Weekdays 09:00-18:00 are office hours, so calls go in the evening; weekends are open in the daytime.
   * Keep src/features/booking/bookingApi.ts (development mock) in step with this.
   */
  workingHours: {
    1: [['18:00', '21:00']],
    2: [['18:00', '21:00']],
    3: [['18:00', '21:00']],
    4: [['18:00', '21:00']],
    5: [['18:00', '21:00']],
    6: [['10:00', '18:00']],
    7: [['10:00', '18:00']],
  },
  maxNameLength: 100,
  /** The longest address the mail standards allow. */
  maxEmailLength: 254,
  maxNotesLength: 1000,
  /** One booking per e-mail address within this window. */
  perEmailCooldownSeconds: 60 * 60,
  /** Hard cap on bookings made through the site per calendar day (UTC). */
  maxBookingsPerDay: 10,
  /** Where visitors' replies to the confirmation and reminder e-mails go. */
  replyTo: 'mail@metinakdas.com',
  /** The reminder goes out when the call is at most this far away (checked every 15 minutes). */
  reminderLeadMinutes: 75,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const AVAILABILITY_CACHE_KEY = 'availability:v1';
const CONTROL_CHARACTERS = /[\u0000-\u001F\u007F]/g;
const CONTROL_CHARACTERS_EXCEPT_NEWLINE = /[\u0000-\u0009\u000B-\u001F\u007F]/g;

/**
 * The mailbox an address delivers to, for the per-address limit: "+tags" are dropped
 * everywhere and dots in Gmail names too, so name+1@gmail.com or n.a.m.e@gmail.com
 * count as the same person.
 */
function mailboxKey(email) {
  const at = email.lastIndexOf('@');
  let local = email.slice(0, at).split('+')[0];
  let domain = email.slice(at + 1);
  if (domain === 'googlemail.com') domain = 'gmail.com';
  if (domain === 'gmail.com') local = local.replace(/\./g, '');
  return local + '@' + domain;
}

/**
 * Asks Cloudflare whether the Turnstile token from the booking form is genuine and fresh.
 * Without a TURNSTILE_SECRET Script Property the check is off (returns true).
 */
function passesTurnstile(token) {
  const secret = PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET');
  if (!secret) return true;
  if (!token || token.length > 2048) return false;
  try {
    const response = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'post',
      payload: { secret: secret, response: token },
      muteHttpExceptions: true,
    });
    const result = JSON.parse(response.getContentText() || '{}');
    return result.success === true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

/** Short fixed-length fingerprint of a string, for use in cache keys. */
function digest(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text)
    .map(function (byte) {
      return ((byte + 256) % 256).toString(16).padStart(2, '0');
    })
    .join('');
}
const AVAILABILITY_CACHE_SECONDS = 60;
const MINUTE_MS = 60 * 1000;

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'availability';
  if (action !== 'availability') return respond({ ok: false, error: 'invalid' });

  try {
    const cache = CacheService.getScriptCache();
    const cached = cache.get(AVAILABILITY_CACHE_KEY);
    if (cached) return respond(JSON.parse(cached));

    const payload = {
      ok: true,
      slotMinutes: CONFIG.slotMinutes,
      timeZone: CONFIG.timeZone,
      slots: computeFreeSlots(new Date()).map((slot) => slot.toISOString()),
    };
    cache.put(AVAILABILITY_CACHE_KEY, JSON.stringify(payload), AVAILABILITY_CACHE_SECONDS);
    return respond(payload);
  } catch (error) {
    console.error(error);
    return respond({ ok: false, error: 'server' });
  }
}

function doPost(e) {
  let request;
  try {
    request = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (error) {
    return respond({ ok: false, error: 'invalid' });
  }
  // `null`, a number or a list are valid JSON but not a request.
  if (!request || typeof request !== 'object' || Array.isArray(request)) return respond({ ok: false, error: 'invalid' });

  // Honeypot: real visitors never see or fill this field. A script that does gets an answer that
  // looks like success (nothing is booked), so it has no reason to try again differently.
  if (request.website) {
    const fakeStart = new Date(String(request.start || ''));
    const safeStart = isNaN(fakeStart.getTime()) ? new Date() : fakeStart;
    return respond({
      ok: true,
      booking: {
        start: safeStart.toISOString(),
        end: new Date(safeStart.getTime() + CONFIG.slotMinutes * MINUTE_MS).toISOString(),
        meetUrl: null,
      },
    });
  }

  // The name is one line of text; control characters never belong in either field.
  const name = String(request.name || '').replace(CONTROL_CHARACTERS, ' ').replace(/\s+/g, ' ').trim();
  const email = String(request.email || '').trim().toLowerCase();
  const notes = String(request.notes || '').replace(CONTROL_CHARACTERS_EXCEPT_NEWLINE, '').trim();
  const language = request.language === 'en' ? 'en' : 'tr';
  // An IANA name like "Europe/Istanbul": anything else is dropped, so it cannot add lines to the owner's mail.
  const visitorTimeZone = /^[A-Za-z0-9_+\-\/]{1,64}$/.test(String(request.visitorTimeZone || '')) ? String(request.visitorTimeZone) : '';
  const start = new Date(String(request.start || ''));

  if (!name || name.length > CONFIG.maxNameLength) return respond({ ok: false, error: 'invalid' });
  if (email.length > CONFIG.maxEmailLength || !EMAIL_PATTERN.test(email)) return respond({ ok: false, error: 'invalid' });
  if (notes.length > CONFIG.maxNotesLength) return respond({ ok: false, error: 'invalid' });
  if (isNaN(start.getTime())) return respond({ ok: false, error: 'invalid' });

  // Cheap rejection first: a start that is not among the published free slots can never be
  // booked, so it must not take the lock or cost a calendar query (junk requests stay cheap).
  const published = CacheService.getScriptCache().get(AVAILABILITY_CACHE_KEY);
  if (published) {
    try {
      const slots = JSON.parse(published).slots || [];
      if (slots.indexOf(start.toISOString()) === -1) return respond({ ok: false, error: 'slot_taken' });
    } catch (error) {
      // An unreadable cache entry is ignored; the live check below decides.
    }
  }

  // Bot check (Cloudflare Turnstile). Switched on by saving the widget's secret key as the
  // Script Property TURNSTILE_SECRET (Project Settings → Script Properties); never in this file.
  if (!passesTurnstile(String(request.turnstileToken || ''))) return respond({ ok: false, error: 'verification' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10 * 1000)) return respond({ ok: false, error: 'server' });

  try {
    const cache = CacheService.getScriptCache();
    // Hashed: cache keys are limited to 250 characters and an address may be 254.
    const emailKey = 'booked:' + digest(mailboxKey(email));
    if (cache.get(emailKey)) return respond({ ok: false, error: 'rate_limited' });

    const properties = PropertiesService.getScriptProperties();
    const dayKey = 'count:' + new Date().toISOString().slice(0, 10);
    const todayCount = Number(properties.getProperty(dayKey) || 0);
    if (todayCount >= CONFIG.maxBookingsPerDay) return respond({ ok: false, error: 'daily_full' });

    // Re-check against the live calendar while holding the lock.
    const isStillFree = computeFreeSlots(new Date()).some((slot) => slot.getTime() === start.getTime());
    if (!isStillFree) return respond({ ok: false, error: 'slot_taken' });

    const end = new Date(start.getTime() + CONFIG.slotMinutes * MINUTE_MS);
    const event = Calendar.Events.insert(
      {
        // The invite is mailed to the address typed in, so it carries only fixed text: someone
        // misusing the form cannot put their own words (or links) in front of a stranger.
        // What the visitor wrote reaches the owner separately (notifyOwner below).
        summary: (language === 'en' ? 'Call with ' : 'Görüşme: ') + CONFIG.ownerName,
        description:
          language === 'en'
            ? 'Booked on ' + CONFIG.ownerName + "'s portfolio site. Join with the Google Meet link."
            : CONFIG.ownerName + ' portföy sitesinden ayarlandı. Google Meet bağlantısıyla katılabilirsin.',
        start: { dateTime: start.toISOString() },
        end: { dateTime: end.toISOString() },
        attendees: [{ email: email }],
        // The guest cannot pass the invite on or see who else is invited.
        guestsCanInviteOthers: false,
        guestsCanSeeOtherGuests: false,
        // Kept with the event for the owner; private properties are never shown to guests.
        extendedProperties: {
          private: { source: 'portfolio', visitorName: name.slice(0, 100), visitorTimeZone: visitorTimeZone, language: language },
        },
        conferenceData: {
          createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: 'hangoutsMeet' } },
        },
        reminders: { useDefault: true },
      },
      CONFIG.calendarId,
      { conferenceDataVersion: 1, sendUpdates: 'all' },
    );

    notifyOwner(event, { name: name, email: email, notes: notes, visitorTimeZone: visitorTimeZone, start: start });
    mailVisitor('confirmation', { email: email, start: start, meetUrl: event.hangoutLink, language: language, timeZone: visitorTimeZone });
    cache.put(emailKey, '1', CONFIG.perEmailCooldownSeconds);
    cache.remove(AVAILABILITY_CACHE_KEY);
    properties.setProperty(dayKey, String(todayCount + 1));
    // Earlier days' counters are no longer needed.
    properties.getKeys().forEach((key) => {
      if (key.indexOf('count:') === 0 && key !== dayKey) properties.deleteProperty(key);
    });

    return respond({
      ok: true,
      booking: { start: start.toISOString(), end: end.toISOString(), meetUrl: event.hangoutLink || null },
    });
  } catch (error) {
    console.error(error);
    return respond({ ok: false, error: 'server' });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Mails the owner (the account the script runs as) what the visitor wrote: plain
 * text to the owner's own inbox only, never to the visitor. A failed mail does not
 * undo the booking.
 */
function notifyOwner(event, visitor) {
  try {
    const owner = Session.getEffectiveUser().getEmail();
    if (!owner) return;
    MailApp.sendEmail({
      to: owner,
      subject: 'Yeni görüşme: ' + visitor.name.slice(0, 60),
      body: [
        'Zaman: ' + Utilities.formatDate(visitor.start, CONFIG.timeZone, 'yyyy-MM-dd HH:mm') + ' (' + CONFIG.timeZone + ')',
        'Ad: ' + visitor.name,
        'E-posta: ' + visitor.email,
        visitor.visitorTimeZone ? 'Ziyaretçi saat dilimi: ' + visitor.visitorTimeZone : '',
        visitor.notes ? '\nNot:\n' + visitor.notes : '',
        event.htmlLink ? '\nEtkinlik: ' + event.htmlLink : '',
      ]
        .filter(Boolean)
        .join('\n'),
    });
  } catch (error) {
    console.error(error);
  }
}

const MONTHS = {
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
const WEEKDAYS = {
  tr: ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
};

/** "1 Aralık 2026 Salı, 18:30 (Türkiye saati)" in the visitor's zone, or Turkey's when it is unknown. */
function formatWhen(date, timeZone, language) {
  let zone = timeZone || CONFIG.timeZone;
  let parts;
  try {
    parts = Utilities.formatDate(date, zone, 'yyyy|M|d|u|HH:mm').split('|');
  } catch (error) {
    zone = CONFIG.timeZone;
    parts = Utilities.formatDate(date, zone, 'yyyy|M|d|u|HH:mm').split('|');
  }
  const month = MONTHS[language][Number(parts[1]) - 1];
  const weekday = WEEKDAYS[language][Number(parts[3]) - 1];
  const zoneText = zone === CONFIG.timeZone ? (language === 'en' ? 'Turkey time' : 'Türkiye saati') : zone;
  return language === 'en'
    ? weekday + ', ' + parts[2] + ' ' + month + ' ' + parts[0] + ', ' + parts[4] + ' (' + zoneText + ')'
    : parts[2] + ' ' + month + ' ' + parts[0] + ' ' + weekday + ', ' + parts[4] + ' (' + zoneText + ')';
}

/**
 * Confirmation or reminder to the visitor. Like the invite, it carries only fixed text, the
 * time and the Meet link: nothing typed into the form reaches the inbox of the address typed in.
 * A failed mail does not undo the booking.
 */
function mailVisitor(kind, call) {
  const meetUrl = /^https:\/\/meet\.google\.com\/[a-z0-9-]+$/i.test(String(call.meetUrl || '')) ? call.meetUrl : '';
  if (!meetUrl) return false;
  const en = call.language === 'en';
  const when = formatWhen(call.start, call.timeZone, en ? 'en' : 'tr');
  const isReminder = kind === 'reminder';
  const lines = en
    ? ['Hi,', '', isReminder ? 'A reminder: your call with ' + CONFIG.ownerName + ' starts in about an hour.' : 'Your call with ' + CONFIG.ownerName + ' is booked.', '']
    : ['Merhaba,', '', isReminder ? 'Hatırlatma: ' + CONFIG.ownerName + ' ile görüşmen yaklaşık bir saat sonra.' : CONFIG.ownerName + ' ile görüşmen ayarlandı.', ''];
  lines.push(
    (en ? 'When: ' : 'Zaman: ') + when,
    (en ? 'Length: ' : 'Süre: ') + CONFIG.slotMinutes + (en ? ' minutes' : ' dakika'),
    'Google Meet: ' + meetUrl,
    '',
    en
      ? 'At the time of the call, just open the link. If you cannot make it, reply to this e-mail.'
      : 'Görüşme saatinde bağlantıyı açman yeterli. Gelemeyeceksen bu e-postayı yanıtlayabilirsin.',
    '',
    CONFIG.ownerName,
  );
  const subject = en
    ? (isReminder ? 'Reminder: your call with ' : 'Booked: your call with ') + CONFIG.ownerName
    : (isReminder ? 'Hatırlatma: ' : 'Görüşmen ayarlandı: ') + CONFIG.ownerName;
  try {
    MailApp.sendEmail({ to: call.email, replyTo: CONFIG.replyTo, name: CONFIG.ownerName, subject: subject, body: lines.join('\n') });
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

/**
 * Time trigger (every 15 minutes): mails a reminder for site bookings that start within
 * reminderLeadMinutes. Each call gets one reminder; cancelled calls and declined invites none.
 */
function sendReminders() {
  const now = new Date();
  const response = Calendar.Events.list(CONFIG.calendarId, {
    timeMin: new Date(now.getTime() + 10 * MINUTE_MS).toISOString(),
    timeMax: new Date(now.getTime() + CONFIG.reminderLeadMinutes * MINUTE_MS).toISOString(),
    singleEvents: true,
    privateExtendedProperty: 'source=portfolio',
  });
  (response.items || []).forEach((event) => {
    const props = (event.extendedProperties && event.extendedProperties.private) || {};
    if (event.status === 'cancelled' || props.reminded) return;
    const start = new Date(event.start && event.start.dateTime);
    // timeMin matches calls that are already running too: only calls that have not started get a reminder.
    if (isNaN(start.getTime()) || start.getTime() < now.getTime() + 10 * MINUTE_MS) return;
    // Events created before the language was stored: the title tells.
    const language = props.language || (/^Call with /.test(event.summary || '') ? 'en' : 'tr');
    let isSent = false;
    (event.attendees || []).forEach((guest) => {
      if (guest.organizer || guest.self || guest.responseStatus === 'declined' || !guest.email) return;
      const call = { email: guest.email, start: start, meetUrl: event.hangoutLink, language: language, timeZone: props.visitorTimeZone };
      isSent = mailVisitor('reminder', call) || isSent;
    });
    if (!isSent) return;
    props.reminded = '1';
    Calendar.Events.patch({ extendedProperties: { private: props } }, CONFIG.calendarId, event.id, { sendUpdates: 'none' });
  });
}

/** Run once from the editor: (re)creates the 15-minute trigger for sendReminders. */
function installReminderTrigger() {
  ScriptApp.getProjectTriggers().forEach((trigger) => {
    if (trigger.getHandlerFunction() === 'sendReminders') ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger('sendReminders').timeBased().everyMinutes(15).create();
}

/** Every slot start inside working hours that is far enough ahead and does not touch a busy block. */
function computeFreeSlots(now) {
  const earliest = now.getTime() + CONFIG.minNoticeHours * 60 * MINUTE_MS;
  const candidates = [];

  for (let dayOffset = 0; dayOffset <= CONFIG.maxDaysAhead; dayOffset++) {
    const day = new Date(now.getTime() + dayOffset * 24 * 60 * MINUTE_MS);
    const dateText = Utilities.formatDate(day, CONFIG.timeZone, 'yyyy-MM-dd');
    const isoWeekday = Number(Utilities.formatDate(day, CONFIG.timeZone, 'u'));
    const ranges = CONFIG.workingHours[isoWeekday] || [];

    ranges.forEach(([from, to]) => {
      const rangeStart = ownerTime(dateText, from);
      const rangeEnd = ownerTime(dateText, to);
      for (let t = rangeStart.getTime(); t + CONFIG.slotMinutes * MINUTE_MS <= rangeEnd.getTime(); t += CONFIG.slotMinutes * MINUTE_MS) {
        if (t >= earliest) candidates.push(new Date(t));
      }
    });
  }
  if (candidates.length === 0) return [];

  const busy = fetchBusyBlocks(candidates[0], new Date(candidates[candidates.length - 1].getTime() + CONFIG.slotMinutes * MINUTE_MS));
  const buffer = CONFIG.bufferMinutes * MINUTE_MS;

  return candidates.filter((slot) => {
    const slotStart = slot.getTime() - buffer;
    const slotEnd = slot.getTime() + CONFIG.slotMinutes * MINUTE_MS + buffer;
    return !busy.some((block) => block.start < slotEnd && block.end > slotStart);
  });
}

function fetchBusyBlocks(from, to) {
  const response = Calendar.Freebusy.query({
    timeMin: new Date(from.getTime() - CONFIG.bufferMinutes * MINUTE_MS).toISOString(),
    timeMax: new Date(to.getTime() + CONFIG.bufferMinutes * MINUTE_MS).toISOString(),
    items: [{ id: CONFIG.calendarId }],
  });
  // Fail closed: if the calendar could not be read, offering every slot would double-book real events.
  const calendars = response.calendars || {};
  const ids = Object.keys(calendars);
  const calendar = calendars[CONFIG.calendarId] || (ids.length === 1 ? calendars[ids[0]] : null);
  if (!calendar || (calendar.errors && calendar.errors.length)) {
    throw new Error('Free/busy unavailable: ' + JSON.stringify(calendar ? calendar.errors : ids));
  }
  return (calendar.busy || []).map((block) => ({
    start: new Date(block.start).getTime(),
    end: new Date(block.end).getTime(),
  }));
}

/** "2026-11-27" + "10:00" read as wall-clock time in the owner's zone. */
function ownerTime(dateText, timeText) {
  const noon = new Date(dateText + 'T12:00:00Z');
  const offset = Utilities.formatDate(noon, CONFIG.timeZone, 'XXX'); // e.g. +03:00
  return new Date(dateText + 'T' + timeText + ':00' + offset);
}

function respond(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
