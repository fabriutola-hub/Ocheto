import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, X } from "lucide-react";
import { Link } from "react-router";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useContent } from "@/context/ContentContext";
import { imageUrl, promotionStatus, safeHref } from "@/lib/content";
import type { Promotion } from "@/types/content";
import JournalIllustration from "@/components/illustrations/JournalIllustration";
import "@/styles/journal.css";

gsap.registerPlugin(useGSAP, DrawSVGPlugin);

export function PromotionCard({
  promotion,
  onFollow,
  interactive = true,
}: {
  promotion: Promotion;
  onFollow?: () => void;
  interactive?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          gsap
            .timeline({ defaults: { ease: "power3.out", duration: 0.65 } })
            .from("[data-promo-art]", { y: 18, scale: 0.94, autoAlpha: 0 })
            .from(
              "[data-promo-copy]",
              { y: 15, autoAlpha: 0, stagger: 0.08 },
              0.15,
            )
            .from(
              "[data-promo-draw]",
              { drawSVG: 0, duration: 1.2, stagger: 0.08 },
              0.2,
            );
        },
        ref,
      );
      return () => media.revert();
    },
    { scope: ref, dependencies: [promotion.theme], revertOnUpdate: true },
  );
  const href = safeHref(promotion.cta_url);
  return (
    <div
      ref={ref}
      className={`promotion-card promotion-card--${promotion.theme}`}
    >
      <div className="promotion-card__art">
        <div className="promotion-card__orbit" aria-hidden="true" />
        <span className="promotion-card__spark" aria-hidden="true">
          ✳
        </span>
        <span className="promotion-card__note">
          un pequeño detalle
          <br />
          que lo cambia todo
        </span>
        <div data-promo-art className="promotion-card__product">
          {promotion.image_url ? (
            <img src={imageUrl(promotion.image_url)} alt="" />
          ) : (
            <JournalIllustration />
          )}
        </div>
        <svg
          className="promotion-card__doodle"
          viewBox="0 0 300 70"
          fill="none"
          aria-hidden="true"
        >
          <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path
              data-promo-draw
              d="M24 40c29-31 65-20 78-9 27 23 53 31 85-2 23-24 49-16 79-4m-14-7 15 7-12 9"
            />
            <path
              data-promo-draw
              d="M32 16c-10-11-22 2 2 16 25-16 11-29 0-16Z"
            />
          </g>
        </svg>
        <span className="promotion-card__signature">
          Ocheto · con cariño, siempre.
        </span>
      </div>
      <div className="promotion-card__content">
        <span className="promotion-card__badge" data-promo-copy>
          <span aria-hidden="true">✦</span>{" "}
          {promotion.badge || "Un detalle para ti"}
        </span>
        <h2 data-promo-copy>
          {promotion.title || "Hay algo lindo esperándote."}
        </h2>
        <p data-promo-copy>
          {promotion.description ||
            "Tu próxima pausa puede ser todavía más especial. Te esperamos en Ocheto."}
        </p>
        {!interactive ? (
          <span data-promo-copy className="journal-button">
            {promotion.cta_label || "Descubrir"} <ArrowUpRight size={18} />
          </span>
        ) : href.startsWith("/") ? (
          <Link
            data-promo-copy
            className="journal-button"
            to={href}
            onClick={onFollow}
          >
            {promotion.cta_label || "Descubrir"} <ArrowUpRight size={18} />
          </Link>
        ) : (
          <a
            data-promo-copy
            className="journal-button"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onFollow}
          >
            {promotion.cta_label || "Descubrir"} <ArrowUpRight size={18} />
          </a>
        )}
        <span className="promotion-card__footnote" data-promo-copy>
          Los pequeños detalles hacen el momento.
        </span>
      </div>
    </div>
  );
}

export function PromotionDialog({
  promotion,
  open,
  onOpenChange,
}: {
  promotion: Promotion;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="promotion-overlay" />
        <Dialog.Content
          className="promotion-window"
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            closeRef.current?.focus();
          }}
        >
          <Dialog.Title asChild>
            <span className="sr-only">{promotion.title}</span>
          </Dialog.Title>
          <PromotionCard
            promotion={promotion}
            onFollow={() => onOpenChange(false)}
          />
          <Dialog.Close
            ref={closeRef}
            className="promotion-close"
            aria-label="Cerrar promoción"
          >
            <X size={20} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function PromotionWindow({ enabled }: { enabled: boolean }) {
  const { promotions, loading } = useContent();
  const [selected, setSelected] = useState<Promotion | null>(null);
  const [open, setOpen] = useState(false);
  const shown = useRef(false);
  useEffect(() => {
    if (!enabled || loading || shown.current) return;
    const eligible = promotions.find((promotion) => {
      if (promotionStatus(promotion) !== "Activa") return false;
      const key = `ocheto-promotion:${promotion.id}:${promotion.updated_at}`;
      try {
        if (promotion.frequency === "session")
          return !sessionStorage.getItem(key);
        if (promotion.frequency === "daily")
          return (
            localStorage.getItem(key) !==
            new Date().toLocaleDateString("en-CA", {
              timeZone: "America/La_Paz",
            })
          );
      } catch {
        /* Still usable when the browser blocks storage. */
      }
      return true;
    });
    if (!eligible) return;
    const timer = window.setTimeout(() => {
      if (promotionStatus(eligible) !== "Activa") return;
      shown.current = true;
      setSelected(eligible);
      setOpen(true);
      const key = `ocheto-promotion:${eligible.id}:${eligible.updated_at}`;
      try {
        if (eligible.frequency === "session")
          sessionStorage.setItem(key, "seen");
        if (eligible.frequency === "daily")
          localStorage.setItem(
            key,
            new Date().toLocaleDateString("en-CA", {
              timeZone: "America/La_Paz",
            }),
          );
      } catch {
        /* Dismissal remains valid for this page load. */
      }
    }, eligible.delay_seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [promotions, enabled, loading]);
  return selected ? (
    <PromotionDialog promotion={selected} open={open} onOpenChange={setOpen} />
  ) : null;
}
