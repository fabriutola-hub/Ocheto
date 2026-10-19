import { useId } from 'react';

export const FAVORITE_BACKDROPS = [
  'M250 34C363 30 451 115 452 240C453 365 369 456 251 456C133 456 48 372 48 248C48 124 137 38 250 34Z',
  'M250 30C330 31 417 88 444 172C473 262 437 375 356 424C274 474 154 461 91 389C29 317 27 209 70 128C111 50 171 29 250 30Z',
  'M250 36C372 36 447 94 447 215L447 312C447 409 366 455 250 455C134 455 53 407 53 312L53 215C53 94 128 36 250 36Z',
] as const;

export function FavoriteSprig() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M8 34C17 28 23 20 29 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M18 25C7 28 4 18 5 15C13 14 19 17 18 25Z" fill="currentColor" />
      <path d="M23 19C23 9 32 6 36 8C36 16 31 21 23 19Z" fill="currentColor" />
      <path d="M24 14C15 12 16 5 19 2C25 4 28 8 24 14Z" fill="currentColor" />
      <circle cx="27" cy="27" r="3" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function FavoriteArrow() {
  return (
    <svg viewBox="0 0 160 64" fill="none" aria-hidden="true">
      <path data-favorites-draw d="M5 12C44 2 69 5 74 23C80 45 51 48 48 31C44 8 102 11 144 51" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path data-favorites-draw d="M132 49L146 53L144 39" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FavoriteSeal() {
  const sealId = useId();
  return (
    <svg viewBox="0 0 140 140" fill="none" aria-hidden="true">
      <defs>
        <path id={`${sealId}-top`} d="M24 76A47 47 0 0 1 116 76" />
        <path id={`${sealId}-bottom`} d="M28 86C44 120 96 120 112 86" />
      </defs>
      <path d="M70 5L80 11L91 9L98 18L110 20L114 31L125 37L124 49L133 58L128 70L133 82L124 91L125 103L114 109L110 120L98 122L91 131L80 129L70 135L60 129L49 131L42 122L30 120L26 109L15 103L16 91L7 82L12 70L7 58L16 49L15 37L26 31L30 20L42 18L49 9L60 11L70 5Z" fill="#f8f5ed" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="70" cy="70" r="56" stroke="currentColor" strokeWidth=".65" />
      <text fill="currentColor" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="600" letterSpacing="1.6">
        <textPath href={`#${sealId}-top`} startOffset="50%" textAnchor="middle">HECHO CON CARIÑO</textPath>
      </text>
      <text fill="currentColor" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="600" letterSpacing="2.5">
        <textPath href={`#${sealId}-bottom`} startOffset="50%" textAnchor="middle">OCHETO</textPath>
      </text>
      <path d="M48 58C38 58 38 43 47 43C52 43 55 46 55 50C64 46 76 46 85 50C85 46 88 43 93 43C102 43 102 58 92 58C96 64 98 77 92 84C83 96 57 96 48 84C42 77 44 64 48 58Z" fill="currentColor" />
      <ellipse cx="70" cy="77" rx="14" ry="11" fill="#f8f5ed" />
      <circle cx="58" cy="66" r="2.2" fill="#f8f5ed" />
      <circle cx="82" cy="66" r="2.2" fill="#f8f5ed" />
      <path d="M66 73C66 69 74 69 74 73C74 76 70 77 70 77C70 77 66 76 66 73Z" fill="currentColor" />
      <path d="M70 77V81M65 81Q70 85 75 81" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M20 74H24M116 74H120" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function FavoriteOrbit() {
  return (
    <svg className="favorites__orbit" viewBox="0 0 500 500" fill="none" aria-hidden="true">
      <path data-favorites-draw d="M95 346C28 303 46 172 147 103C237 42 365 51 419 126" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      <path data-favorites-draw d="M406 367C349 444 205 467 115 406" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path data-favorites-draw d="M59 251C81 243 94 226 104 204M78 238C60 238 52 226 56 217C70 215 83 223 78 238ZM91 222C87 208 94 196 107 195C113 208 104 221 91 222Z" />
        <path data-favorites-draw d="M418 292C408 304 411 318 424 323C437 314 437 301 428 295M424 300C423 307 420 309 418 314" />
        <path data-favorites-draw d="M389 81V99M380 90H398M108 366V378M102 372H114" />
      </g>
    </svg>
  );
}

export function FavoritesPaperEdge() {
  return (
    <svg className="favorites__paper-edge" viewBox="0 0 1440 44" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path d="M0 28L26 23L49 28L76 22L105 27L135 20L163 24L191 17L222 24L254 18L285 25L313 20L341 25L371 17L401 22L433 16L461 21L492 16L522 23L552 18L583 25L615 19L645 25L673 18L704 23L732 16L762 22L792 17L825 24L855 18L884 25L913 20L943 27L973 21L1001 27L1033 20L1063 26L1094 18L1125 24L1154 17L1183 23L1214 18L1244 24L1274 17L1304 23L1335 18L1364 25L1396 20L1440 26V44H0Z" fill="#f8f5ed" />
    </svg>
  );
}
