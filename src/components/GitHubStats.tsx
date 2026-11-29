import { useEffect, useState } from 'react';
import { GitHubUserProfile } from '../data/projects';
import { useReducedMotionPref } from '../utils/webgl';

interface GitHubStatsProps {
  user: GitHubUserProfile;
  totalEcosystemRepos: number;
  totalEcosystemStars: number;
  loading: boolean;
}

function AnimatedCounter({ value }: { value: number }) {
  const reducedMotion = useReducedMotionPref();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reducedMotion) {
      setDisplay(value);
      return;
    }
    let rafId = 0;
    const startVal = 0;
    const duration = 700;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startVal + (value - startVal) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, reducedMotion]);

  return <span className="font-mono tabular-nums">{display}</span>;
}

export function GitHubStats({
  user,
  totalEcosystemRepos,
  totalEcosystemStars,
  loading,
}: GitHubStatsProps) {
  const stats = [
    {
      label: 'Personal Public Repos',
      value: user.public_repos,
      accent: 'text-zinc-100',
    },
    {
      label: 'Ecosystem Repositories',
      value: totalEcosystemRepos,
      accent: 'text-sky-400',
    },
    {
      label: 'Followers',
      value: user.followers,
      accent: 'text-zinc-100',
    },
    {
      label: 'Following',
      value: user.following,
      accent: 'text-zinc-300',
    },
    {
      label: 'Public Stars',
      value: totalEcosystemStars,
      accent: 'text-amber-300',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-white/[0.08] bg-[#111114]/90 p-5 transition-colors hover:border-white/20"
        >
          <p className="text-xs font-medium text-zinc-400">{stat.label}</p>
          <p className={`mt-2 text-3xl font-bold tracking-tight ${stat.accent}`}>
            {loading ? (
              <span className="inline-block h-8 w-12 animate-pulse rounded bg-white/10" />
            ) : (
              <AnimatedCounter value={stat.value} />
            )}
          </p>
        </div>
      ))}
    </div>
  );
}
