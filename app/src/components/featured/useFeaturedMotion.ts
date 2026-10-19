import { useRef, type RefObject } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { FAVORITE_BACKDROPS } from '@/components/illustrations/FavoritesDetails';

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin, MorphSVGPlugin);

export default function useFeaturedMotion(scope: RefObject<HTMLElement | null>, currentIndex: number, direction: number) {
  const previousIndex = useRef(currentIndex);

  useGSAP(() => {
    const section = scope.current;
    if (!section) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: { trigger: section, start: 'top 82%', once: true },
      })
        .fromTo('.favorites__reveal', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .85, stagger: .09 }, 0)
        .fromTo('[data-favorites-draw]', { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 1.25, stagger: .06, ease: 'power2.inOut' }, .25);
    }, section);
    return () => media.revert();
  }, { scope });

  useGSAP(() => {
    const section = scope.current;
    if (!section) return;
    const fromIndex = previousIndex.current;
    const changed = fromIndex !== currentIndex;
    previousIndex.current = currentIndex;
    const media = gsap.matchMedia();
    const artwork = Array.from(section.querySelectorAll<HTMLElement>('[data-favorite-art]'));
    const details = Array.from(section.querySelectorAll<HTMLElement>('[data-favorite-detail]'));
    const backdrop = section.querySelector('[data-favorite-backdrop]');
    const fromShape = FAVORITE_BACKDROPS[fromIndex % FAVORITE_BACKDROPS.length];
    const nextShape = FAVORITE_BACKDROPS[currentIndex % FAVORITE_BACKDROPS.length];

    media.add({
      motion: '(prefers-reduced-motion: no-preference)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    }, (context) => {
      const reduceMotion = context.conditions!.reduceMotion;
      const activeArtwork = artwork[currentIndex];
      const activeDetails = details[currentIndex];
      if (!activeArtwork || !activeDetails || !backdrop) return;
      gsap.set(artwork.filter((_, index) => index !== currentIndex), { autoAlpha: 0 });
      gsap.set(details.filter((_, index) => index !== currentIndex), { autoAlpha: 0 });
      gsap.set([activeArtwork, activeDetails], { autoAlpha: 1 });

      if (reduceMotion) {
        gsap.set(backdrop, { attr: { d: nextShape } });
        return;
      }

      if (changed) {
        const oldArtwork = artwork[fromIndex];
        const oldDetails = details[fromIndex];
        const transition = gsap.timeline({ defaults: { ease: 'power3.out' } });
        if (oldArtwork && oldDetails) {
          transition
            .fromTo(oldArtwork, { autoAlpha: 1, x: 0, rotation: 0 }, {
              autoAlpha: 0, x: -direction * 45, rotation: -direction * 5, duration: .32,
            }, 0)
            .fromTo(oldDetails, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -12, duration: .2 }, 0);
        }
        transition
          .fromTo(activeArtwork, { autoAlpha: 0, x: direction * 50, rotation: direction * 5, scale: .94 }, {
            autoAlpha: 1, x: 0, rotation: 0, scale: 1, duration: .78,
          }, .13)
          .fromTo(activeDetails, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: .6 }, .19)
          .fromTo(backdrop, { morphSVG: fromShape }, { morphSVG: nextShape, duration: .9, ease: 'power2.inOut' }, 0);
      } else {
        gsap.set(backdrop, { attr: { d: nextShape } });
      }

      const floatTarget = activeArtwork.querySelector('.favorites__product-float');
      const float = floatTarget ? gsap.fromTo(floatTarget, { y: 3, rotation: -.7 }, {
        y: -4, rotation: .7, duration: 3.4, ease: 'sine.inOut', repeat: -1, yoyo: true, paused: true,
      }) : undefined;
      const bounds = section.getBoundingClientRect();
      let inView = bounds.top < window.innerHeight && bounds.bottom > 0;
      const updatePlayback = () => {
        if (inView && document.visibilityState === 'visible') float?.resume();
        else float?.pause();
      };
      ScrollTrigger.create({
        trigger: section, start: 'top bottom', end: 'bottom top',
        onToggle: (self) => { inView = self.isActive; updatePlayback(); },
        onRefresh: (self) => { inView = self.isActive; updatePlayback(); },
      });
      document.addEventListener('visibilitychange', updatePlayback);
      updatePlayback();
      return () => document.removeEventListener('visibilitychange', updatePlayback);
    }, section);
    return () => media.revert();
  }, { scope, dependencies: [currentIndex, direction], revertOnUpdate: true });
}
