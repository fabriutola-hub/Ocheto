import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ArrowRight, ArrowUpRight, Star } from 'lucide-react';
import CommunityIllustration from '@/components/illustrations/CommunityIllustration';
import useTestimonialsMotion from '@/components/testimonials/useTestimonialsMotion';
import { TESTIMONIALS } from '@/data';
import type { Testimonial } from '@/types';
import './Testimonials.css';

// Open the guestbook with Luciana's note, followed by Camila's.
const COMMUNITY_NOTES = [
  ...TESTIMONIALS.filter((testimonial) => testimonial.id === 't5'),
  ...TESTIMONIALS.filter((testimonial) => testimonial.id !== 't5'),
];

const dateFormatter = new Intl.DateTimeFormat('es-BO', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

const wrapIndex = (index: number) =>
  (index + COMMUNITY_NOTES.length) % COMMUNITY_NOTES.length;

function RatingStars({ rating }: { rating: number }) {
  return (
    <span className="voices__stars" role="img" aria-label={rating + ' de 5 estrellas'}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} size={14} strokeWidth={1.4} fill={index < rating ? 'currentColor' : 'none'} aria-hidden="true" />
      ))}
    </span>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="voices__google-mark">
      <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-1.99 3.02v2.51h3.23c1.9-1.75 2.98-4.33 2.98-7.36Z" />
      <path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.23-2.51c-.9.6-2.05.97-3.39.97-2.6 0-4.81-1.76-5.6-4.13H3.06v2.59A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.4 13.92a6 6 0 0 1 0-3.84V7.49H3.06a10 10 0 0 0 0 9.02l3.34-2.59Z" />
      <path fill="#EA4335" d="M12 5.95c1.47 0 2.78.5 3.82 1.5l2.86-2.87A9.62 9.62 0 0 0 12 2a10 10 0 0 0-8.94 5.49l3.34 2.59C7.19 7.71 9.4 5.95 12 5.95Z" />
    </svg>
  );
}

function CommunityCard({ testimonial, variant }: { testimonial: Testimonial; variant: 'primary' | 'secondary' }) {
  const initials = testimonial.name.split(' ').map((part) => part[0]).slice(0, 2).join('');

  return (
    <article className={'voices__card voices__card--' + variant} aria-label={'Reseña de ' + testimonial.name}>
      <div className="voices__card-top">
        <svg className="voices__quote-mark" viewBox="0 0 42 34" fill="currentColor" aria-hidden="true">
          <path d="M0 21C0 10 5 3 16 0l2 5C11 8 8 12 8 16h10v18H0V21Zm24 0C24 10 29 3 40 0l2 5c-7 3-10 7-10 11h10v18H24V21Z" />
        </svg>
        <RatingStars rating={testimonial.rating} />
      </div>

      <blockquote className="voices__quote">“{testimonial.text}”</blockquote>

      <footer className="voices__author">
        <span className="voices__avatar" aria-hidden="true">{initials}</span>
        <div className="voices__author-details">
          <h3>{testimonial.name}</h3>
          <p>{testimonial.role}</p>
        </div>
        <time dateTime={testimonial.date}>
          {dateFormatter.format(new Date(testimonial.date + 'T00:00:00Z'))}
        </time>
      </footer>
    </article>
  );
}

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const pointerOrigin = useRef<{ x: number; y: number; id: number } | null>(null);
  const [{ index, direction }, setCurrentNote] = useState({ index: 0, direction: 1 });

  useTestimonialsMotion(sectionRef, index, direction);

  const goToNote = (nextIndex: number, nextDirection: number) => {
    setCurrentNote({ index: wrapIndex(nextIndex), direction: nextDirection });
  };

  const paginate = (step: number) => {
    setCurrentNote((current) => ({ index: wrapIndex(current.index + step), direction: step }));
  };

  const handleKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      paginate(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      paginate(-1);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      goToNote(event.key === 'Home' ? 0 : COMMUNITY_NOTES.length - 1, event.key === 'Home' ? -1 : 1);
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.pointerType === 'mouse') return;
    pointerOrigin.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const origin = pointerOrigin.current;
    pointerOrigin.current = null;
    if (!origin || origin.id !== event.pointerId) return;
    const distanceX = event.clientX - origin.x;
    const distanceY = event.clientY - origin.y;
    if (Math.abs(distanceX) > 60 && Math.abs(distanceX) > Math.abs(distanceY) * 1.4) {
      paginate(distanceX < 0 ? 1 : -1);
    }
  };

  return (
    <section id="testimonials" className="voices" ref={sectionRef} aria-labelledby="ocheto-voices-title">
      <div className="voices__inner">
        <div className="voices__masthead" aria-hidden="true">
          <span><span className="voices__asterisk">✳</span> La comunidad Ocheto</span>
          <span>Un café. Muchas historias.</span>
        </div>

        <div className="voices__layout">
          <div className="voices__intro">
            <p className="voices__eyebrow voices__reveal">Lo que dicen nuestros clientes</p>
            <h2 id="ocheto-voices-title" className="voices__title voices__reveal">
              Se viene por<br />el café.<br />
              <em>Se vuelve por<br />el cariño.</em>
              <svg className="voices__underline" viewBox="0 0 280 17" fill="none" aria-hidden="true">
                <path data-voices-draw d="M3 11C74 2 190 2 275 8M32 15c76-5 137-5 202-2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </h2>
            <p className="voices__description voices__reveal">
              <strong>2,000+ personas</strong> ya vibran con nosotros.<br />
              Estas son algunas de sus historias.
            </p>

            <div className="voices__rating voices__reveal">
              <span className="voices__rating-value">4.9<span>/ 5</span></span>
              <div className="voices__rating-details">
                <RatingStars rating={4.9} />
                <span><GoogleMark /> Google Reviews</span>
              </div>
            </div>

            <figure className="voices__illustration voices__reveal">
              <CommunityIllustration />
              <figcaption>Los mejores momentos<br />siempre se comparten.</figcaption>
            </figure>
          </div>

          <div
            className="voices__board voices__reveal"
            role="region"
            aria-roledescription="carrusel"
            aria-label="Reseñas de nuestros clientes"
            aria-describedby="ocheto-voices-help"
            tabIndex={0}
            onKeyDown={handleKeyboard}
          >
            <div className="voices__board-heading" aria-hidden="true">
              <span>El cariño, de vuelta.</span>
              <svg viewBox="0 0 78 48" fill="none">
                <path data-voices-draw d="M3 4c39-4 58 9 51 29M43 25l10 12 14-8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            <div
              id="ocheto-community-notes"
              className="voices__cards"
              aria-live="polite"
              aria-atomic="true"
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => { pointerOrigin.current = null; }}
              onPointerLeave={() => { pointerOrigin.current = null; }}
            >
              <div className="voices__slot voices__slot--primary">
                <span className="voices__tape" aria-hidden="true" />
                <div key={'primary-' + index} className="voices__card-motion">
                  <CommunityCard testimonial={COMMUNITY_NOTES[index]} variant="primary" />
                </div>
              </div>
              <div className="voices__slot voices__slot--secondary">
                <div key={'secondary-' + index} className="voices__card-motion">
                  <CommunityCard testimonial={COMMUNITY_NOTES[wrapIndex(index + 1)]} variant="secondary" />
                </div>
              </div>
            </div>

            <div className="voices__navigation" role="group" aria-label="Navegación de reseñas">
              <div className="voices__pagination">
                {COMMUNITY_NOTES.map((testimonial, noteIndex) => (
                  <button
                    key={testimonial.id}
                    type="button"
                    aria-label={'Ver reseña de ' + testimonial.name}
                    aria-pressed={noteIndex === index}
                    aria-controls="ocheto-community-notes"
                    onClick={() => goToNote(noteIndex, noteIndex > index ? 1 : -1)}
                  ><span /></button>
                ))}
              </div>
              <span className="voices__counter" aria-label={'Reseña ' + (index + 1) + ' de ' + COMMUNITY_NOTES.length}>
                <span>{String(index + 1).padStart(2, '0')}</span> / {String(COMMUNITY_NOTES.length).padStart(2, '0')}
              </span>
              <div className="voices__arrows">
                <button type="button" onClick={() => paginate(-1)} aria-label="Reseña anterior" aria-controls="ocheto-community-notes">
                  <ArrowLeft size={19} strokeWidth={1.5} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => paginate(1)} aria-label="Siguiente reseña" aria-controls="ocheto-community-notes">
                  <ArrowRight size={19} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </div>
            <p id="ocheto-voices-help" className="sr-only">Usa las flechas del teclado o los botones para explorar las reseñas. En una pantalla táctil también puedes deslizar las tarjetas.</p>
          </div>
        </div>

        <div className="voices__closing">
          <p>La próxima historia <em>puede ser la tuya.</em></p>
          <Link to="/contacto">Encuentra tu mesa <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" /></Link>
        </div>
      </div>
      <svg className="voices__paper-edge" viewBox="0 0 1440 18" preserveAspectRatio="none" aria-hidden="true">
        <path d="m0 7 34 4 28-7 38 5 32-5 29 8 36-4 33 6 35-9 32 5 34-5 36 8 29-3 35 4 32-9 38 6 30-5 37 8 32-4 36 5 32-9 35 7 33-3 32 5 38-8 31 4 36-6 34 9 31-4 37 6 30-8 36 3 35-5 32 8 35-4 32 7 36-8 33 5 32-5 38 7 32-4 38 3 32-6 38 5V18H0Z" fill="currentColor" />
      </svg>
    </section>
  );
}
