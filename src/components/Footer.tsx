import { ArrowUp, ExternalLink } from 'lucide-react';
import { GITHUB_PROFILE_URL, UNIVERSE_PROJECTS } from '../data/projects';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-[#09090b] py-14">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <svg
              viewBox="0 0 52 52"
              className="h-10 w-10 shrink-0"
              fill="none"
              aria-hidden="true"
            >
              <ellipse
                cx="26"
                cy="26"
                rx="22"
                ry="8.5"
                transform="rotate(-22 26 26)"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1.2"
              />
              <circle
                cx="26"
                cy="26"
                r="11.5"
                fill="#111114"
                stroke="#38bdf8"
                strokeWidth="1.4"
              />
              <path
                d="M29.8 21.4c-.8-.6-2-.9-3.6-.9-2.1 0-3.4.8-3.4 2 0 1.4 1.6 1.9 3.8 2.4 2.7.5 4.5 1.3 4.5 3.7 0 2.4-2 3.8-5.1 3.8-2 0-3.8-.5-5-1.4l1.1-1.7c1.1.8 2.4 1.2 3.9 1.2 1.9 0 3-.6 3-1.8 0-1.2-1.2-1.6-3.5-2.1-2.7-.5-4.7-1.3-4.7-3.8 0-2.4 2-3.9 5.3-3.9 1.9 0 3.5.5 4.6 1.2l-1 1.3z"
                fill="#f4f4f5"
              />
            </svg>

            <div>
              <p className="font-display text-sm font-bold tracking-tight text-zinc-100">
                SHRUHOOD
              </p>
              <p className="mt-1 text-sm text-zinc-400">
                Designed in the digital universe. Built by Shruhood.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-zinc-400">
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-zinc-100 transition-colors hover:text-sky-300"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            {UNIVERSE_PROJECTS.map((proj) => (
              <a
                key={proj.id}
                href={proj.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-zinc-100"
              >
                {proj.name}
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex min-h-10 items-center gap-2 self-start rounded-lg border border-white/15 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 whitespace-nowrap shrink-0 transition-colors hover:border-white/30 hover:text-white md:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <span>Top</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
