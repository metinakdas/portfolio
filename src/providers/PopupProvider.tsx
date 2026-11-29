import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';

import type { TopicOption } from '@/features/contact/validation';

export type PopupId = 'order' | 'soon' | 'thanks';

export interface PopupOptions {
  /** Order popup: topic already picked in the message form. */
  topic?: TopicOption;
}

interface PopupContextValue {
  activePopup: PopupId | null;
  popupOptions: PopupOptions;
  openPopup: (id: PopupId, options?: PopupOptions) => void;
  closePopup: () => void;
}

const PopupContext = createContext<PopupContextValue | null>(null);

const NO_OPTIONS: PopupOptions = {};

/** Holds which modal (order form, "templates soon", "thank you") is open, and how it was opened. */
export function PopupProvider({ children }: PropsWithChildren) {
  const [activePopup, setActivePopup] = useState<PopupId | null>(null);
  const [popupOptions, setPopupOptions] = useState<PopupOptions>(NO_OPTIONS);

  const openPopup = useCallback((id: PopupId, options: PopupOptions = NO_OPTIONS) => {
    setPopupOptions(options);
    setActivePopup(id);
  }, []);
  const closePopup = useCallback(() => setActivePopup(null), []);

  const value = useMemo(
    () => ({ activePopup, popupOptions, openPopup, closePopup }),
    [activePopup, popupOptions, openPopup, closePopup],
  );

  return <PopupContext.Provider value={value}>{children}</PopupContext.Provider>;
}

export const usePopup = (): PopupContextValue => {
  const context = useContext(PopupContext);
  if (!context) {
    throw new Error('usePopup must be used within a PopupProvider');
  }
  return context;
};
