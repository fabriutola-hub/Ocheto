import { useRef, type RefObject } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin);

export default function useHeroMotion(scope: RefObject<HTMLElement | null>) {
  const hasEntered = useRef(false);

  useGSAP(() => {
    const hero = scope.current;
    if (!hero) return;
    const media = gsap.matchMedia();

    media.add({
      desktop: '(min-width: 1024px)',
      mobile: '(max-width: 1023px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    }, (context) => {
      const { desktop, reduceMotion } = context.conditions!;
      if (reduceMotion) {
        hasEntered.current = true;
        return;
      }

      const visible = (element: Element) => element.getClientRects().length > 0;
      const satellites = Array.from(hero.querySelectorAll('[data-hero-satellite-entry]')).filter(visible);
      const floats = Array.from(hero.querySelectorAll<HTMLElement>('[data-hero-float]')).filter(visible);
      const titleRows = hero.querySelectorAll(desktop
        ? '.hero-title__desktop .hero-title__row'
        : '.hero-title__mobile .hero-title__row');
      const loops: gsap.core.Animation[] = [];
      let entrance: gsap.core.Timeline | undefined;

      if (!hasEntered.current) {
        entrance = gsap.timeline({
          paused: true,
          defaults: { ease: 'power3.out' },
          onComplete: () => { hasEntered.current = true; },
        });
        entrance
          .fromTo(titleRows, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12 }, 0)
          .fromTo('.hero__reveal', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.09 }, 0.22)
          .fromTo('[data-hero-signature-entry]', { autoAlpha: 0, scale: 0.94, y: 20 }, { autoAlpha: 1, scale: 1, y: 0, duration: 1.15 }, 0.12)
          .fromTo(satellites, { autoAlpha: 0, scale: 0.94, y: 14 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.85, stagger: 0.09 }, 0.45)
          .fromTo('[data-hero-accent]', { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.7 }, 0.62);
      }

      floats.forEach((element) => {
        const distance = Number(element.dataset.distance ?? 8) * (desktop ? 1 : 0.65);
        const rotation = Number(element.dataset.rotation ?? 0);
        const turn = Number(element.dataset.turn ?? 1.5);
        const duration = Number(element.dataset.duration ?? 6) / 2;
        loops.push(gsap.fromTo(element,
          { y: -distance / 2, rotation: rotation - turn / 2 },
          { y: distance / 2, rotation: rotation + turn / 2, duration,
            ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true },
        ));
      });

      loops.push(gsap.fromTo('.hero__grain', { rotation: 0, scale: 1 }, {
        rotation: 4, scale: 1.025, duration: 13, repeat: -1,
        yoyo: true, ease: 'sine.inOut', paused: true,
      }));

      hero.querySelectorAll('.hero__steam path').forEach((path, index) => {
        const flow = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.3, delay: index * 0.85 });
        flow.fromTo(path, { drawSVG: '0% 8%', autoAlpha: 0 }, {
          drawSVG: '12% 38%', autoAlpha: 0.38, duration: 1.15, ease: 'sine.inOut',
        }).to(path, {
          drawSVG: '72% 100%', autoAlpha: 0, duration: 2.6, ease: 'sine.inOut',
        });
        loops.push(flow);
      });

      const page = hero.closest('main')?.parentElement;
      const bounds = hero.getBoundingClientRect();
      let inView = bounds.bottom > 0 && bounds.top < window.innerHeight;

      const updatePlayback = () => {
        const canPlay = inView && !page?.hasAttribute('inert') && document.visibilityState === 'visible';
        if (canPlay) {
          entrance?.resume();
          loops.forEach((animation) => animation.resume());
        } else {
          entrance?.pause();
          loops.forEach((animation) => animation.pause());
        }
      };

      ScrollTrigger.create({
        id: 'ocheto-hero-playback', trigger: hero, start: 'top bottom', end: 'bottom top',
        onToggle: (self) => { inView = self.isActive; updatePlayback(); },
        onRefresh: (self) => { inView = self.isActive; updatePlayback(); },
      });

      // Start the entrance when the welcome has released the page, not behind it.
      const welcomeObserver = new MutationObserver(updatePlayback);
      if (page) welcomeObserver.observe(page, { attributes: true, attributeFilter: ['inert'] });
      document.addEventListener('visibilitychange', updatePlayback);
      updatePlayback();

      return () => {
        welcomeObserver.disconnect();
        document.removeEventListener('visibilitychange', updatePlayback);
      };
    }, hero);

    media.add('(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const stage = hero.querySelector<HTMLElement>('.hero__art');
      if (!stage) return;
      let bounds = stage.getBoundingClientRect();
      const refreshBounds = () => { bounds = stage.getBoundingClientRect(); };
      const targets = Array.from(stage.querySelectorAll<HTMLElement>('[data-hero-depth]')).map((element) => ({
        depth: Number(element.dataset.heroDepth),
        x: gsap.quickTo(element, 'x', { duration: 0.85, ease: 'power3.out' }),
        y: gsap.quickTo(element, 'y', { duration: 0.85, ease: 'power3.out' }),
      }));

      const move = (event: PointerEvent) => {
        const x = gsap.utils.clamp(-1, 1, (event.clientX - bounds.left) / bounds.width * 2 - 1);
        const y = gsap.utils.clamp(-1, 1, (event.clientY - bounds.top) / bounds.height * 2 - 1);
        targets.forEach((target) => { target.x(x * target.depth); target.y(y * target.depth * 0.65); });
      };
      const reset = () => targets.forEach((target) => { target.x(0); target.y(0); });
      stage.addEventListener('pointerenter', refreshBounds);
      stage.addEventListener('pointermove', move);
      stage.addEventListener('pointerleave', reset);
      window.addEventListener('resize', refreshBounds);

      const buttonCleanups = Array.from(hero.querySelectorAll<HTMLElement>('.hero__cta-wrap')).map((wrapper) => {
        const scale = gsap.quickTo(wrapper, 'scale', { duration: 0.25, ease: 'power2.out' });
        const enter = () => scale(1.035);
        const leave = () => scale(wrapper.contains(document.activeElement) ? 1.035 : 1);
        const blur = () => scale(1);
        const press = () => scale(0.98);
        wrapper.addEventListener('pointerenter', enter);
        wrapper.addEventListener('pointerleave', leave);
        wrapper.addEventListener('focusin', enter);
        wrapper.addEventListener('focusout', blur);
        wrapper.addEventListener('pointerdown', press);
        wrapper.addEventListener('pointerup', enter);
        return () => {
          wrapper.removeEventListener('pointerenter', enter);
          wrapper.removeEventListener('pointerleave', leave);
          wrapper.removeEventListener('focusin', enter);
          wrapper.removeEventListener('focusout', blur);
          wrapper.removeEventListener('pointerdown', press);
          wrapper.removeEventListener('pointerup', enter);
        };
      });

      return () => {
        stage.removeEventListener('pointerenter', refreshBounds);
        stage.removeEventListener('pointermove', move);
        stage.removeEventListener('pointerleave', reset);
        window.removeEventListener('resize', refreshBounds);
        buttonCleanups.forEach((cleanup) => cleanup());
      };
    }, hero);

    return () => media.revert();
  }, { scope });
}
