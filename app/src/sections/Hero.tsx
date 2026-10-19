import { useRef } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Star, MapPin, Coffee, Leaf } from 'lucide-react';
import CurvedTitle from '@/components/CurvedTitle';
import HeroSteam from '@/components/hero/HeroSteam';
import useHeroMotion from '@/components/hero/useHeroMotion';
import { useContent } from '@/context/ContentContext';
import { safeHref } from '@/lib/content';
import './Hero.css';

const floatingDrinks = [
  {
    src: '/assets/vaso-cafe.png', alt: 'Café helado', rotation: -4, distance: 10, duration: 5.8, depth: 9,
    position: 'absolute top-[6%] right-[8%] sm:right-[10%] w-[16%] sm:w-[17%] md:w-[15%] lg:w-[14%] z-[3]',
    shadow: 'drop-shadow-[0_10px_22px_rgba(0,0,0,0.5)]',
  },
  {
    src: '/assets/vaso-verde.png', alt: 'Matcha latte', rotation: 3, distance: 12, duration: 7, depth: -8,
    position: 'absolute top-[30%] left-[1%] sm:left-[3%] md:left-[4%] w-[15%] sm:w-[16%] md:w-[14%] lg:w-[13%] z-[4]',
    shadow: 'drop-shadow-[0_10px_22px_rgba(0,0,0,0.5)]',
  },
  {
    src: '/assets/vaso-rojo.png', alt: 'Berry blast', rotation: -2, distance: 9, duration: 6.2, depth: -11,
    position: 'absolute top-[58%] left-[5%] sm:left-[7%] md:left-[8%] w-[13%] sm:w-[14%] md:w-[13%] lg:w-[12%] z-[5]',
    shadow: 'drop-shadow-[0_10px_22px_rgba(0,0,0,0.5)]',
  },
  {
    src: '/assets/cup-with-shadow.png', alt: 'Vaso Ocheto', rotation: 0, distance: 10, duration: 7.4, depth: -5,
    position: 'absolute bottom-[6%] left-[1%] sm:left-[3%] md:left-[5%] w-[26%] sm:w-[27%] md:w-[24%] lg:w-[22%] z-[6]',
    shadow: 'drop-shadow-[0_14px_34px_rgba(0,0,0,0.55)]',
  },
];

export default function Hero() {
  const { hero, locations } = useContent();
  const heroRef = useRef<HTMLElement>(null);
  useHeroMotion(heroRef);

  return (
    <section
      id="home"
      ref={heroRef}
      aria-labelledby="hero-headline"
      className="ocheto-hero relative w-full min-h-screen overflow-hidden bg-ocheto-surface-green"
    >
      <div className="relative z-10 min-h-screen flex items-center pt-24 sm:pt-28 lg:pt-20 pb-20 sm:pb-24 lg:pb-16">
        <div className="container-ocheto w-full">
          <div className="flex flex-col lg:flex-row items-center lg:items-center justify-between gap-10 lg:gap-6">
            <div className="relative z-30 w-full lg:w-[46%] xl:w-[44%] text-center lg:text-left">
              <div className="mb-5 sm:mb-6 flex justify-center lg:justify-start" aria-hidden="true" />

              <div className="relative">
                <div className="hero__float relative cursor-default" data-hero-float data-distance="4" data-turn="0" data-duration="8">
                  <CurvedTitle />
                </div>
              </div>

              <h2 id="hero-headline" className="hero__reveal hero__tagline font-caveat text-ocheto-caramel-500 text-4xl sm:text-5xl md:text-6xl lg:text-5xl xl:text-6xl mt-1 lg:-mt-1 leading-none">
                {hero.tagline}
              </h2>

              <div className="hero__reveal mt-3 lg:mt-4 flex justify-center lg:justify-start">
                <svg className="block h-[2px] w-14" viewBox="0 0 56 4" fill="none" aria-hidden="true">
                  <path data-hero-accent d="M1 2H55" stroke="hsl(var(--ocheto-gold-500))" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>

              <p className="hero__reveal mt-5 lg:mt-6 max-w-md mx-auto lg:mx-0 text-white/85 text-sm sm:text-base md:text-[15px] lg:text-base xl:text-[17px] leading-relaxed font-light">
                {hero.paragraph}
              </p>

              <div className="hero__reveal mt-7 lg:mt-9 flex flex-col sm:flex-row items-center gap-3 sm:gap-4 justify-center lg:justify-start">
                <div className="hero__cta-wrap inline-block">
                  <Link to={safeHref(hero.cta_primary_href)} className="btn-primary group">
                    {hero.cta_primary_label}
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </div>
                <div className="hero__cta-wrap inline-block">
                  <Link to={safeHref(hero.cta_secondary_href, '/tienda')} className="btn-outline-light group">
                    {hero.cta_secondary_label}
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="hero__reveal mt-8 lg:mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-x-4 sm:gap-x-5 gap-y-2.5 text-[11px] sm:text-xs text-white/75 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-ocheto-gold-500 fill-current" aria-hidden="true" />
                  <span className="text-white font-semibold">{hero.badge_rating_value}</span>
                  <span className="text-white/55">· {hero.badge_rating_source}</span>
                </span>
                <span className="hidden sm:inline-block h-3 w-px bg-white/20" aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-ocheto-caramel-500" aria-hidden="true" />
                  <span>{locations.length} {locations.length === 1 ? 'ubicación' : 'ubicaciones'}</span>
                </span>
                <span className="hidden sm:inline-block h-3 w-px bg-white/20" aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5">
                  <Coffee className="w-3.5 h-3.5 text-ocheto-caramel-500" aria-hidden="true" />
                  <span>100% specialty</span>
                </span>
                <span className="hidden sm:inline-block h-3 w-px bg-white/20" aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5">
                  <Leaf className="w-3.5 h-3.5 text-[hsl(var(--ocheto-matcha-500))]" aria-hidden="true" />
                  <span>{hero.badge_origin}</span>
                </span>
              </div>
            </div>

            <div className="hero__art relative w-full lg:w-[54%] xl:w-[56%] h-[340px] sm:h-[460px] md:h-[560px] lg:h-[640px] xl:h-[720px] mt-2 lg:mt-0">
              <div className="hero__grain absolute -top-[15%] -left-[30%] w-[160%] h-[160%] opacity-[0.2] mix-blend-screen pointer-events-none z-[1]" aria-hidden="true">
                <img src="/assets/grain.png" alt="" decoding="async" fetchPriority="low" className="w-full h-full object-contain" />
              </div>

              {floatingDrinks.map((drink) => (
                <div key={drink.src} className={drink.position} data-hero-satellite-entry>
                  <div className="hero__parallax" data-hero-depth={drink.depth}>
                    <div className="hero__float" data-hero-float data-distance={drink.distance}
                      data-rotation={drink.rotation} data-duration={drink.duration}
                      style={{ transform: `rotate(${drink.rotation}deg)` }}>
                      <img src={drink.src} alt={drink.alt} decoding="async" className={`w-full h-auto object-contain ${drink.shadow}`} />
                    </div>
                  </div>
                </div>
              ))}

              <div className="absolute bottom-[2%] right-[-2%] sm:right-[-3%] md:right-[-2%] w-[72%] sm:w-[78%] md:w-[76%] lg:w-[78%] z-[7]" data-hero-signature-entry>
                <div className="hero__parallax" data-hero-depth="5">
                  <div className="hero__float relative" data-hero-float data-distance="10" data-turn="0" data-duration="7">
                    <img src="/assets/drink-complete-v2.png" alt="Bebida signature Ocheto Coffee"
                      decoding="async" fetchPriority="high"
                      className="w-full h-auto object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]" />
                    <div className="absolute top-[-6%] left-[28%] w-[44%] h-[55%] pointer-events-none">
                      <HeroSteam />
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute top-[18%] right-[2%] sm:right-[3%] z-[8] hidden md:block" data-hero-satellite-entry>
                <div className="hero__parallax" data-hero-depth="3">
                  <div className="hero__float hero__badge--light flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-sm shadow-[0_10px_28px_rgba(0,0,0,0.35)] border border-ocheto-green-700/15"
                    data-hero-float data-distance="5" data-turn="1" data-duration="6.4">
                    <Coffee className="w-3 h-3 text-ocheto-green-700" strokeWidth={2.5} aria-hidden="true" />
                    <span className="text-[10px] font-bold tracking-[0.18em] text-ocheto-green-700 uppercase">Specialty</span>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-[28%] right-[3%] z-[8] hidden lg:block" data-hero-satellite-entry>
                <div className="hero__parallax" data-hero-depth="-3">
                  <div className="hero__float hero__badge--green flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-sm shadow-[0_10px_28px_rgba(0,0,0,0.4)] border border-white/15"
                    data-hero-float data-distance="5" data-turn="1" data-duration="7">
                    <Leaf className="w-3 h-3 text-ocheto-gold-500" aria-hidden="true" />
                    <span className="text-[10px] font-bold tracking-[0.18em] text-ocheto-cream-50 uppercase">Yungas</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 z-40 pointer-events-none">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 60C30 52 60 70 90 56C120 42 150 64 180 52C210 40 240 66 270 50C300 36 330 60 360 48C390 36 420 60 450 46C480 32 510 56 540 44C570 32 600 54 630 42C660 30 690 52 720 40C750 28 780 50 810 38C840 26 870 48 900 36C930 24 960 46 990 34C1020 22 1050 44 1080 32C1110 20 1140 42 1170 30C1200 18 1230 40 1260 28C1290 16 1320 38 1350 26C1380 14 1410 36 1440 24V120H0V60Z" fill="#F5F0E8" />
          <path d="M0 75C40 64 80 84 120 70C160 56 200 78 240 64C280 50 320 72 360 58C400 44 440 66 480 52C520 38 560 60 600 46C640 32 680 54 720 40C760 26 800 48 840 34C880 20 920 42 960 28C1000 14 1040 34 1080 20C1120 6 1160 26 1200 12C1240 -2 1280 18 1320 4C1360 -10 1400 10 1440 -2V120H0V75Z" fill="#F5F0E8" opacity="0.88" />
          <path d="M0 92C50 82 100 100 150 88C200 76 250 96 300 84C350 72 400 92 450 80C500 68 550 88 600 76C650 64 700 84 750 72C800 60 850 80 900 68C950 56 1000 76 1050 64C1100 52 1150 72 1200 60C1250 48 1300 68 1350 56C1400 44 1420 62 1440 54V120H0V92Z" fill="#F5F0E8" opacity="0.72" />
        </svg>
        <div className="w-full h-4 sm:h-6 bg-[#F5F0E8]" />
      </div>
    </section>
  );
}
