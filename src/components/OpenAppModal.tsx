"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

interface OpenAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultEmail?: string;
  defaultCity?: string;
}

export default function OpenAppModal({
  isOpen,
  onClose,
}: OpenAppModalProps) {
  const router = useRouter();

  useEffect(() => {
    router.prefetch("/app");
  }, [router]);

  useEffect(() => {
    if (!isOpen) return;
    onClose();
    router.push("/app");
  }, [isOpen, onClose, router]);

  return null;
}
