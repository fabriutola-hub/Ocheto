import { useRef } from "react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, DrawSVGPlugin, MorphSVGPlugin);

export default function JournalIllustration({
  compact = false,
}: {
  compact?: boolean;
}) {
  const ref = useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          gsap.from("[data-journal-draw]", {
            drawSVG: 0,
            duration: 1.5,
            stagger: 0.08,
            ease: "power2.inOut",
          });
          gsap.to("[data-journal-steam]", {
            y: -6,
            opacity: 0.3,
            stagger: 0.25,
            duration: 2.8,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to("[data-journal-leaf]", {
            rotation: 7,
            transformOrigin: "bottom center",
            duration: 3,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to("[data-journal-heart]", {
            morphSVG:
              "M246 81C234 70 230 61 239 57C245 54 251 60 251 63C255 55 263 53 267 59C274 69 258 76 246 81Z",
            duration: 2,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        },
        ref,
      );
      return () => media.revert();
    },
    { scope: ref },
  );

  return (
    <svg
      ref={ref}
      viewBox="0 0 360 290"
      fill="none"
      aria-hidden="true"
      className={`journal-illustration ${compact ? "journal-illustration--compact" : ""}`}
    >
      <ellipse
        cx="184"
        cy="249"
        rx="139"
        ry="14"
        fill="currentColor"
        opacity=".07"
      />
      <g
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g data-journal-leaf>
          <path
            data-journal-draw
            d="M290 237c-5-44 5-90 25-126M297 189c-25-8-32-24-29-39 19 5 29 18 29 39ZM303 164c-2-28 7-40 23-44 3 18-6 34-23 44ZM289 221c-26-2-39-13-42-29 21-2 35 8 42 29Z"
            fill="#b2bd8d"
          />
        </g>
        <path d="M57 204l66-13 67 30-63 26-70-17Z" fill="#d4a574" />
        <path
          data-journal-draw
          d="M57 204l66-13 67 30-63 26-70-17ZM66 215l61 23 53-19"
        />
        <path d="M83 187l64-21 55 27-61 31-58-23Z" fill="#f8f3e7" />
        <path
          data-journal-draw
          d="M83 187l64-21 55 27-61 31-58-23ZM96 191l44 18M105 184l44 18M116 180l45 19"
        />
        <circle cx="154" cy="104" r="25" fill="#c8a17d" />
        <circle cx="215" cy="104" r="25" fill="#c8a17d" />
        <circle cx="154" cy="104" r="13" fill="#e1bb99" stroke="none" />
        <circle cx="215" cy="104" r="13" fill="#e1bb99" stroke="none" />
        <path
          d="M132 158c-3-34 13-57 50-58 40-1 60 19 57 54l-9 52-86 1Z"
          fill="#c8a17d"
        />
        <path
          data-journal-draw
          d="M132 158c-3-34 13-57 50-58 40-1 60 19 57 54"
        />
        <ellipse
          cx="184"
          cy="151"
          rx="25"
          ry="20"
          fill="#ebcfb1"
          stroke="none"
        />
        <circle cx="160" cy="132" r="3" fill="currentColor" stroke="none" />
        <circle cx="206" cy="132" r="3" fill="currentColor" stroke="none" />
        <path d="M178 146q6-6 12 0l-6 6Z" fill="currentColor" />
        <path d="M184 152v6m-10-2q10 10 20 0" />
        <path d="M142 179l15-10 53 2 20 15-3 42-80 3Z" fill="#659753" />
        <path
          data-journal-draw
          d="M160 176l3 44m47-45-4 46M170 189h24"
          stroke="#faf7f0"
        />
        <path d="M177 197h64l-6 39q-25 13-51-1Z" fill="#faf7f0" />
        <path
          data-journal-draw
          d="M177 197h64l-6 39q-25 13-51-1ZM241 204c29-7 24 23-4 19"
        />
        <path
          d="M201 213c-8-8-16 3 8 14 23-12 14-22 7-14l-7 6Z"
          fill="#659753"
          stroke="none"
        />
        <path
          data-journal-steam
          data-journal-draw
          d="M197 183c-14-13 9-17 0-31M215 184c-11-12 9-15 2-26"
          opacity=".6"
        />
        <path
          data-journal-heart
          d="M246 81C230 71 232 59 240 58C246 57 250 62 251 65C254 58 262 55 267 60C276 69 258 78 246 81Z"
          fill="#c59477"
          stroke="none"
        />
        <path
          data-journal-draw
          d="m79 107 4-12 4 12 12 4-12 4-4 12-4-12-12-4ZM275 44v12m-6-6h12M61 157l-7-5m10-9-3-8"
          stroke="#a57a4c"
        />
      </g>
    </svg>
  );
}
