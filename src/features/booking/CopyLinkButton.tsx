import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PillButton, type PillButtonProps } from '@/components/ui/PillButton';
import { canCopyText, copyText } from '@/utils/clipboard';

const COPIED_MS = 2000;

/** "Copy link" button; shows "Copied" for a moment. Not rendered where copying is unsupported. */
export function CopyLinkButton({ url, label, size }: { url: string; label?: string; size?: PillButtonProps['size'] }) {
  const { t } = useTranslation();
  const [isCopied, setIsCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  if (!canCopyText) return null;

  return (
    <PillButton
      label={isCopied ? t('booking.copied') : (label ?? t('booking.copyLink'))}
      variant="light"
      size={size}
      onPress={async () => {
        if (!(await copyText(url))) return;
        setIsCopied(true);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setIsCopied(false), COPIED_MS);
      }}
    />
  );
}
