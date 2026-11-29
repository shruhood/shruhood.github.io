import { motion } from 'framer-motion';
import { Cpu, Globe, Layers, Rocket, Sparkles, Terminal } from 'lucide-react';
import { useState } from 'react';
import { GitHubUserProfile } from '../data/projects';
import { useReducedMotionPref } from '../utils/webgl';

interface AboutSectionProps {
  user: GitHubUserProfile;
}

const IDENTITY_PILLARS = [
  {
    title: 'Innovation',
    detail: 'Exploring new ways digital products solve real-world problems.',
    icon: Sparkles,
    accent: 'text-sky-400',
  },
  {
    title: 'Technology',
    detail: 'Working across modern software architectures and open tooling.',
    icon: Cpu,
    accent: 'text-zinc-200',
  },
  {
    title: 'Digital Entrepreneurship',
    detail: 'Founding and steering multiple connected technology initiatives.',
    icon: Rocket,
    accent: 'text-indigo-400',
  },
  {
    title: 'Web Development',
    detail: 'Crafting fast, interactive interfaces and online ecosystems.',
    icon: Globe,
    accent: 'text-sky-400',
  },
  {
    title: 'AI Exploration',
    detail: 'Integrating intelligent workflows into developer and business tools.',
    icon: Terminal,
    accent: 'text-emerald-400',
  },
  {
    title: 'Scalable Digital Projects',
    detail: 'Structuring modular systems designed to grow across platforms.',
    icon: Layers,
    accent: 'text-zinc-200',
  },
];

export function AboutSection({ user }: AboutSectionProps) {
  const reducedMotion = useReducedMotionPref();
  const [portraitStyle, setPortraitStyle] = useState<'cyber' | 'mono'>('cyber');
  const [imgError, setImgError] = useState(false);

  const base = import.meta.env.BASE_URL || '/';
  const portraitSrc =
    portraitStyle === 'cyber'
      ? `${base}assets/aistudio/1671333606439_3c8efc61.jpg`
      : `${base}assets/aistudio/1671335210155_5890daec.jpg`;

  return (
    <section id="about" className="relative z-10 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mb-12 max-w-3xl"
        >
          <p className="font-mono mb-3 text-xs font-medium text-sky-400">
            01. Identity
          </p>
          <h2
            style={{ textWrap: 'balance' }}
            className="font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl lg:text-5xl"
          >
            The Mind Behind the System
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Portrait Card */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114]/90 p-5 lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#09090b] aspect-square">
              {!imgError ? (
                <img
                  src={portraitSrc}
                  alt="Shruhood — Suraj Singh"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-zinc-900 p-6 text-center">
                  <span className="font-display text-3xl font-bold tracking-tight text-zinc-100">
                    SHRUHOOD
                  </span>
                  <span className="mt-2 text-sm text-zinc-400">
                    {user.name ?? 'Suraj Singh'}
                  </span>
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
              />

              <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-bold tracking-tight text-white">
                    {user.name?.trim() || 'Suraj Singh'}
                  </p>
                  <p className="text-xs text-zinc-300">
                    {[user.company, user.location].filter(Boolean).join(' · ') || 'Founder · Developer'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 pt-1">
              <span className="font-mono text-xs text-zinc-500">Portrait</span>
              <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#09090b] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setImgError(false);
                    setPortraitStyle('cyber');
                  }}
                  className={`min-h-8 rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    portraitStyle === 'cyber'
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  Color
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setImgError(false);
                    setPortraitStyle('mono');
                  }}
                  className={`min-h-8 rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    portraitStyle === 'mono'
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  Monochrome
                </button>
              </div>
            </div>
          </motion.div>

          {/* Manifesto & Focus Grid */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between gap-6 lg:col-span-7"
          >
            <div className="rounded-2xl border border-white/[0.08] bg-[#111114]/90 p-7 sm:p-9">
              <p className="text-xl font-medium leading-relaxed text-zinc-100 sm:text-2xl">
                “I build digital platforms, explore emerging technologies, and create solutions that
                connect people with the digital world.”
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2.5 font-mono text-xs text-zinc-400">
                <span>@{user.login}</span>
                <span aria-hidden="true">·</span>
                <span>{user.company ?? 'Sundial Technologies'}</span>
                <span aria-hidden="true">·</span>
                <span>4 Digital Worlds</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {IDENTITY_PILLARS.map((pillar, index) => {
                const Icon = pillar.icon;
                return (
                  <motion.div
                    key={pillar.title}
                    initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.4,
                      delay: reducedMotion ? 0 : index * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group rounded-xl border border-white/[0.08] bg-[#111114]/70 p-5 transition-colors duration-150 hover:border-white/20 hover:bg-[#16161b]"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 shrink-0 ${pillar.accent}`} aria-hidden="true" />
                      <h3 className="font-display text-sm font-semibold tracking-tight text-zinc-100">
                        {pillar.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                      {pillar.detail}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
