/**
 * Site search on a page without the site's header (V6, the English homepage):
 * ⌘K / Ctrl+K opens the palette there too. The header listens for itself,
 * because there the palette also takes turns with the mobile menu.
 */
import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { isSearchShortcut, OPEN_SEARCH_EVENT, otherModalOpen } from "@/hooks/useSearchShortcut";

const CommandPalette = dynamic(() => import("@/components/search/CommandPalette"), {
  ssr: false,
});

export default function SearchShortcut() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const show = () => {
      if (open || !otherModalOpen()) setOpen(true);
    };
    const onKeyDown = (e) => {
      if (!isSearchShortcut(e) || (!open && otherModalOpen())) return;
      e.preventDefault();
      setOpen(!open);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_SEARCH_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_SEARCH_EVENT, show);
    };
  }, [open]);

  return open ? <CommandPalette onClose={close} /> : null;
}
