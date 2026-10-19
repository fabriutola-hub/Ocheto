import { useId } from 'react';

export default function OchetoCafeIllustration() {
  const illustrationId = useId();

  return (
    <svg
      className="ocheto-cafe"
      viewBox="0 0 600 570"
      fill="none"
      role="img"
      aria-labelledby={`${illustrationId}-title ${illustrationId}-description`}
    >
      <title id={`${illustrationId}-title`}>Un pequeño rincón Ocheto</title>
      <desc id={`${illustrationId}-description`}>
        Una cafetería ilustrada con un toldo verde, un osito barista, café recién
        servido, una mesa y plantas. Una interpretación de la calidez de Ocheto.
      </desc>
      <defs>
        <clipPath id={`${illustrationId}-awning`}>
          <path d="m130 213 19-35h284l20 35v24c0 12-23 12-23 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-23 12-23 0Z" />
        </clipPath>
      </defs>

      {/* A single, solid brand green arch frames the little café. */}
      <path d="M76 477V241C76 120 167 36 286 36s214 84 214 205v236Z" fill="var(--ocheto-surface-green)" />
      <path d="M89 453V242C89 131 173 50 286 50s201 81 201 192v211" stroke="var(--story-paper)" strokeOpacity=".35" strokeWidth="1" strokeDasharray="3 7" />
      <g stroke="var(--story-paper)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity=".55">
        <path d="m107 192 70-77 40 43 58-75 92 104 34-42 69 58" />
        <path d="m164 129 13 16 12-13m71-29 16 22 13-15" />
        <path d="M419 97v20m-10-10h20M121 103v12m-6-6h12" />
        <path d="M365 79c6-9 13-9 20-2" />
      </g>
      <ellipse cx="295" cy="493" rx="227" ry="24" fill="var(--story-sand)" />
      <path d="M94 492h414" stroke="var(--story-ink)" strokeOpacity=".3" strokeWidth="1.5" strokeLinecap="round" />

      {/* Sign, facade and scalloped, striped awning. */}
      <path d="M150 178v-38c0-8 6-14 14-14h255c8 0 14 6 14 14v38" fill="var(--story-paper)" stroke="var(--story-ink)" strokeWidth="2.3" />
      <path d="M161 173v-31c0-3 2-5 5-5h251c3 0 5 2 5 5v31" stroke="var(--story-ink)" strokeOpacity=".25" />
      <text x="291" y="161" textAnchor="middle" fill="var(--story-ink)" fontFamily="Fraunces, Georgia, serif" fontWeight="600" fontSize="28" letterSpacing="5">OCHETO</text>
      <path d="M146 225h291v241H146Z" fill="var(--story-paper)" stroke="var(--story-ink)" strokeWidth="2.3" />
      <path d="M153 450h277v16H153Z" fill="var(--story-sand)" />
      <path d="M159 459h264m-244 7v11m226-11v11" stroke="var(--story-ink)" strokeWidth="1.5" strokeLinecap="round" />
      <g clipPath={`url(#${illustrationId}-awning)`}>
        <path d="M124 173h334v80H124Z" fill="var(--story-paper)" />
        {Array.from({ length: 7 }, (_, index) => (
          <path key={index} d={`M${132 + index * 50} 174h25v80h-25Z`} fill="var(--ocheto-surface-green)" />
        ))}
        <path d="M126 216h332v6H126Z" fill="var(--story-ink)" fillOpacity=".06" />
      </g>
      <path d="m130 213 19-35h284l20 35v24c0 12-23 12-23 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-25 12-25 0 0 12-23 12-23 0Z" stroke="var(--story-ink)" strokeWidth="2.3" strokeLinejoin="round" />
      <path d="M132 214h318" stroke="var(--story-ink)" strokeWidth="1.7" />

      {/* Arched serving window and its little barista. */}
      <path d="M168 397v-65c0-44 31-68 70-68s70 24 70 68v65Z" fill="var(--story-sand)" stroke="var(--story-ink)" strokeWidth="2.2" />
      <path d="M177 391v-59c0-38 27-59 61-59s61 21 61 59v59" stroke="var(--story-ink)" strokeOpacity=".35" strokeWidth="1" />
      <path d="M182 310h111m-104-7h39m-25-12v12m14-17v17m55-9v9" stroke="var(--story-ink)" strokeOpacity=".4" strokeWidth="2" strokeLinecap="round" />
      <path d="M199 393c0-26 13-43 36-43s39 17 39 43" fill="var(--story-caramel)" stroke="var(--story-ink)" strokeWidth="2" />
      <circle cx="212" cy="326" r="13" fill="var(--story-caramel)" stroke="var(--story-ink)" strokeWidth="2" />
      <circle cx="259" cy="326" r="13" fill="var(--story-caramel)" stroke="var(--story-ink)" strokeWidth="2" />
      <circle cx="212" cy="326" r="6" fill="var(--story-paper)" fillOpacity=".55" />
      <circle cx="259" cy="326" r="6" fill="var(--story-paper)" fillOpacity=".55" />
      <path d="M205 344c0-21 13-33 31-33s31 12 31 33-13 30-31 30-31-9-31-30Z" fill="var(--story-caramel)" stroke="var(--story-ink)" strokeWidth="2" />
      <ellipse cx="236" cy="353" rx="15" ry="12" fill="var(--story-paper)" />
      <g fill="var(--story-ink)">
        <ellipse cx="224" cy="342" rx="2" ry="2.6" />
        <ellipse cx="248" cy="342" rx="2" ry="2.6" />
        <path d="M232 349q4-4 8 0c0 5-8 5-8 0Z" />
      </g>
      <path d="M236 353v4m-5 0q5 5 10 0" stroke="var(--story-ink)" strokeWidth="1.3" strokeLinecap="round" />
      <path d="m216 369 4 11h33l4-11m-42 12-5 16h52l-5-16" fill="var(--ocheto-surface-green)" stroke="var(--story-ink)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M158 397h161v11H158Z" fill="var(--story-caramel)" stroke="var(--story-ink)" strokeWidth="2" />
      <path d="M166 408h145v33H166Z" fill="var(--story-paper)" stroke="var(--story-ink)" strokeWidth="1.7" />
      <path d="M178 416v17m12-17v17m12-17v17m12-17v17m12-17v17m12-17v17m12-17v17m12-17v17m12-17v17m12-17v17m12-17v17" stroke="var(--story-ink)" strokeOpacity=".18" />

      {/* A cup and a small pastry on the counter. */}
      <path d="M277 381h16v10a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6Zm16 2h3c7 0 7 9 0 9h-3" fill="var(--story-paper)" stroke="var(--story-ink)" strokeWidth="1.5" />
      <g className="ocheto-cafe__steam" stroke="var(--story-ink)" strokeOpacity=".55" strokeWidth="1.4" strokeLinecap="round">
        <path d="M282 375c-5-5 5-7 0-13" />
        <path d="M288 374c-4-5 5-8 1-12" />
      </g>
      <path d="M174 392c0-9 15-9 15 0m-18 4h21" stroke="var(--story-ink)" strokeWidth="1.7" strokeLinecap="round" />

      {/* Glazed door, hanging open sign and a warm welcome. */}
      <path d="M334 450V284c0-6 4-10 10-10h66c6 0 10 4 10 10v166" fill="var(--story-paper)" stroke="var(--story-ink)" strokeWidth="2.2" />
      <path d="M343 283h68v117h-68Z" fill="var(--ocheto-surface-green)" fillOpacity=".13" stroke="var(--story-ink)" strokeWidth="1.3" />
      <path d="M377 284v116m-33-61h66m-67 71h68v28h-68Z" stroke="var(--story-ink)" strokeWidth="1.3" />
      <path d="m359 322 18-15 18 15" stroke="var(--story-ink)" strokeWidth="1.1" />
      <rect x="352" y="322" width="50" height="23" rx="3" fill="var(--story-paper)" stroke="var(--story-ink)" strokeWidth="1.2" />
      <text x="377" y="337" textAnchor="middle" fill="var(--story-ink)" fontFamily="Caveat, cursive" fontSize="17">¡Pasa!</text>
      <path d="M402 376v12" stroke="var(--story-ink)" strokeWidth="3" strokeLinecap="round" />
      <path d="m350 295 12 12m-12-4 9 9m28 41 12 12" stroke="var(--story-paper)" strokeWidth="2" strokeLinecap="round" />
      <path d="M327 452h100v9H327Zm-8 10h115v9H319Z" fill="var(--story-sand)" stroke="var(--story-ink)" strokeWidth="1.5" />

      {/* Pavement table and café chair. */}
      <g stroke="var(--story-ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M83 473v-46c0-21 29-21 29 0v46m-29-38h29m-36 41h43m-36 0-5 26m34-26 5 26" />
        <ellipse cx="143" cy="457" rx="45" ry="10" fill="var(--story-paper)" />
        <path d="M143 467v34m-17 1h34" />
        <path d="M130 438h18v12c0 7-18 7-18 0Zm18 3h3c8 0 8 10 0 10h-3" fill="var(--story-paper)" strokeWidth="1.5" />
        <path d="M126 454h28" strokeWidth="1.2" />
      </g>

      {/* Little pavement sign. */}
      <g transform="rotate(-5 210 462)" stroke="var(--story-ink)" strokeLinejoin="round">
        <path d="m188 424-8 75m47-75 12 75" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M188 427h39l6 57h-51Z" fill="var(--ocheto-surface-green)" strokeWidth="2" />
        <path d="M192 434h30l4 43h-39Z" stroke="var(--story-paper)" strokeOpacity=".5" />
        <text x="207" y="451" textAnchor="middle" fill="var(--story-paper)" stroke="none" fontFamily="Caveat, cursive" fontSize="17">café</text>
        <text x="207" y="468" textAnchor="middle" fill="var(--story-paper)" stroke="none" fontFamily="Caveat, cursive" fontSize="15">y cariño</text>
      </g>

      {/* A leafy plant softens the edge of the scene. */}
      <g stroke="var(--story-ink)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M485 452c-8-29-7-60 3-84m-3 61c-15-1-23-12-26-22m26-2c16-8 23-16 24-30" />
        <path d="M488 391c-14-14-12-31 1-42 11 15 10 31-1 42Zm-4 34c-20 3-33-7-33-25 18-2 31 6 33 25Zm10-18c-1-20 10-31 29-31 0 19-11 30-29 31Z" fill="var(--ocheto-surface-green)" />
        <path d="M465 451h39l-7 40h-25Z" fill="var(--story-caramel)" />
        <path d="M463 451h43v7h-43Z" fill="var(--story-paper)" />
        <path d="m478 467 2 15m8-15-1 15" strokeOpacity=".35" />
      </g>

      <g stroke="var(--ocheto-surface-green)" strokeWidth="1.7" strokeLinecap="round">
        <path d="M536 219v22m-11-11h22m-18-7 14 14m-14 0 14-14M53 332v14m-7-7h14" />
        <path d="M522 306c-8-11-19-7-16 2 3 7 16 13 16 13s14-8 14-16c0-9-10-10-14 1Z" />
      </g>
      <path d="M254 521c33 7 77 7 111-1" stroke="var(--ocheto-surface-green)" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
