"use client";

import Link from "next/link";

export default function Logo({
  className = "h-8 sm:h-11 w-auto",
  style,
  light = false,
}: {
  className?: string;
  style?: React.CSSProperties;
  light?: boolean;
}) {
  return (
    <Link href="/" className="inline-flex items-center gap-2 shrink-0 group">
      <img
        src={light ? "/images/logo-full-light.png" : "/images/logo-full.png"}
        alt="RailQuick"
        width={1024}
        height={341}
        className={`${className} object-contain transition-all duration-300 group-hover:opacity-90`}
        style={style}
      />
    </Link>
  );
}
