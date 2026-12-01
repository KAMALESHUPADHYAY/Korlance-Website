"use client";

import Image from "next/image";
import { useState } from "react";

interface KorlanceLogoProps {
  size?: number;
  lightText?: boolean;
  subtitle?: string;
}

export function KorlanceLogo({
  size = 40,
  lightText = false,
  subtitle,
}: KorlanceLogoProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="inline-flex items-center gap-3 select-none">
      {!imgError ? (
        <div
          className={`inline-flex items-center rounded-xl ${
            lightText ? "bg-white px-2.5 py-1 shadow-sm" : ""
          }`}
        >
          <Image
            src="/logo.png"
            alt="Korlance"
            width={160}
            height={size}
            unoptimized
            onError={() => setImgError(true)}
            className="w-auto object-contain shrink-0"
            style={{ height: size }}
          />
        </div>
      ) : (
        <div className="inline-flex items-center gap-2.5">
          <div
            className="korlance-gradient rounded-xl flex items-center justify-center text-white font-extrabold shadow-md shadow-indigo-500/25 shrink-0"
            style={{ width: size, height: size, fontSize: Math.round(size * 0.55) }}
            aria-hidden="true"
          >
            K
          </div>
          <span
            className={`font-extrabold tracking-tight text-lg ${
              lightText ? "text-white" : "text-slate-900"
            }`}
          >
            Korlance
          </span>
        </div>
      )}
      {subtitle ? (
        <div
          className={`hidden sm:block border-l pl-3 text-[11px] font-semibold leading-tight ${
            lightText
              ? "border-slate-700 text-indigo-200"
              : "border-slate-200 text-slate-500"
          }`}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
}
