// Small product drawings for the banner, one per family, in the banner's own slate and green tones.

const frame = "M20 79 121 133 216 78 119 34Z";

export function FamilyDrawing({ family, className }: { family: string; className?: string }) {
  const head = (
    <>
      <defs>
        <linearGradient id="fd-face" x1="0" x2=".7" y1="0" y2="1">
          <stop stopColor="#dcefe6" />
          <stop offset="1" stopColor="#5f9a86" />
        </linearGradient>
      </defs>
      <path d={frame} strokeDasharray="3 5" opacity=".45" />
    </>
  );
  const common = { viewBox: "0 0 244 143", fill: "none", stroke: "#9fcbbd", strokeWidth: 1.2, strokeLinejoin: "round" as const, className, "aria-hidden": true };
  if (["ring", "iron", "spool"].includes(family))
    return (
      <svg {...common}>
        {head}
        <g transform="rotate(-12 110 75)">
          <ellipse cx="112" cy="88" rx="73" ry="34" fill="#3f6f62" />
          <path d="M39 56v32a73 34 0 0 0 146 0V56" fill="#3d685f" />
          <ellipse cx="112" cy="56" rx="73" ry="34" fill="url(#fd-face)" />
          <ellipse cx="112" cy="56" rx="39" ry="18" fill="#17352f" />
          <path d="M74 57q38-13 76 0" stroke="#5f8a82" />
          <path d="M47 80q62 47 130 1" stroke="#78a79a" />
        </g>
      </svg>
    );
  if (family === "rod" || family === "i")
    return (
      <svg {...common}>
        {head}
        <g transform="rotate(-23 120 71)">
          <rect x="32" y="47" width="173" height="48" rx="7" fill="url(#fd-face)" />
          <ellipse cx="34" cy="71" rx="12" ry="24" fill="#3f6b61" />
          <path d="M36 32H200M36 26v12M200 26v12M39 104H202" strokeDasharray="3 3" />
        </g>
      </svg>
    );
  if (family === "cable" || family === "flex")
    return (
      <svg {...common}>
        {head}
        <g transform="rotate(-24 110 68)">
          <path d="M10 69h216" stroke="#d6b877" strokeWidth="10" />
          <rect x="56" y="31" width="111" height="80" rx="18" fill="#4b6f67" />
          <path d="M65 41h94v55H65Z" fill="url(#fd-face)" />
          <ellipse cx="68" cy="71" rx="20" ry="39" fill="#305b55" />
          <ellipse cx="68" cy="71" rx="10" ry="19" fill="#0f302c" />
          <path d="M8 71h61" stroke="#d6b877" strokeWidth="10" />
          <path d="M86 72h80M89 78h75" stroke="#254a43" />
          <path d="M103 64h22v18h-22Z" fill="#7aa89b" />
        </g>
      </svg>
    );
  if (family === "trafo")
    return (
      <svg {...common}>
        {head}
        <g transform="rotate(-14 120 74)">
          <rect x="38" y="30" width="166" height="86" rx="6" fill="#4b6f67" />
          <rect x="48" y="40" width="146" height="66" rx="4" fill="#2a4a44" />
          <rect x="88" y="22" width="66" height="102" rx="8" fill="url(#fd-face)" />
          <path d="M92 32h58M92 40h58M92 48h58M92 56h58M92 64h58M92 72h58M92 80h58M92 88h58M92 96h58M92 104h58M92 112h58" stroke="#b7823f" strokeWidth="2.4" />
          <path d="M62 54v38M74 54v38M168 54v38M180 54v38" stroke="#7aa89b" />
          <path d="M96 124v12M146 124v12M100 16v6M142 16v6" stroke="#e2c692" strokeWidth="3" />
          <circle cx="54" cy="46" r="3" fill="#9fcbbd" /><circle cx="188" cy="46" r="3" fill="#9fcbbd" /><circle cx="54" cy="100" r="3" fill="#9fcbbd" /><circle cx="188" cy="100" r="3" fill="#9fcbbd" />
        </g>
      </svg>
    );
  if (family === "bobin")
    return (
      <svg {...common}>
        {head}
        <g transform="rotate(-18 120 74)">
          <rect x="52" y="48" width="140" height="50" rx="6" fill="#3f6b61" />
          <rect x="44" y="40" width="14" height="66" rx="3" fill="url(#fd-face)" />
          <rect x="186" y="40" width="14" height="66" rx="3" fill="url(#fd-face)" />
          <path d="M60 54h126M60 60h126M60 66h126M60 72h126M60 78h126M60 84h126M60 90h126" stroke="#c9924a" strokeWidth="3.2" />
          <path d="M66 56l114 34M66 90l114-34" stroke="#e3b876" strokeWidth="1.2" opacity=".7" />
          <path d="M30 60h14M30 86h14M200 60h14M200 86h14" stroke="#e2c692" strokeWidth="3" />
        </g>
      </svg>
    );
  if (family === "emi")
    return (
      <svg {...common} strokeWidth={0.7}>
        <defs>
          <linearGradient id="fd-top" x1="0" x2=".9" y1="0" y2=".9">
            <stop stopColor="#eef8f3" />
            <stop offset="1" stopColor="#78ab9c" />
          </linearGradient>
          <linearGradient id="fd-edge">
            <stop stopColor="#3f665f" />
            <stop offset=".9" stopColor="#71958f" />
          </linearGradient>
        </defs>
        <path d="M20 88 132 139 220 98 106 47Z" strokeDasharray="2.5 3.5" opacity=".6" />
        <path d="M32 59 90 86 90 128 32 101Z" fill="#43776b" />
        <path d="M90 86 171 48 171 89 90 128Z" fill="url(#fd-edge)" />
        <path d="M32 59 111 21 171 48 90 86Z" fill="url(#fd-top)" />
        <path d="M36 61 111 26 165 50M96 85 96 124M164 52 164 92" stroke="#25514a" />
        <path d="M47 58 98 35 140 54 90 78Z" fill="#deefe7" stroke="#4e9386" />
        <g stroke="#41706a" strokeWidth="1.2">
          <path d="m56 58 40-18M61 60l27-12m-22 15 34-15m-29 17 16-7m6-2 13-6m-29 18 34-15m-28 18 20-9m5-2 10-5" />
        </g>
        <path d="m130 29 25-12 13 6-25 12m12 6 27-13 13 6-26 13m2 18 24-11v10l-24 11" fill="#e2c692" stroke="#f4e5b8" />
        <path d="M23 53 99 88 99 136 23 101Z" fill="#2a534e" stroke="#c1e1d4" />
        <path d="M30 62 90 90 90 126 30 98Z" fill="#102725" />
        <path d="M39 73 80 92 85 100 85 119 35 96 35 77Z" fill="#06191a" stroke="#5c857d" />
        <path d="M45 82v10m27 3v10M59 96v10" stroke="#eee1c1" strokeWidth="3" />
        <path d="m108 91 45-21m-45 26 27-13m-27 19 43-20" stroke="#25463f" />
        <path d="M21 49 12 45M27 46 104 9M112 10 121 6M185 89 182 99m0-4-77 37" strokeDasharray="3 3" />
      </svg>
    );
  return (
    <svg {...common}>
      {head}
      <g transform="translate(12 1)">
        <path d="M29 44 59 25 177 56 147 74Z" fill="url(#fd-face)" />
        <path d="M147 74 177 56v52l-30 18Z" fill="#3f6b61" />
        <path d="M29 44 147 74v52l-21-6V83l-28-7v37l-21-6V71l-28-7v36l-20-6Z" fill="#6f9b8f" />
        <path d="M49 100V64l27 7v13ZM98 113V76l28 7v13Z" fill="#1f463f" />
        <path d="M14 37 55 13M187 50l10-6M51 13l144 33M153 132l34-20" strokeDasharray="3 4" />
        <path d="M67 37l63 17m-51-19 60 16" stroke="#446f67" />
      </g>
    </svg>
  );
}
