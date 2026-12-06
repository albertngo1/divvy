import { useEffect, useRef } from "react";

// Move keyboard focus into a dialog when it opens and hand it back when it closes, so a
// keyboard user lands on the dialog instead of behind it. (Escape is handled once, in App.)
export function useDialogFocus<T extends HTMLElement>(open: boolean) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const id = window.setTimeout(() => ref.current?.focus({ preventScroll: true }), 30);
    return () => {
      clearTimeout(id);
      if (prev && document.contains(prev) && prev !== document.body) prev.focus({ preventScroll: true });
    };
  }, [open]);
  return ref;
}
