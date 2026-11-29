import { useCallback, useEffect, useRef, useState } from 'react';
import {
  EDITABLE_TECH_FALLBACK,
  FALLBACK_GITHUB_USER,
  FALLBACK_USER_REPOS,
  GITHUB_USERNAME,
  GitHubPublicEvent,
  GitHubRepoSummary,
  GitHubUserProfile,
  TechStackEntry,
  UNIVERSE_PROJECTS,
} from '../data/projects';

export interface OrgLiveStats {
  orgLogin: string;
  publicRepos: number;
  stars: number;
  primaryLanguage: string | null;
  bio: string | null;
  repos: GitHubRepoSummary[];
}

export interface GitHubDataState {
  user: GitHubUserProfile;
  userRepos: GitHubRepoSummary[];
  orgStats: Record<string, OrgLiveStats>;
  events: GitHubPublicEvent[];
  techStack: TechStackEntry[];
  totalStarsAcrossEcosystem: number;
  totalPublicReposAcrossEcosystem: number;
  loading: boolean;
  rateLimited: boolean;
  error: string | null;
  source: 'live' | 'cached' | 'snapshot';
  lastUpdated: string | null;
  refresh: () => void;
}

const CACHE_KEY = 'shruhood_github_universe_cache_v2';
const CACHE_TTL_MS = 2 * 60 * 1000;
const AUTO_POLL_INTERVAL_MS = 3 * 60 * 1000;
const MIN_FOCUS_REVALIDATE_MS = 60 * 1000;

interface CachedPayload {
  timestamp: number;
  user: GitHubUserProfile;
  userRepos: GitHubRepoSummary[];
  orgStats: Record<string, OrgLiveStats>;
  events: GitHubPublicEvent[];
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#38bdf8',
  JavaScript: '#fbbf24',
  Go: '#22d3ee',
  Python: '#818cf8',
  Rust: '#fb923c',
  HTML: '#f472b6',
  CSS: '#60a5fa',
  Shell: '#2dd4bf',
  Dockerfile: '#38bdf8',
};

function formatEventAction(type: string): string {
  switch (type) {
    case 'PushEvent':
      return 'Pushed commits to';
    case 'CreateEvent':
      return 'Created repository or branch in';
    case 'WatchEvent':
      return 'Starred repository';
    case 'ForkEvent':
      return 'Forked repository';
    case 'PullRequestEvent':
      return 'Updated pull request in';
    case 'IssuesEvent':
      return 'Updated issue in';
    case 'ReleaseEvent':
      return 'Published release in';
    default:
      return 'Activity in';
  }
}

function buildTechStackFromRepos(repos: GitHubRepoSummary[]): TechStackEntry[] {
  const langMap = new Map<string, { count: number; samples: string[] }>();

  for (const repo of repos) {
    if (repo.language) {
      const existing = langMap.get(repo.language) ?? { count: 0, samples: [] };
      existing.count += 1;
      if (existing.samples.length < 3) {
        existing.samples.push(repo.full_name);
      }
      langMap.set(repo.language, existing);
    }
  }

  if (langMap.size === 0) {
    return EDITABLE_TECH_FALLBACK;
  }

  const entries: TechStackEntry[] = Array.from(langMap.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .map(([name, info]) => ({
      name,
      category: 'Language',
      repoCount: info.count,
      sampleRepos: info.samples,
      accentColor: LANGUAGE_COLORS[name] ?? '#38bdf8',
    }));

  const ecosystems: Array<{
    label: string;
    keyword: RegExp;
    category: 'Ecosystem' | 'Platform';
    color: string;
  }> = [
    { label: 'Docker & Self-Hosting', keyword: /\bdocker\b|\bhosting\b/, category: 'Platform', color: '#2dd4bf' },
    { label: 'React & Electron', keyword: /\breact\b|\belectron\b/, category: 'Ecosystem', color: '#60a5fa' },
    { label: 'Android ADB & Telemetry', keyword: /\bandroid\b|\badb\b/, category: 'Ecosystem', color: '#a78bfa' },
    { label: 'Cloud & DevOps', keyword: /\bdevops\b|\bcloudflare\b|\bobservability\b/, category: 'Platform', color: '#22d3ee' },
  ];

  for (const eco of ecosystems) {
    const matched = repos.filter((r) =>
      eco.keyword.test(`${r.description ?? ''} ${(r.topics ?? []).join(' ')}`.toLowerCase())
    );
    if (matched.length > 0 && entries.length < 8) {
      entries.push({
        name: eco.label,
        category: eco.category,
        repoCount: matched.length,
        sampleRepos: matched.slice(0, 3).map((r) => r.full_name),
        accentColor: eco.color,
      });
    }
  }

  return entries;
}

function buildFallbackOrgStats(): Record<string, OrgLiveStats> {
  const result: Record<string, OrgLiveStats> = {};
  for (const project of UNIVERSE_PROJECTS) {
    result[project.orgLogin] = {
      orgLogin: project.orgLogin,
      publicRepos: project.fallbackStats.publicRepos,
      stars: project.fallbackStats.stars,
      primaryLanguage: project.fallbackStats.primaryLanguage,
      bio: project.description,
      repos: [],
    };
  }
  return result;
}

export function useGitHubData(): GitHubDataState {
  const [user, setUser] = useState<GitHubUserProfile>(FALLBACK_GITHUB_USER);
  const [userRepos, setUserRepos] = useState<GitHubRepoSummary[]>(FALLBACK_USER_REPOS);
  const [orgStats, setOrgStats] = useState<Record<string, OrgLiveStats>>(buildFallbackOrgStats);
  const [events, setEvents] = useState<GitHubPublicEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [rateLimited, setRateLimited] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<'live' | 'cached' | 'snapshot'>('snapshot');
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const lastFetchedMsRef = useRef<number>(0);

  const fetchLive = useCallback(async (forceFresh = false) => {
    setError(null);
    setRateLimited(false);

    if (!forceFresh) {
      try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CachedPayload;
          if (Date.now() - parsed.timestamp < CACHE_TTL_MS && parsed.user) {
            setUser(parsed.user);
            setUserRepos(parsed.userRepos);
            setOrgStats(parsed.orgStats);
            setEvents(parsed.events);
            setSource('cached');
            setLastUpdated(new Date(parsed.timestamp).toISOString());
            lastFetchedMsRef.current = parsed.timestamp;
            setLoading(false);
            return;
          }
        }
      } catch {
        // ignore corrupted cache
      }
    }

    setLoading((prev) => prev || forceFresh);

    try {
      const headers: HeadersInit = {
        Accept: 'application/vnd.github+json',
      };

      const [userRes, reposRes, eventsRes] = await Promise.all([
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, { headers }),
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`, { headers }),
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=15`, { headers }),
      ]);

      if (userRes.status === 403 || userRes.status === 429) {
        throw new Error('RATE_LIMIT');
      }
      if (!userRes.ok) {
        throw new Error(`HTTP_${userRes.status}`);
      }

      const userData = await userRes.json();
      const reposData = reposRes.ok ? await reposRes.json() : [];
      const eventsData = eventsRes.ok ? await eventsRes.json() : [];

      const mappedUser: GitHubUserProfile = {
        login: userData.login,
        name: userData.name,
        bio: userData.bio,
        blog: userData.blog,
        location: userData.location,
        company: userData.company,
        public_repos: userData.public_repos ?? 0,
        followers: userData.followers ?? 0,
        following: userData.following ?? 0,
        avatar_url: userData.avatar_url,
        html_url: userData.html_url,
        created_at: userData.created_at,
      };

      const mappedRepos: GitHubRepoSummary[] = Array.isArray(reposData)
        ? reposData.map((r: any) => ({
            id: r.id,
            name: r.name,
            full_name: r.full_name,
            description: r.description,
            html_url: r.html_url,
            homepage: r.homepage || null,
            language: r.language,
            stargazers_count: r.stargazers_count ?? 0,
            forks_count: r.forks_count ?? 0,
            updated_at: r.updated_at,
            topics: Array.isArray(r.topics) ? r.topics : [],
            fork: Boolean(r.fork),
            ownerLogin: r.owner?.login ?? GITHUB_USERNAME,
          }))
        : FALLBACK_USER_REPOS;

      const mappedEvents: GitHubPublicEvent[] = Array.isArray(eventsData)
        ? eventsData.slice(0, 8).map((ev: any) => ({
            id: String(ev.id),
            type: ev.type,
            repoName: ev.repo?.name ?? 'github/repository',
            createdAt: ev.created_at,
            actionLabel: formatEventAction(ev.type),
          }))
        : [];

      const nextOrgStats: Record<string, OrgLiveStats> = buildFallbackOrgStats();

      await Promise.all(
        UNIVERSE_PROJECTS.map(async (proj) => {
          try {
            const [orgRes, orgReposRes] = await Promise.all([
              fetch(`https://api.github.com/users/${proj.orgLogin}`, { headers }),
              fetch(`https://api.github.com/users/${proj.orgLogin}/repos?per_page=30&sort=updated`, { headers }),
            ]);
            if (!orgRes.ok) return;
            const orgJson = await orgRes.json();
            const orgReposJson = orgReposRes.ok ? await orgReposRes.json() : [];
            const parsedOrgRepos: GitHubRepoSummary[] = Array.isArray(orgReposJson)
              ? orgReposJson.map((r: any) => ({
                  id: r.id,
                  name: r.name,
                  full_name: r.full_name,
                  description: r.description,
                  html_url: r.html_url,
                  homepage: r.homepage || null,
                  language: r.language,
                  stargazers_count: r.stargazers_count ?? 0,
                  forks_count: r.forks_count ?? 0,
                  updated_at: r.updated_at,
                  topics: Array.isArray(r.topics) ? r.topics : [],
                  fork: Boolean(r.fork),
                  ownerLogin: proj.orgLogin,
                }))
              : [];

            const stars = parsedOrgRepos.reduce((acc, r) => acc + r.stargazers_count, 0);
            const langCounts = new Map<string, number>();
            parsedOrgRepos.forEach((r) => {
              if (r.language) langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
            });
            const topLang = Array.from(langCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

            nextOrgStats[proj.orgLogin] = {
              orgLogin: proj.orgLogin,
              publicRepos: orgJson.public_repos ?? parsedOrgRepos.length,
              stars,
              primaryLanguage: topLang ?? proj.fallbackStats.primaryLanguage,
              bio: orgJson.bio || proj.description,
              repos: parsedOrgRepos,
            };
          } catch {
            // preserve fallback org stats
          }
        })
      );

      const now = Date.now();
      setUser(mappedUser);
      setUserRepos(mappedRepos);
      setOrgStats(nextOrgStats);
      setEvents(mappedEvents);
      setSource('live');
      setLastUpdated(new Date(now).toISOString());
      lastFetchedMsRef.current = now;
      setLoading(false);

      try {
        const cachePayload: CachedPayload = {
          timestamp: now,
          user: mappedUser,
          userRepos: mappedRepos,
          orgStats: nextOrgStats,
          events: mappedEvents,
        };
        localStorage.setItem(CACHE_KEY, JSON.stringify(cachePayload));
      } catch {
        // ignore quota errors
      }
    } catch (err) {
      // Fall back to auto-updated live-stats.json snapshot generated by GitHub Actions
      try {
        const base = import.meta.env.BASE_URL || '/';
        const snapRes = await fetch(`${base}live-stats.json`);
        if (snapRes.ok) {
          const snap = await snapRes.json();
          if (snap.user) setUser(snap.user);
          if (Array.isArray(snap.userRepos)) setUserRepos(snap.userRepos);
          if (snap.orgStats) setOrgStats(snap.orgStats);
          if (Array.isArray(snap.events)) setEvents(snap.events);
          if (snap.generatedAt) setLastUpdated(snap.generatedAt);
        }
      } catch {
        // keep static defaults
      }

      const msg = err instanceof Error ? err.message : 'Unable to reach GitHub API';
      if (msg === 'RATE_LIMIT') {
        setRateLimited(true);
        setError('GitHub public API rate limit reached. Showing auto-synced snapshot.');
      } else {
        setError('Live GitHub connection unavailable. Showing auto-synced snapshot.');
      }
      setSource('snapshot');
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(() => {
    try {
      localStorage.removeItem(CACHE_KEY);
    } catch {
      // ignore storage errors
    }
    void fetchLive(true);
  }, [fetchLive]);

  useEffect(() => {
    void fetchLive(false);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchLive(true);
      }
    }, AUTO_POLL_INTERVAL_MS);

    const onVisibilityOrFocus = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastFetchedMsRef.current > MIN_FOCUS_REVALIDATE_MS
      ) {
        void fetchLive(true);
      }
    };

    window.addEventListener('focus', onVisibilityOrFocus);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onVisibilityOrFocus);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
    };
  }, [fetchLive]);

  const allKnownRepos: GitHubRepoSummary[] = [
    ...userRepos,
    ...Object.values(orgStats).flatMap((o) => o.repos),
  ];

  const techStack = buildTechStackFromRepos(allKnownRepos);

  const userStars = userRepos.reduce((acc, r) => acc + r.stargazers_count, 0);
  const orgStars = Object.values(orgStats).reduce((acc, o) => acc + o.stars, 0);
  const orgReposTotal = Object.values(orgStats).reduce((acc, o) => acc + o.publicRepos, 0);

  return {
    user,
    userRepos,
    orgStats,
    events,
    techStack,
    totalStarsAcrossEcosystem: userStars + orgStars,
    totalPublicReposAcrossEcosystem: user.public_repos + orgReposTotal,
    loading,
    rateLimited,
    error,
    source,
    lastUpdated,
    refresh,
  };
}
