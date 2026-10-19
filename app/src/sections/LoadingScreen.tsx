import { useEffect, useRef, useState } from 'react';
import {
  animate,
  cubicBezier,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import BearBaristaIllustration from '@/components/loading/BearBaristaIllustration';
import LoadingProgress, { LOADING_STEPS } from '@/components/loading/LoadingProgress';

interface LoadingScreenProps {
  onComplete: () => void;
}

const WELCOME_DURATION = 4;
const REDUCED_MOTION_DURATION = 0.6;
const REVEAL_EASE = cubicBezier(0.76, 0, 0.24, 1);

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const reduceMotion = Boolean(useReducedMotion());
  // Seconds are shared by every part of the scene; no independent animation timers.
  const timeline = useMotionValue(0);
  const hasCompleted = useRef(false);
  const currentStep = useRef(reduceMotion ? 2 : 0);
  const [stepIndex, setStepIndex] = useState(currentStep.current);

  const curtainY = useTransform(timeline, [0, 3.4, 4], ['0%', '0%', '-100%'], {
    ease: REVEAL_EASE,
  });
  const reducedOpacity = useTransform(timeline, [0, 0.45, 0.6], [1, 1, 0]);
  const brandOpacity = useTransform(timeline, [0, 0.45], [0, 1]);
  const copyOpacity = useTransform(timeline, [0.15, 0.65], [0, 1]);
  const copyY = useTransform(timeline, [0.15, 0.7], [12, 0]);

  useMotionValueEvent(timeline, 'change', (seconds) => {
    const isCoffeeReady = seconds >= 2.5;
    const isAddingCare = seconds >= 1.55;
    const nextStep = reduceMotion || isCoffeeReady ? 2 : isAddingCare ? 1 : 0;
    if (nextStep !== currentStep.current) {
      currentStep.current = nextStep;
      setStepIndex(nextStep);
    }
  });

  useEffect(() => {
    let isActive = true;
    timeline.set(0);
    const duration = reduceMotion ? REDUCED_MOTION_DURATION : WELCOME_DURATION;
    const controls = animate(timeline, duration, {
      duration,
      ease: 'linear',
      onComplete: () => {
        if (isActive && !hasCompleted.current) {
          hasCompleted.current = true;
          onComplete();
        }
      },
    });

    return () => {
      isActive = false;
      controls.stop();
    };
  }, [onComplete, reduceMotion, timeline]);

  return (
    <motion.div
      className="ocheto-welcome fixed inset-0 z-[9999] overflow-hidden"
      style={{ y: reduceMotion ? 0 : curtainY, opacity: reduceMotion ? reducedOpacity : 1 }}
      aria-label="Bienvenido a Ocheto Coffee"
    >
      <div className="ocheto-welcome__paper absolute inset-0 pointer-events-none" aria-hidden="true" />

      <div className="ocheto-welcome__layout relative h-full flex flex-col items-center">
        <motion.header
          className="ocheto-welcome__header w-full flex items-center justify-between"
          style={{ opacity: reduceMotion ? 1 : brandOpacity }}
        >
          <span className="ocheto-welcome__eyebrow hidden sm:block">Café & pequeños detalles</span>
          <div className="ocheto-welcome__brand relative shrink-0">
            <img
              src="/assets/logo-ocheto.png"
              alt="Ocheto Coffee"
              width="104"
              height="104"
              className="absolute w-[104px] h-[104px] max-w-none object-contain"
            />
          </div>
          <span className="ocheto-welcome__eyebrow hidden sm:block">La Paz, Bolivia</span>
        </motion.header>

        <div className="ocheto-welcome__main flex-1 min-h-0 w-full flex flex-col items-center justify-center">
          <div className="ocheto-welcome__illustration w-full">
            <BearBaristaIllustration timeline={timeline} reduceMotion={reduceMotion} />
          </div>

          <motion.div
            className="ocheto-welcome__copy text-center"
            style={{ opacity: reduceMotion ? 1 : copyOpacity, y: reduceMotion ? 0 : copyY }}
          >
            <h1 className="ocheto-welcome__title font-fraunces">
              Preparando<br />
              <span className="italic">algo especial</span>
            </h1>
            <p className="ocheto-welcome__handwritten font-caveat">Hecho con cariño</p>
          </motion.div>

          <LoadingProgress timeline={timeline} reduceMotion={reduceMotion} />
          <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {LOADING_STEPS[stepIndex].label}
          </p>
        </div>

        <footer className="ocheto-welcome__footer flex items-center justify-center gap-3" aria-hidden="true">
          <span className="h-px w-7 bg-current opacity-25" />
          <span>De nuestra casa, para ti.</span>
          <span className="h-px w-7 bg-current opacity-25" />
        </footer>
      </div>
    </motion.div>
  );
}
