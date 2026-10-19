import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import ProcessIllustration from '@/components/illustrations/ProcessIllustration';
import { PROCESS_STEPS } from '@/data';
import './Process.css';

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollToPlugin, DrawSVGPlugin, MorphSVGPlugin);

const BEAN_SHAPE = 'M19 43C7 28 18 10 36 10C54 10 65 28 53 45C40 62 28 58 19 43Z';
const HEART_SHAPE = 'M36 59C30 53 9 39 9 23C9 9 28 7 36 20C44 7 63 9 63 23C63 39 42 53 36 59Z';
const sceneNotes = [
  'Lo bueno empieza en el origen.',
  'Las cosas buenas llevan su tiempo.',
  'Un poco de técnica. Mucho cariño.',
  'Y ahora, este momento es tuyo.',
];
const chapterLabels = ['El origen', 'El cuidado', 'El oficio', 'El encuentro'];

function illustrateScene(scene: Element, timeline: gsap.core.Timeline) {
  const strokes = scene.querySelectorAll('[data-draw]');
  const washes = scene.querySelectorAll('[data-wash]');
  const details = scene.querySelectorAll('[data-pop]');
  const steam = scene.querySelectorAll('[data-steam]');

  timeline.fromTo(scene.closest('figure') ?? scene,
    { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45 }, 0,
  );
  if (washes.length) {
    timeline.fromTo(washes, { opacity: 0 }, { opacity: 1, stagger: 0.035, duration: 0.65 }, 0.15);
  }
  if (strokes.length) {
    timeline.fromTo(strokes,
      { drawSVG: '0% 0%' },
      { drawSVG: '0% 100%', stagger: 0.025, duration: 1.15, ease: 'power2.inOut' },
      0.1,
    );
  }
  if (details.length) {
    timeline.fromTo(details,
      { scale: 0.5, opacity: 0, transformOrigin: '50% 50%' },
      { scale: 1, opacity: 1, stagger: 0.08, duration: 0.55, ease: 'back.out(1.4)' },
      0.65,
    );
  }
  if (steam.length) {
    timeline.fromTo(steam,
      { drawSVG: '0% 0%', opacity: 0.3 },
      { drawSVG: '0% 100%', opacity: 1, stagger: 0.12, duration: 1.2 },
      0.75,
    );
  }
  return timeline;
}

export default function Process() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollTweenRef = useRef<gsap.core.Tween | null>(null);
  const [activeStep, setActiveStep] = useState(0);

  const { contextSafe } = useGSAP(() => {
    const section = sectionRef.current;
    if (!section) return;
    const media = gsap.matchMedia();

    media.add({
      desktop: '(min-width: 900px)',
      mobile: '(max-width: 899px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    }, (context) => {
      const { desktop, reduceMotion } = context.conditions!;
      const chapters = Array.from(section.querySelectorAll<HTMLElement>('.ocheto-journey__chapter'));

      if (!reduceMotion) {
        gsap.from('.ocheto-journey__header-reveal', {
          y: 24,
          opacity: 0,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.ocheto-journey__header', start: 'top 85%', once: true },
        });
        gsap.fromTo('.ocheto-journey__route-progress',
          { scaleY: 0, transformOrigin: '50% 0%' },
          {
            scaleY: 1, ease: 'none',
            scrollTrigger: {
              trigger: '.ocheto-journey__chapters', start: 'top 60%',
              endTrigger: '#proceso-4', end: 'top 60%', scrub: 0.35,
            },
          },
        );
        if (desktop) {
          gsap.to('.ocheto-journey__seal-mark', {
            morphSVG: { shape: HEART_SHAPE, shapeIndex: 0 },
            ease: 'none',
            scrollTrigger: {
              trigger: '.ocheto-journey__chapters', start: 'top 60%',
              endTrigger: '#proceso-4', end: 'top 60%', scrub: 0.4,
            },
          });
        }
      }

      chapters.forEach((chapter, index) => {
        if (desktop) {
          ScrollTrigger.create({
            id: `ocheto-process-${index}`,
            trigger: chapter,
            start: 'top 60%',
            end: 'bottom 60%',
            onEnter: () => setActiveStep(index),
            onEnterBack: () => setActiveStep(index),
          });
        } else if (!reduceMotion) {
          const scene = chapter.querySelector('.ocheto-journey__mobile-art svg');
          if (scene) {
            illustrateScene(scene, gsap.timeline({
              defaults: { ease: 'power2.out' },
              scrollTrigger: { trigger: scene, start: 'top 85%', once: true },
            }));
          }
        }
      });
    }, section);

    // The welcome screen initially constrains <main>; refresh when it opens or fonts settle.
    let disposed = false;
    let refreshFrame = 0;
    const refreshLayout = () => {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => {
        if (!disposed) ScrollTrigger.refresh();
      });
    };
    const layoutObserver = new ResizeObserver(refreshLayout);
    layoutObserver.observe(section.closest('main') ?? section);
    void document.fonts.ready.then(() => { if (!disposed) refreshLayout(); });

    return () => {
      disposed = true;
      cancelAnimationFrame(refreshFrame);
      layoutObserver.disconnect();
      media.revert();
    };
  }, { scope: sectionRef });

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const scene = sectionRef.current?.querySelector(`.ocheto-journey__scene[data-stage="${activeStep}"] svg`);
      if (scene) {
        illustrateScene(scene, gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: { trigger: '.ocheto-journey__atelier', start: 'top 90%', once: true },
        }));
      }
    }, sectionRef);
    return () => media.revert();
  }, { scope: sectionRef, dependencies: [activeStep], revertOnUpdate: true });

  const goToStep = contextSafe((index: number) => {
    const chapter = sectionRef.current?.querySelector(`#proceso-${index + 1}`);
    if (!chapter) return;
    scrollTweenRef.current?.kill();
    const scrollRoot = document.documentElement;
    const previousScrollBehavior = scrollRoot.style.scrollBehavior;
    const restoreScrollBehavior = () => {
      scrollRoot.style.scrollBehavior = previousScrollBehavior;
      scrollTweenRef.current = null;
    };
    // Native smooth scrolling would compete with ScrollToPlugin's frame updates.
    gsap.set(scrollRoot, { scrollBehavior: 'auto' });
    scrollTweenRef.current = gsap.to(window, {
      scrollTo: {
        y: chapter, offsetY: Math.min(window.innerHeight * 0.3, 200),
        autoKill: true, onAutoKill: restoreScrollBehavior,
      },
      duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.85,
      ease: 'power2.inOut',
      overwrite: 'auto',
      onComplete: restoreScrollBehavior,
      onInterrupt: restoreScrollBehavior,
    });
  });

  return (
    <section id="proceso" ref={sectionRef} className="ocheto-journey" aria-labelledby="ocheto-journey-title">
      <div className="ocheto-journey__inner">
        <header className="ocheto-journey__header">
          <div>
            <p className="ocheto-journey__eyebrow ocheto-journey__header-reveal">
              <span aria-hidden="true">✳</span> Del grano a la taza
            </p>
            <h2 id="ocheto-journey-title" className="ocheto-journey__title ocheto-journey__header-reveal">
              El cariño también{' '}<br /><em>se prepara.</em>
            </h2>
          </div>
          <div className="ocheto-journey__intro ocheto-journey__header-reveal">
            <p>Cuatro etapas. La misma dedicación.</p>
            <p>Detrás de tu bebida favorita hay una forma de hacer las cosas: con tiempo, con oficio y contigo en mente.</p>
            <span className="ocheto-journey__scroll-note"><ArrowDown size={15} aria-hidden="true" /> Descubre el recorrido</span>
          </div>
        </header>

        <div className="ocheto-journey__body">
          <div className="ocheto-journey__atelier">
            <div className="ocheto-journey__paper">
              <div className="ocheto-journey__paper-header">
                <span>Cuaderno de Ocheto</span>
                <span>{String(activeStep + 1).padStart(2, '0')} <span className="ocheto-journey__paper-total">/ 04</span></span>
              </div>
              <div className="ocheto-journey__canvas">
                {PROCESS_STEPS.map((step, index) => (
                  <figure key={step.step} className="ocheto-journey__scene" data-stage={index} hidden={activeStep !== index}>
                    <ProcessIllustration stage={index} />
                    <figcaption>{sceneNotes[index]}</figcaption>
                  </figure>
                ))}
              </div>
              <nav className="ocheto-journey__navigation" aria-label="Etapas de nuestro proceso">
                {PROCESS_STEPS.map((step, index) => (
                  <button key={step.step} type="button" aria-label={`Ver etapa ${step.step}: ${step.title}`}
                    aria-current={activeStep === index ? 'step' : undefined} onClick={() => goToStep(index)}>
                    {step.step}
                  </button>
                ))}
                <span>{PROCESS_STEPS[activeStep].title}</span>
              </nav>
            </div>
            <div className="ocheto-journey__atelier-footer">
              <svg viewBox="0 0 72 72" fill="none" aria-hidden="true">
                <circle cx="36" cy="36" r="34" stroke="currentColor" strokeOpacity=".5" strokeDasharray="2 4" />
                <path className="ocheto-journey__seal-mark" d={BEAN_SHAPE} fill="currentColor" />
              </svg>
              <p>Del primer ingrediente<br /><span>al último detalle.</span></p>
            </div>
          </div>

          <div className="ocheto-journey__chapters">
            <div className="ocheto-journey__route" aria-hidden="true">
              <span className="ocheto-journey__route-progress" />
            </div>
            <ol className="ocheto-journey__chapter-list" aria-label="De un buen ingrediente a tu momento favorito">
            {PROCESS_STEPS.map((step, index) => (
              <li key={step.step} id={`proceso-${index + 1}`} className="ocheto-journey__chapter" data-current={activeStep === index}>
                <span className="ocheto-journey__chapter-number" aria-hidden="true">{step.step}</span>
                <article aria-labelledby={`proceso-title-${index}`}>
                  <p className="ocheto-journey__chapter-label">{chapterLabels[index]}</p>
                  <h3 id={`proceso-title-${index}`}>{step.title}</h3>
                  <p className="ocheto-journey__subtitle">{step.subtitle}</p>
                  <p className="ocheto-journey__description">{step.description}</p>
                  <figure className="ocheto-journey__mobile-art">
                    <ProcessIllustration stage={index} />
                    <figcaption>{sceneNotes[index]}</figcaption>
                  </figure>
                </article>
              </li>
            ))}
            </ol>
          </div>
        </div>

        <footer className="ocheto-journey__footer">
          <p>Más que una receta.<br /><em>Nuestra manera de cuidarte.</em></p>
          <Link to="/nosotros" className="ocheto-journey__cta">Conoce nuestra historia <ArrowUpRight size={20} strokeWidth={1.5} aria-hidden="true" /></Link>
        </footer>
      </div>
    </section>
  );
}
