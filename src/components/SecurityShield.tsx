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

    // Prevent pinch-to-zoom on iOS Safari / Android & browser shortcut/wheel zoom everywhere
    const preventGesture = (e: Event) => {
      e.preventDefault();
    };

    const handleMultiTouch = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };

    const handleWheelZoom = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
      }
    };

    const handleKeyZoom = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ["+", "=", "-", "_", "0"].includes(e.key)) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("dragstart", handleDragStart);
    document.addEventListener("gesturestart", preventGesture, { passive: false });
    document.addEventListener("gesturechange", preventGesture, { passive: false });
    document.addEventListener("gestureend", preventGesture, { passive: false });
    document.addEventListener("touchstart", handleMultiTouch, { passive: false });
    document.addEventListener("touchmove", handleMultiTouch, { passive: false });
    window.addEventListener("wheel", handleWheelZoom, { passive: false });
    window.addEventListener("keydown", handleKeyZoom);
    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("dragstart", handleDragStart);
      document.removeEventListener("gesturestart", preventGesture);
      document.removeEventListener("gesturechange", preventGesture);
      document.removeEventListener("gestureend", preventGesture);
      document.removeEventListener("touchstart", handleMultiTouch);
      document.removeEventListener("touchmove", handleMultiTouch);
      window.removeEventListener("wheel", handleWheelZoom);
      window.removeEventListener("keydown", handleKeyZoom);
    };
  }, []);

  return null;
}
