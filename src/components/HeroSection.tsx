import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, ExternalLink } from 'lucide-react';
import { GITHUB_PROFILE_URL } from '../data/projects';
import { useReducedMotionPref } from '../utils/webgl';
import { HeroScene } from './HeroScene';

export function HeroSection() {
  const reducedMotion = useReducedMotionPref();

  const handleExploreClick = () => {
    const el = document.getElementById('projects');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen w-full items-center overflow-hidden pt-20 pb-16"
    >
      {/* Subtle overhead ambient spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_68%_45%,rgba(56,189,248,0.08),rgba(255,255,255,0.02)_40%,transparent_72%)]"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12">
        {/* Left Column: High-Contrast Modern Developer Typography */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-start lg:col-span-6"
        >
          <p className="font-mono mb-4 text-xs text-zinc-400">
            Technology entrepreneur · Digital innovator · Developer · Founder
          </p>

          <h1
            style={{ textWrap: 'balance' }}
            className="font-display text-5xl font-bold tracking-tight text-zinc-50 sm:text-6xl lg:text-7xl"
          >
            SHRUHOOD
          </h1>

          <p
            style={{ textWrap: 'balance' }}
            className="mt-5 max-w-xl text-xl font-medium leading-relaxed text-zinc-300 sm:text-2xl"
          >
            Building Digital Worlds. Engineering the Future.
          </p>

          <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base">
            Architecting interconnected platforms, modular infrastructure systems, and digital
            products across open-source ecosystems.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={handleExploreClick}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-zinc-100 px-5 py-3 text-xs font-semibold tracking-wide text-zinc-950 whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <span>Explore My Universe</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-zinc-900/70 px-5 py-3 text-xs font-semibold tracking-wide text-zinc-200 whitespace-nowrap shrink-0 transition-all duration-150 hover:border-white/30 hover:bg-zinc-900 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <span>View GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </motion.div>

        {/* Right Column: Interactive 3D Artifact Viewport */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="relative h-[380px] w-full sm:h-[460px] lg:col-span-6 lg:h-[560px]"
        >
          <HeroScene />
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-center font-mono text-[11px] text-zinc-500">
            Drag to orbit · Move pointer to shift perspective
          </div>
        </motion.div>
      </div>

      {/* Minimal Scroll Indicator */}
      <motion.a
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        }}
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.55, duration: 0.45 }}
        aria-label="Scroll to About section"
        className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1.5 font-mono text-[11px] tracking-widest text-zinc-500 transition-colors hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-md px-2 py-1"
      >
        <span>SCROLL</span>
        <motion.span
          animate={reducedMotion ? undefined : { y: [0, 4, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ArrowDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
        </motion.span>
      </motion.a>
    </section>
  );
}
