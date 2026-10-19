import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router';
import { ArrowRight, ArrowUpRight, Heart, MapPin } from 'lucide-react';
import OchetoCafeIllustration from '@/components/illustrations/OchetoCafeIllustration';
import './Manifesto.css';

const neighborhoods = ['Zuazo', 'Illampu', 'Oruro'];
const revealEase = [0.16, 1, 0.3, 1] as const;

export default function Manifesto() {
  const reduceMotion = useReducedMotion();
  const reveal = {
    initial: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: reduceMotion ? 0 : 0.75, ease: revealEase },
  };

  return (
    <section id="manifesto" className="ocheto-story" aria-labelledby="ocheto-story-title">
      <div className="ocheto-story__inner">
        <div className="ocheto-story__masthead">
          <span className="ocheto-story__eyebrow">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2v20M2 12h20M5 5l14 14M5 19 19 5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            Quiénes somos
          </span>
          <span className="ocheto-story__origin">De La Paz, con cariño.</span>
        </div>

        <div className="ocheto-story__composition">
          <motion.div {...reveal} className="ocheto-story__copy">
            <p className="ocheto-story__overline">El café es solo el comienzo</p>
            <h2 id="ocheto-story-title" className="ocheto-story__title">
              Un café.{' '}<br />
              Mil pequeños{' '}<br />
              <span className="ocheto-story__accent">
                detalles.
                <svg viewBox="0 0 400 28" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M5 17C90 4 224 3 391 12M34 24C144 14 276 14 368 20" />
                </svg>
              </span>
            </h2>

            <p className="ocheto-story__description">
              Una taza preparada con calma. Un postre hecho con dedicación.
              Un lugar donde te sientes bienvenido.
            </p>
            <p className="ocheto-story__description ocheto-story__description--secondary">
              Eso es Ocheto: ingredientes de calidad y pequeños gestos que hacen
              especial lo cotidiano. Porque el cariño también se sirve.
            </p>

            <div className="ocheto-story__signature">
              <Heart size={17} strokeWidth={1.4} aria-hidden="true" />
              <span>De nuestro equipo, para ti.</span>
            </div>

            <Link to="/nosotros" className="ocheto-story__cta">
              Conoce nuestra historia
              <span className="ocheto-story__cta-icon">
                <ArrowUpRight size={20} strokeWidth={1.6} aria-hidden="true" />
              </span>
            </Link>
          </motion.div>

          <motion.figure
            {...reveal}
            transition={{ ...reveal.transition, delay: reduceMotion ? 0 : 0.12 }}
            className="ocheto-story__figure"
          >
            <span className="ocheto-story__figure-note">Café, postres y buenos momentos.</span>
            <OchetoCafeIllustration />
            <figcaption className="ocheto-story__caption">
              Siempre hay un lugar para ti
              <svg viewBox="0 0 64 36" fill="none" aria-hidden="true">
                <path d="M3 29C21 35 49 25 52 5M43 10l10-7 7 12" />
              </svg>
            </figcaption>
          </motion.figure>
        </div>

        <motion.div {...reveal} className="ocheto-story__places">
          <div className="ocheto-story__places-intro">
            <span className="ocheto-story__places-number">3</span>
            <p>tiendas en La Paz.<br /><strong>El mismo cariño.</strong></p>
          </div>
          <ul className="ocheto-story__neighborhoods" aria-label="Nuestras tiendas">
            {neighborhoods.map((neighborhood) => (
              <li key={neighborhood}>
                <MapPin size={15} strokeWidth={1.5} aria-hidden="true" />
                {neighborhood}
              </li>
            ))}
          </ul>
          <Link to="/contacto" className="ocheto-story__places-link">
            Encuentra tu Ocheto
            <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
