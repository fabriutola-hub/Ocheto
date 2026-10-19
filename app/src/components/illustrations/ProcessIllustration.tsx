import { useId } from 'react';

const titles = [
  'Rama de café, sus frutos y un saco de ingredientes Ocheto',
  'Una tetera sirve café en un filtro, con una balanza y un reloj',
  'Una jarrita de leche dibuja una hoja en la superficie del café',
  'Dos manos acercan una taza Ocheto, con vapor en forma de corazón',
];

function BearMark({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cx="-14" cy="-14" r="8" fill="currentColor" stroke="none" />
      <circle cx="14" cy="-14" r="8" fill="currentColor" stroke="none" />
      <path d="M-21 0C-21-22 21-22 21 0v8C21 32-21 32-21 8Z" fill="currentColor" stroke="none" />
      <ellipse cx="0" cy="9" rx="11" ry="12" fill="var(--journey-paper)" stroke="none" />
      <ellipse cx="0" cy="7" rx="4" ry="3" fill="currentColor" stroke="none" />
    </g>
  );
}

function IngredientsScene() {
  return (
    <g stroke="var(--journey-ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="304" cy="351" rx="193" ry="17" fill="var(--journey-sand)" stroke="none" data-wash />
      <g>
        <path data-draw d="M112 335C144 292 165 243 185 198C208 147 226 118 252 93" />
        <g fill="var(--ocheto-surface-green)" strokeWidth="1.6" data-wash>
          <path d="M158 261C107 272 80 247 89 211C129 210 159 227 158 261Z" />
          <path d="M174 228C183 181 211 164 245 177C241 214 215 234 174 228Z" />
          <path d="M198 175C157 179 133 158 143 126C176 128 198 143 198 175Z" />
          <path d="M221 135C222 102 245 74 275 82C277 111 256 137 221 135Z" />
          <path d="M139 300C94 318 60 303 60 270C99 261 126 274 139 300Z" />
        </g>
        <path data-draw d="m96 220 61 40" strokeWidth="1.1" />
        <path data-draw d="m180 225 55-40" strokeWidth="1.1" />
        <path data-draw d="m150 134 47 41" strokeWidth="1.1" />
        <path data-draw d="m224 130 40-39" strokeWidth="1.1" />
        <path data-draw d="m70 278 66 21" strokeWidth="1.1" />
        {[[167, 247], [181, 252], [197, 211], [212, 217], [217, 153], [230, 158]].map(([x, y], index) => (
          <g key={index} data-pop>
            <ellipse cx={x} cy={y} rx="9" ry="11" fill="var(--journey-rust)" strokeWidth="1.5" />
            <path d={`M${x - 2} ${y - 5}q-3 4 0 8`} stroke="var(--journey-paper)" strokeOpacity=".6" strokeWidth="1.2" />
          </g>
        ))}
      </g>

      <g transform="rotate(5 351 249)">
        <path d="m298 155 8 24c-18 29-24 74-27 110l-5 42c-2 23 154 23 153 0l-5-42c-4-36-10-81-27-110l8-24Z" fill="var(--journey-sand)" stroke="none" data-wash />
        <path data-draw d="m298 155 8 24c-18 29-24 74-27 110l-5 42c-2 23 154 23 153 0l-5-42c-4-36-10-81-27-110l8-24Z" />
        <path data-draw d="M309 179c26 4 56 4 84 0" />
        <path data-draw d="M299 161c33 4 67 4 101 0" strokeDasharray="2 5" strokeWidth="1.2" />
        <path data-draw d="M287 323c40 9 85 9 127 0" strokeDasharray="2 5" strokeWidth="1.2" />
        <rect x="302" y="211" width="100" height="89" rx="4" fill="var(--journey-paper)" strokeWidth="1.4" data-wash />
        <g color="var(--ocheto-surface-green)" data-pop><BearMark x={352} y={240} scale={0.55} /></g>
        <text x="352" y="278" textAnchor="middle" fill="var(--journey-ink)" stroke="none" fontFamily="Fraunces, Georgia, serif" fontSize="14" letterSpacing="2">OCHETO</text>
        <path data-draw d="m289 300 6-47m115 6 5 47" strokeOpacity=".35" strokeWidth="1.2" />
      </g>

      <g transform="rotate(-8 211 331)">
        <ellipse cx="212" cy="325" rx="43" ry="13" fill="var(--journey-paper)" data-wash />
        <path d="M169 325c1 36 83 37 86 0" fill="var(--journey-caramel)" data-wash />
        <ellipse cx="212" cy="325" rx="37" ry="9" fill="var(--journey-coffee)" strokeWidth="1.2" data-wash />
        <path data-draw d="M169 325c1 36 83 37 86 0" />
      </g>
      <g fill="var(--journey-coffee)" strokeWidth="1.1">
        {[[252, 357, -25], [230, 366, 28], [447, 326, 20]].map(([x, y, angle], index) => (
          <g key={index} transform={`rotate(${angle} ${x} ${y})`} data-pop>
            <ellipse cx={x} cy={y} rx="8" ry="12" />
            <path d={`M${x} ${y - 9}c-4 6 4 12 0 18`} stroke="var(--journey-paper)" fill="none" />
          </g>
        ))}
      </g>
      <g strokeWidth="1.3" data-pop>
        <path d="M436 115v17m-8-8h16M98 156v12m-6-6h12" />
        <path d="M278 65c8-8 16-8 24 0" stroke="var(--ocheto-surface-green)" />
      </g>
    </g>
  );
}

function PreparationScene() {
  return (
    <g stroke="var(--journey-ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="295" cy="354" rx="183" ry="16" fill="var(--journey-sand)" stroke="none" data-wash />
      <g>
        <path d="M118 126c-49-12-69 58-22 74l10-17c-22-7-13-43 9-40" fill="var(--journey-caramel)" data-wash />
        <path d="M108 121c-12 30-14 62 0 92 26 14 64 14 91-2 9-22 9-44-1-65l-2-21Z" fill="var(--ocheto-surface-green)" stroke="none" data-wash />
        <path data-draw d="M108 121c-12 30-14 62 0 92 26 14 64 14 91-2 9-22 9-44-1-65l-2-21Z" />
        <path d="M197 146c20-2 35 3 42 13l21 15-10 10-30-13-20 11" fill="var(--ocheto-surface-green)" data-wash />
        <path data-draw d="M197 146c20-2 35 3 42 13l21 15-10 10-30-13-20 11" />
        <ellipse cx="153" cy="121" rx="47" ry="10" fill="var(--journey-paper)" data-wash />
        <path data-draw d="M126 113c0-14 54-14 54 0" />
        <path data-draw d="M147 104v-7h12v7" />
        <path data-draw d="M109 195c25 9 55 10 85 2" strokeOpacity=".4" strokeWidth="1.2" />
      </g>

      <path data-steam d="M255 183c14 11 14 16 21 24" stroke="var(--journey-coffee)" strokeWidth="3" />
      <path data-steam d="M260 180c14 10 17 15 22 25" stroke="var(--journey-coffee)" strokeWidth="1.1" />
      <g>
        <path d="m236 220 22 48h55l22-48" fill="var(--journey-caramel)" stroke="none" data-wash />
        <path data-draw d="m236 220 22 48h55l22-48" />
        <ellipse cx="285" cy="219" rx="51" ry="13" fill="var(--journey-paper)" data-wash />
        <ellipse cx="285" cy="219" rx="40" ry="7" fill="var(--journey-coffee)" stroke="none" data-wash />
        <path data-draw d="m249 231 15 27" strokeWidth="1.1" />
        <path data-draw d="m261 234 10 25" strokeWidth="1.1" />
        <path data-draw d="m321 231-15 27" strokeWidth="1.1" />
        <path data-draw d="m309 234-10 25" strokeWidth="1.1" />
        <path d="M265 271v15c-6 9-20 19-20 35 0 20 82 20 82 0 0-16-15-26-20-35v-15" fill="var(--journey-paper)" stroke="none" data-wash />
        <path d="M248 310c21 8 50 8 76 0v11c-1 14-75 14-76 0Z" fill="var(--journey-coffee)" stroke="none" data-wash />
        <path data-draw d="M265 271v15c-6 9-20 19-20 35 0 20 82 20 82 0 0-16-15-26-20-35v-15" />
        <path data-draw d="M325 291h9c30 0 26 32-5 34" />
        <path data-draw d="M262 279h49" />
        <path data-draw d="M256 308v12" stroke="var(--journey-paper)" strokeWidth="3" />
        <rect x="232" y="336" width="109" height="18" rx="5" fill="var(--journey-sand)" data-wash />
        <path d="M275 343h26v6h-26Z" fill="var(--journey-paper)" strokeWidth="1" />
      </g>

      <g transform="rotate(12 411 277)" data-pop>
        <circle cx="411" cy="280" r="39" fill="var(--journey-paper)" />
        <circle cx="411" cy="280" r="31" strokeWidth="1" strokeOpacity=".4" />
        <path d="M404 237v-9h14v9m-7 15v6m0 44v6m-25-28h6m39 0h6" strokeWidth="1.5" />
        <path data-draw d="M411 260v20l15 8" strokeWidth="2.5" />
        <circle cx="411" cy="280" r="3" fill="var(--journey-ink)" stroke="none" />
      </g>
      <g strokeWidth="1.4" data-pop>
        <path d="M377 142v18m-9-9h18M144 280v14m-7-7h14" />
        <path d="M191 328c-5-9-17-9-17 1 0 7 17 16 17 16s17-9 17-16c0-10-12-10-17-1Z" stroke="var(--ocheto-surface-green)" />
      </g>
    </g>
  );
}

function CraftScene() {
  return (
    <g stroke="var(--journey-ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="276" cy="331" rx="178" ry="22" fill="var(--journey-sand)" stroke="none" data-wash />
      <ellipse cx="264" cy="293" rx="139" ry="46" fill="var(--journey-paper)" data-wash />
      <ellipse data-draw cx="264" cy="293" rx="119" ry="34" strokeOpacity=".3" strokeWidth="1.2" />
      <path d="M363 218h21c67 0 53 76-16 70l-2-19c38 3 42-33 9-32h-11" fill="var(--journey-paper)" data-wash />
      <path data-draw d="M363 218h21c67 0 53 76-16 70l-2-19c38 3 42-33 9-32h-11" />
      <path d="M154 218c0 119 221 119 221 0" fill="var(--ocheto-surface-green)" stroke="none" data-wash />
      <path data-draw d="M154 218c0 119 221 119 221 0" />
      <ellipse cx="264" cy="218" rx="111" ry="61" fill="var(--journey-paper)" data-wash />
      <ellipse cx="264" cy="218" rx="98" ry="49" fill="var(--journey-caramel)" strokeWidth="1.3" data-wash />
      <ellipse data-draw cx="264" cy="218" rx="88" ry="41" stroke="var(--journey-coffee)" strokeWidth="1" strokeOpacity=".45" />

      {/* The continuous rosetta is drawn by DrawSVG, one contour at a time. */}
      <g stroke="var(--journey-paper)" strokeWidth="5" fill="none">
        <path data-steam d="M265 239C207 223 210 197 230 202C244 206 249 220 265 239" />
        <path data-steam d="M265 239C322 223 320 197 300 202C286 206 281 220 265 239" />
        <path data-steam d="M265 230C226 214 232 195 244 201C254 206 258 218 265 230" />
        <path data-steam d="M265 230C304 214 299 195 287 201C276 206 272 218 265 230" />
        <path data-steam d="M265 218C245 199 253 188 265 198C277 188 285 199 265 218" />
        <path data-steam d="M265 192v56" strokeWidth="3" />
      </g>

      <g transform="rotate(24 382 122)">
        <path d="M342 72h82l-5 89c-20 17-47 17-69 0Z" fill="var(--journey-sand)" stroke="none" data-wash />
        <path data-draw d="M342 72h82l-5 89c-20 17-47 17-69 0Z" />
        <path data-draw d="M424 86h16c45 0 42 57-19 53" />
        <path d="m342 72-21 17 24 13" fill="var(--journey-paper)" data-wash />
        <ellipse cx="383" cy="72" rx="41" ry="10" fill="var(--journey-paper)" data-wash />
        <path data-draw d="M355 91v55" strokeWidth="1.2" strokeOpacity=".4" />
      </g>
      <path data-steam d="M329 73c-16 38-43 69-62 113" stroke="var(--journey-paper)" strokeWidth="6" />
      <path data-steam d="M328 74c-17 36-42 66-61 111" stroke="var(--journey-ink)" strokeWidth="1.2" strokeOpacity=".4" />

      <g transform="rotate(29 138 264)" data-pop>
        <ellipse cx="136" cy="245" rx="13" ry="21" fill="var(--journey-sand)" strokeWidth="1.6" />
        <path d="M133 267v67q3 10 7 0v-67" fill="var(--journey-sand)" strokeWidth="1.6" />
        <path d="M130 235c-5 8-5 15 0 21" stroke="var(--journey-paper)" strokeWidth="2.2" />
      </g>
      <g strokeWidth="1.4" data-pop>
        <path d="M130 127v20m-10-10h20m-17-7 14 14m-14 0 14-14M434 240v14m-7-7h14" />
        <path d="M232 110c8-8 16-8 23 0" stroke="var(--ocheto-surface-green)" />
      </g>
    </g>
  );
}

function MomentScene() {
  return (
    <g stroke="var(--journey-ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="279" cy="348" rx="184" ry="21" fill="var(--journey-sand)" stroke="none" data-wash />
      <ellipse cx="277" cy="326" rx="123" ry="25" fill="var(--journey-paper)" data-wash />
      <path data-draw d="M180 328c45 17 119 17 168 0" strokeOpacity=".35" strokeWidth="1.2" />

      <g data-wash>
        <path d="m76 270 57-34 54 7 38 35c11 12 0 24-12 15l-29-19-25 10 35 27c13 11 9 25-5 20l-52-25-42 11" fill="var(--journey-caramel)" />
        <path d="m484 269-53-33-49 8-39 35c-11 12-1 24 12 15l28-20 23 11-33 27c-14 11-8 25 5 20l50-24 41 10" fill="var(--journey-caramel)" />
        <path d="m67 272 22-13 25 62-28 11M492 270l-21-13-25 64 27 10" fill="var(--ocheto-surface-green)" />
      </g>
      <path data-draw d="m76 270 57-34 54 7 38 35c11 12 0 24-12 15l-29-19-25 10 35 27c13 11 9 25-5 20l-52-25-42 11" />
      <path data-draw d="m484 269-53-33-49 8-39 35c-11 12-1 24 12 15l28-20 23 11-33 27c-14 11-8 25 5 20l50-24 41 10" />

      <path d="M351 206h22c67 0 55 78-18 70l-1-18c40 5 44-34 8-33h-10" fill="var(--journey-paper)" data-wash />
      <path d="M200 197h153l-8 94c-3 39-132 39-136 0Z" fill="var(--journey-paper)" stroke="none" data-wash />
      <path data-draw d="M200 197h153l-8 94c-3 39-132 39-136 0Z" />
      <path data-draw d="M351 206h22c67 0 55 78-18 70l-1-18c40 5 44-34 8-33h-10" />
      <ellipse cx="276" cy="197" rx="77" ry="15" fill="var(--journey-paper)" data-wash />
      <ellipse cx="276" cy="198" rx="64" ry="9" fill="var(--journey-coffee)" strokeWidth="1" data-wash />
      <g color="var(--ocheto-surface-green)" data-pop>
        <BearMark x={276} y={248} scale={0.77} />
      </g>
      <text x="276" y="294" textAnchor="middle" fill="var(--journey-ink)" stroke="none" fontFamily="Fraunces, Georgia, serif" fontSize="13" letterSpacing="2">OCHETO</text>
      <path data-draw d="M216 222v40" stroke="var(--journey-sand)" strokeWidth="3" />

      <g stroke="var(--ocheto-surface-green)" strokeWidth="2.1">
        <path data-steam d="M276 163c-24-18-38-32-36-47 3-18 25-19 36-1 11-18 33-17 36 1 2 15-12 29-36 47Z" />
        <path data-steam d="M239 178c-25-12-23-28-16-40" strokeWidth="1.4" />
        <path data-steam d="M313 177c25-12 23-28 16-40" strokeWidth="1.4" />
      </g>
      <g data-pop>
        <ellipse cx="407" cy="336" rx="29" ry="10" fill="var(--journey-paper)" strokeWidth="1.3" />
        <path d="M389 330v-9c0-12 36-12 36 0v9c0 12-36 12-36 0Z" fill="var(--journey-caramel)" strokeWidth="1.5" />
        <ellipse cx="407" cy="320" rx="18" ry="8" fill="var(--journey-sand)" strokeWidth="1.3" />
        <path d="M389 326c10 7 25 7 36 0" stroke="var(--journey-coffee)" strokeWidth="3" />
      </g>
      <g strokeWidth="1.4" data-pop>
        <path d="M159 157v20m-10-10h20m-17-7 14 14m-14 0 14-14M409 155v14m-7-7h14" />
      </g>
    </g>
  );
}

const scenes = [IngredientsScene, PreparationScene, CraftScene, MomentScene];
const viewBoxes = ['45 65 455 310', '65 75 425 300', '75 45 415 315', '55 85 450 285'];

export default function ProcessIllustration({ stage }: { stage: number }) {
  const titleId = useId();
  const Scene = scenes[stage] ?? IngredientsScene;

  return (
    <svg className="ocheto-process-art" viewBox={viewBoxes[stage] ?? viewBoxes[0]} fill="none" role="img" aria-labelledby={titleId}>
      <title id={titleId}>{titles[stage] ?? titles[0]}</title>
      <Scene />
    </svg>
  );
}
