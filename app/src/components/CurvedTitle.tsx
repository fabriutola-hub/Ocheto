import { useId } from 'react';

export default function CurvedTitle() {
  const titleId = useId();
  return (
    <div
      className="relative w-full max-w-[340px] sm:max-w-[480px] md:max-w-[600px] lg:max-w-[800px] xl:max-w-[1100px] mx-auto lg:mx-0"
    >
      {/* ===== SVG Curved Text ===== */}
      <svg
        viewBox="0 0 600 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="hero-title__art w-full h-auto"
        overflow="visible"
        role="img"
        aria-label="Ocheto Vibes"
      >
        <defs>
          {/* Desktop curves — shifted left */}
          <path
            id={`${titleId}-top-desktop`}
            d="M 0 130 Q 250 70 500 130"
          />
          <path
            id={`${titleId}-bottom-desktop`}
            d="M 0 220 Q 250 280 500 220"
          />
          {/* Mobile curves — centered in viewBox */}
          <path
            id={`${titleId}-top-mobile`}
            d="M 50 130 Q 300 70 550 130"
          />
          <path
            id={`${titleId}-bottom-mobile`}
            d="M 50 220 Q 300 280 550 220"
          />
        </defs>

        {/* Desktop version — sits to the left */}
        <g className="hero-title__desktop hidden lg:block" aria-hidden="true">
          <text
            className="hero-title__row"
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: '150px',
              fontWeight: 900,
              fontStyle: 'italic',
              fill: 'white',
            }}
          >
            <textPath
              href={`#${titleId}-top-desktop`}
              startOffset="50%"
              textAnchor="middle"
            >
              Ocheto
            </textPath>
          </text>
          <text
            className="hero-title__row"
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: '90px',
              fontWeight: 900,
              fontStyle: 'italic',
              fill: 'white',
            }}
          >
            <textPath
              href={`#${titleId}-bottom-desktop`}
              startOffset="50%"
              textAnchor="middle"
            >
              Vibes
            </textPath>
          </text>
        </g>

        {/* Mobile version — centered */}
        <g className="hero-title__mobile lg:hidden" aria-hidden="true">
          <text
            className="hero-title__row"
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: '150px',
              fontWeight: 900,
              fontStyle: 'italic',
              fill: 'white',
            }}
          >
            <textPath
              href={`#${titleId}-top-mobile`}
              startOffset="50%"
              textAnchor="middle"
            >
              Ocheto
            </textPath>
          </text>
          <text
            className="hero-title__row"
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: '90px',
              fontWeight: 900,
              fontStyle: 'italic',
              fill: 'white',
            }}
          >
            <textPath
              href={`#${titleId}-bottom-mobile`}
              startOffset="50%"
              textAnchor="middle"
            >
              Vibes
            </textPath>
          </text>
        </g>
      </svg>
    </div>
  );
}
