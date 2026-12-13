"use client";

import { useEffect } from "react";

/**
 * Client-side brand & media integrity guard:
 * prevents casual image/video right-click saving and drag-extraction
 * without interfering with form inputs, copy/paste in inputs, or accessibility.
 */
export default function SecurityShield() {
  useEffect(() => {
    const isMediaTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(target.closest("img, video, [data-protected-asset='true']"));
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (isMediaTarget(e.target)) {
        e.preventDefault();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      if (isMediaTarget(e.target)) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("dragstart", handleDragStart);
    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("dragstart", handleDragStart);
    };
  }, []);

  return null;
}
