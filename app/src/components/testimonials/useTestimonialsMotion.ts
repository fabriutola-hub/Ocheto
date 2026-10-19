import { useRef, type RefObject } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin);

export default function useTestimonialsMotion(scope: RefObject<HTMLElement | null>, index: number, direction: number) {
  const previousIndex = useRef(index);

  useGSAP(() => {
    const section = scope.current;
    if (!section) return;
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: { trigger: section, start: 'top 78%', once: true },
      })
        .from('.voices__reveal', { autoAlpha: 0, y: 26, duration: .85, stagger: .09 }, 0)
        .fromTo('[data-voices-draw]', { drawSVG: '0% 0%' }, {
          drawSVG: '0% 100%', duration: 1.2, stagger: .025, ease: 'power2.inOut',
        }, .3);
    }, section);

    return () => media.revert();
  }, { scope });

  useGSAP(() => {
    const changed = previousIndex.current !== index;
    previousIndex.current = index;
    if (!changed) return;
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.voices__card-motion', {
        autoAlpha: 0, x: direction * 32, y: 14, rotation: direction * 1.5,
      }, {
        autoAlpha: 1, x: 0, y: 0, rotation: 0,
        duration: .65, stagger: .075, ease: 'power3.out', clearProps: 'transform,opacity,visibility',
      });
    }, scope.current!);

    return () => media.revert();
  }, { scope, dependencies: [index, direction], revertOnUpdate: true });
}
