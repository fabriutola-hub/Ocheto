import { motion, useTransform, type MotionValue } from 'framer-motion';

export const LOADING_STEPS = [
  { label: 'Un poquito de café…', start: 0, end: 1.55, fade: [0, 0.2, 1.4, 1.55] },
  { label: 'Un poquito de cariño…', start: 1.55, end: 2.5, fade: [1.4, 1.55, 2.35, 2.5] },
  { label: 'Tu momento Ocheto', start: 2.5, end: 3.4, fade: [2.35, 2.5, 3.4, 4] },
];

interface LoadingProgressProps {
  timeline: MotionValue<number>;
  reduceMotion: boolean;
}

function LoadingStep({
  timeline,
  reduceMotion,
  index,
}: LoadingProgressProps & { index: number }) {
  const step = LOADING_STEPS[index];
  const fill = useTransform(timeline, [step.start, step.end], [0, 1]);
  const opacity = useTransform(timeline, step.fade, index === 2 ? [0, 1, 1, 1] : [0, 1, 1, 0]);
  const textY = useTransform(timeline, step.fade, [5, 0, 0, -5]);

  return (
    <>
      <span className="ocheto-welcome__segment overflow-hidden rounded-full">
        <motion.span
          className="block h-full w-full rounded-full origin-left"
          style={{ scaleX: reduceMotion ? 1 : fill }}
        />
      </span>
      <motion.span
        className="ocheto-welcome__step absolute left-0 right-0 text-center"
        style={{
          opacity: reduceMotion ? (index === 2 ? 1 : 0) : opacity,
          y: reduceMotion ? 0 : textY,
        }}
      >
        {step.label}
      </motion.span>
    </>
  );
}

export default function LoadingProgress(props: LoadingProgressProps) {
  return (
    <div className="ocheto-welcome__progress relative flex justify-center gap-2" aria-hidden="true">
      {LOADING_STEPS.map((step, index) => (
        <LoadingStep key={step.label} {...props} index={index} />
      ))}
    </div>
  );
}
