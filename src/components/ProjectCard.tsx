import { ArrowUpRight, ExternalLink, FolderGit2, Star } from 'lucide-react';
import { MouseEvent, useState } from 'react';
import { UniverseProject } from '../data/projects';
import { OrgLiveStats } from '../hooks/useGitHubData';
import { useReducedMotionPref } from '../utils/webgl';

interface ProjectCardProps {
  project: UniverseProject;
  liveStats?: OrgLiveStats;
  isHighlighted: boolean;
  onHover: (id: UniverseProject['id'] | null) => void;
}

export function ProjectCard({
  project,
  liveStats,
  isHighlighted,
  onHover,
}: ProjectCardProps) {
  const reducedMotion = useReducedMotionPref();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const repoCount = liveStats?.publicRepos ?? project.fallbackStats.publicRepos;
  const starCount = liveStats?.stars ?? project.fallbackStats.stars;
  const language = liveStats?.primaryLanguage ?? project.fallbackStats.primaryLanguage;

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -py * 6,
      ry: px * 6,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
    onHover(null);
  };

  return (
    <article
      onMouseMove={handleMouseMove}
      onMouseEnter={() => onHover(project.id)}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        borderColor: isHighlighted ? project.visualTheme.primary : 'rgba(255,255,255,0.08)',
      }}
      className="group relative flex flex-col justify-between rounded-2xl border bg-[#111114]/90 p-6 transition-all duration-150 ease-out hover:bg-[#151519]"
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#09090b]">
              <svg viewBox="0 0 40 40" className="h-8 w-8" fill="none">
                <ellipse
                  cx="20"
                  cy="20"
                  rx="16"
                  ry="6"
                  transform="rotate(-22 20 20)"
                  stroke={project.visualTheme.ring}
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                />
                <circle
                  cx="20"
                  cy="20"
                  r="8"
                  fill="#09090b"
                  stroke={project.visualTheme.primary}
                  strokeWidth="1.5"
                />
                <circle
                  cx="20"
                  cy="20"
                  r="3.5"
                  fill={project.visualTheme.secondary}
                  fillOpacity="0.6"
                />
              </svg>
            </div>
            <div>
              <h3 className="font-display text-lg font-bold tracking-tight text-zinc-100 transition-colors group-hover:text-white">
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-visible:outline-none focus-visible:underline"
                >
                  {project.name}
                </a>
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs text-zinc-400">
                {language && (
                  <>
                    <span>{language}</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <FolderGit2 className="h-3 w-3 text-zinc-500" aria-hidden="true" />
                  {repoCount} repos
                </span>
                {starCount > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Star className="h-3 w-3 text-amber-300" aria-hidden="true" />
                      {starCount}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-zinc-400">
          {project.description}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-100 whitespace-nowrap shrink-0 transition-colors hover:border-white/30 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <span>Explore Project</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        {project.websiteUrl && (
          <a
            href={project.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-1.5 font-mono text-xs text-zinc-400 whitespace-nowrap shrink-0 transition-colors hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-md px-2"
          >
            <span>{project.websiteUrl.replace('https://', '')}</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}
