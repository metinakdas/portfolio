import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';

interface RevealScopeValue {
  isRevealed: boolean;
  reveal: () => void;
}

const RevealScopeContext = createContext<RevealScopeValue | null>(null);

/**
 * Groups a heading with its hand-drawn decorations: when the heading starts
 * its reveal, the decorations fade in after it.
 */
export function RevealScope({ children }: PropsWithChildren) {
  const [isRevealed, setIsRevealed] = useState(false);
  const value = useMemo(() => ({ isRevealed, reveal: () => setIsRevealed(true) }), [isRevealed]);
  return <RevealScopeContext.Provider value={value}>{children}</RevealScopeContext.Provider>;
}

export const useRevealScope = (): RevealScopeValue | null => useContext(RevealScopeContext);
