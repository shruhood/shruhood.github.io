import { motion } from 'framer-motion';
import {
  Activity,
  ExternalLink,
  GitBranch,
  RefreshCw,
  Star,
} from 'lucide-react';
import { useState } from 'react';
import { GITHUB_PROFILE_URL } from '../data/projects';
import { GitHubDataState } from '../hooks/useGitHubData';
import { useReducedMotionPref } from '../utils/webgl';
import { GitHubStats } from './GitHubStats';

interface GitHubActivityProps {
  github: GitHubDataState;
}

function formatDateLabel(isoDate: string): string {
  try {
    return new Date(isoDate).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

export function GitHubActivity({ github }: GitHubActivityProps) {
  const reducedMotion = useReducedMotionPref();
  const [repoFilter, setRepoFilter] = useState<'all' | 'original'>('all');

  const filteredRepos = github.userRepos.filter((r) =>
    repoFilter === 'original' ? !r.fork : true
  );

  return (
    <section id="github" className="relative z-10 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div>
            <p className="font-mono mb-3 text-xs font-medium text-sky-400">
              04. Live Data
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl lg:text-5xl"
            >
              Transmission from GitHub
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs text-zinc-500">
              Auto-sync ·{' '}
              {github.source === 'live'
                ? 'Live API'
                : github.source === 'cached'
                ? 'Cached'
                : 'Snapshot'}
              {github.lastUpdated
                ? ` · ${new Date(github.lastUpdated).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : ''}
            </span>
            <button
              type="button"
              onClick={github.refresh}
              disabled={github.loading}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 whitespace-nowrap shrink-0 transition-colors hover:border-white/30 hover:text-white disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${github.loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>
        </motion.div>

        {github.error && (
          <div className="mb-6 rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            {github.error}
          </div>
        )}

        <GitHubStats
          user={github.user}
          totalEcosystemRepos={github.totalPublicReposAcrossEcosystem}
          totalEcosystemStars={github.totalStarsAcrossEcosystem}
          loading={github.loading}
        />

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114]/90 p-6 lg:col-span-7">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <h3 className="font-display text-lg font-bold text-zinc-100">
                Public Repositories
              </h3>

              <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#09090b] p-1">
                <button
                  type="button"
                  onClick={() => setRepoFilter('all')}
                  className={`min-h-8 rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    repoFilter === 'all'
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  All ({github.userRepos.length})
                </button>
                <button
                  type="button"
                  onClick={() => setRepoFilter('original')}
                  className={`min-h-8 rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    repoFilter === 'original'
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  Original ({github.userRepos.filter((r) => !r.fork).length})
                </button>
              </div>
            </div>

            <div className="divide-y divide-white/[0.08]">
              {filteredRepos.map((repo) => (
                <div key={repo.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-100 transition-colors hover:text-sky-300 focus-visible:outline-none focus-visible:underline"
                      >
                        <span className="truncate">{repo.name}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
                      </a>
                      {repo.description && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                          {repo.description}
                        </p>
                      )}
                      <div className="mt-2.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-500">
                        {repo.language && (
                          <>
                            <span className="text-zinc-300">{repo.language}</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span>{repo.fork ? 'Fork' : 'Source'}</span>
                        <span aria-hidden="true">·</span>
                        <span>Updated {formatDateLabel(repo.updated_at)}</span>
                      </div>
                    </div>

                    {repo.stargazers_count > 0 && (
                      <div className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-amber-300 shrink-0">
                        <Star className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{repo.stargazers_count}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-white/[0.08] bg-[#111114]/90 p-6 lg:col-span-5">
            <div>
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-zinc-100">
                  Recent Public Activity
                </h3>
                <Activity className="h-4 w-4 text-sky-400" aria-hidden="true" />
              </div>

              {github.events.length > 0 ? (
                <div className="divide-y divide-white/[0.08]">
                  {github.events.slice(0, 6).map((ev) => (
                    <div key={ev.id} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-start gap-3">
                        <GitBranch
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-xs text-zinc-300">
                            {ev.actionLabel}{' '}
                            <a
                              href={`https://github.com/${ev.repoName}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono text-sky-300 hover:underline"
                            >
                              {ev.repoName}
                            </a>
                          </p>
                          <p className="mt-1 font-mono text-[11px] text-zinc-500">
                            {formatDateLabel(ev.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-white/[0.08] bg-[#09090b] p-5 text-sm text-zinc-400">
                  <p>
                    Public event stream and contribution calendar are hosted directly on GitHub.
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-white/[0.08] pt-5">
              <p className="mb-4 text-xs leading-relaxed text-zinc-400">
                Inspect full commit history, contribution activity graph, and pinned organizations
                directly on GitHub.
              </p>
              <a
                href={GITHUB_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-zinc-100 px-5 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <span>View Full GitHub Profile</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
