import React from "react";

interface GlyphoraLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export function GlyphoraLogo({ size = 22, showWordmark = true, className = "" }: GlyphoraLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 256 256"
        width={size}
        height={size}
        aria-hidden="true"
        className="shrink-0 text-teal-400"
      >
        <rect x="84" y="40" width="88" height="28" rx="14" fill="currentColor" />
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="
            M 72 86 H 184 A 14 14 0 0 1 198 100 V 102 A 14 14 0 0 1 184 116 H 72 A 14 14 0 0 1 58 102 V 100 A 14 14 0 0 1 72 86 Z
            M 104 94 A 7 7 0 1 0 104 108 A 7 7 0 1 0 104 94 Z
            M 152 94 A 7 7 0 1 0 152 108 A 7 7 0 1 0 152 94 Z
          "
        />
        <rect x="92" y="134" width="72" height="28" rx="14" fill="currentColor" />
        <rect x="34" y="182" width="188" height="32" rx="16" fill="currentColor" />
      </svg>
      {showWordmark && (
        <span className="font-mono-studio font-semibold tracking-[0.14em] text-sm text-zinc-100">
          GLYPHORA
        </span>
      )}
    </span>
  );
}
