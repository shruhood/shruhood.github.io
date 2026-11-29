export interface UniverseProject {
  id: 'digital-india-project' | 'kathal-os' | 'bake-web' | 'wendoro';
  name: string;
  orgLogin: string;
  githubUrl: string;
  websiteUrl?: string;
  description: string;
  visualTheme: {
    primary: string;
    secondary: string;
    glow: string;
    ring: string;
    planetType: 'network' | 'os' | 'web' | 'nexus';
  };
  orbitPosition: [number, number, number];
  planetScale: number;
  fallbackStats: {
    publicRepos: number;
    stars: number;
    primaryLanguage: string | null;
  };
}

export interface GitHubUserProfile {
  login: string;
  name: string | null;
  bio: string | null;
  blog: string | null;
  location: string | null;
  company: string | null;
  public_repos: number;
  followers: number;
  following: number;
  avatar_url: string;
  html_url: string;
  created_at: string;
}

export interface GitHubRepoSummary {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  topics: string[];
  fork: boolean;
  ownerLogin: string;
}

export interface GitHubPublicEvent {
  id: string;
  type: string;
  repoName: string;
  createdAt: string;
  actionLabel: string;
}

export interface TechStackEntry {
  name: string;
  category: 'Language' | 'Ecosystem' | 'Platform';
  repoCount: number;
  sampleRepos: string[];
  accentColor: string;
}

export const GITHUB_USERNAME = 'shruhood';
export const GITHUB_PROFILE_URL = 'https://github.com/shruhood';

export const UNIVERSE_PROJECTS: UniverseProject[] = [
  {
    id: 'digital-india-project',
    name: 'DIGITAL INDIA PROJECT',
    orgLogin: 'Digital-India-Project',
    githubUrl: 'https://github.com/digital-india-project',
    websiteUrl: 'https://digitalindiaproject.com',
    description:
      'A digital platform focused on digital services, technology, and online solutions.',
    visualTheme: {
      primary: '#22d3ee',
      secondary: '#2563eb',
      glow: 'rgba(34, 211, 238, 0.35)',
      ring: '#38bdf8',
      planetType: 'network',
    },
    orbitPosition: [-4.1, 0.55, 0.9],
    planetScale: 1.05,
    fallbackStats: {
      publicRepos: 35,
      stars: 0,
      primaryLanguage: 'TypeScript',
    },
  },
  {
    id: 'kathal-os',
    name: 'KATHAL OS',
    orgLogin: 'Kathal-OS',
    githubUrl: 'https://github.com/kathal-os',
    description:
      'An open-source hosting and development infrastructure operating system inspired by the modular nature of the jackfruit.',
    visualTheme: {
      primary: '#2dd4bf',
      secondary: '#0ea5e9',
      glow: 'rgba(45, 212, 191, 0.35)',
      ring: '#5eead4',
      planetType: 'os',
    },
    orbitPosition: [-1.35, -0.5, -1.65],
    planetScale: 1.0,
    fallbackStats: {
      publicRepos: 9,
      stars: 5,
      primaryLanguage: 'TypeScript',
    },
  },
  {
    id: 'bake-web',
    name: 'BAKE WEB',
    orgLogin: 'bake-web',
    githubUrl: 'https://github.com/bake-web',
    websiteUrl: 'https://bakeweb.in',
    description:
      'A web development and digital platform project crafting modern online products and engineering infrastructure.',
    visualTheme: {
      primary: '#38bdf8',
      secondary: '#f59e0b',
      glow: 'rgba(56, 189, 248, 0.35)',
      ring: '#7dd3fc',
      planetType: 'web',
    },
    orbitPosition: [1.55, 0.65, -1.2],
    planetScale: 0.92,
    fallbackStats: {
      publicRepos: 0,
      stars: 0,
      primaryLanguage: null,
    },
  },
  {
    id: 'wendoro',
    name: 'WENDORO',
    orgLogin: 'wendoro',
    githubUrl: 'https://github.com/wendoro',
    websiteUrl: 'https://wendoro.in',
    description:
      'A technology platform building an integrated ecosystem of business management software and intelligent digital solutions.',
    visualTheme: {
      primary: '#a78bfa',
      secondary: '#6366f1',
      glow: 'rgba(167, 139, 250, 0.38)',
      ring: '#c4b5fd',
      planetType: 'nexus',
    },
    orbitPosition: [4.15, -0.35, 1.05],
    planetScale: 1.02,
    fallbackStats: {
      publicRepos: 2,
      stars: 0,
      primaryLanguage: 'TypeScript',
    },
  },
];

// Clean editable fallback configuration used only if repository inspection is unavailable
export const EDITABLE_TECH_FALLBACK: TechStackEntry[] = [
  {
    name: 'TypeScript',
    category: 'Language',
    repoCount: 16,
    sampleRepos: ['Kathal-OS/Kathal', 'wendoro/wendoro-ui', 'Digital-India-Project/dip-marketplace'],
    accentColor: '#38bdf8',
  },
  {
    name: 'Go',
    category: 'Language',
    repoCount: 1,
    sampleRepos: ['shruhood/kathal'],
    accentColor: '#22d3ee',
  },
  {
    name: 'Python',
    category: 'Language',
    repoCount: 1,
    sampleRepos: ['shruhood/MEGASUS'],
    accentColor: '#818cf8',
  },
  {
    name: 'Docker & Infrastructure',
    category: 'Platform',
    repoCount: 2,
    sampleRepos: ['shruhood/kathal', 'Kathal-OS/Kathal'],
    accentColor: '#2dd4bf',
  },
  {
    name: 'React & Electron',
    category: 'Ecosystem',
    repoCount: 2,
    sampleRepos: ['shruhood/desktop-app-starter', 'wendoro/wendoro-ui'],
    accentColor: '#60a5fa',
  },
  {
    name: 'Android ADB & Automation',
    category: 'Ecosystem',
    repoCount: 1,
    sampleRepos: ['shruhood/MEGASUS'],
    accentColor: '#a78bfa',
  },
];

// Verified snapshot retrieved from public GitHub API (used as resilient fallback on rate limit or offline)
export const FALLBACK_GITHUB_USER: GitHubUserProfile = {
  login: 'shruhood',
  name: 'Suraj Singh',
  bio: null,
  blog: '',
  location: 'Silvasa, India',
  company: 'Sundial Technologies',
  public_repos: 5,
  followers: 8,
  following: 19,
  avatar_url: 'https://avatars.githubusercontent.com/u/164677462?v=4',
  html_url: 'https://github.com/shruhood',
  created_at: '2024-03-23T19:26:08Z',
};

export const FALLBACK_USER_REPOS: GitHubRepoSummary[] = [
  {
    id: 1,
    name: 'kathal',
    full_name: 'shruhood/kathal',
    description:
      'KATHAL OS (Jackfruit) is a production-grade, AI-native, open-source Hosting & Development OS for Docker, cloud, VPS, and self-hosted infrastructure.',
    html_url: 'https://github.com/shruhood/kathal',
    homepage: null,
    language: 'Go',
    stargazers_count: 1,
    forks_count: 0,
    updated_at: '2026-10-30T13:39:54Z',
    topics: [],
    fork: false,
    ownerLogin: 'shruhood',
  },
  {
    id: 2,
    name: 'MEGASUS',
    full_name: 'shruhood/MEGASUS',
    description:
      'MEGASUS PRO is an enterprise-grade, open-source Android operations platform built on ADB for fleet management, automation, and telemetry.',
    html_url: 'https://github.com/shruhood/MEGASUS',
    homepage: 'https://megasus.bakeweb.in',
    language: 'Python',
    stargazers_count: 1,
    forks_count: 0,
    updated_at: '2026-07-08T01:54:32Z',
    topics: ['android-connection-manager', 'automation', 'device-info-android'],
    fork: false,
    ownerLogin: 'shruhood',
  },
  {
    id: 3,
    name: 'Kathal-Fari',
    full_name: 'shruhood/Kathal-Fari',
    description:
      'KATHAL OS is a production-grade, AI-powered, open-source Infrastructure Operating System built by BakeWeb & SunDial Technology.',
    html_url: 'https://github.com/shruhood/Kathal-Fari',
    homepage: null,
    language: null,
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-11-20T13:55:49Z',
    topics: [],
    fork: true,
    ownerLogin: 'shruhood',
  },
  {
    id: 4,
    name: 'desktop-app-starter',
    full_name: 'shruhood/desktop-app-starter',
    description:
      'Free Electron + React + TypeScript starter for building desktop apps.',
    html_url: 'https://github.com/shruhood/desktop-app-starter',
    homepage: null,
    language: null,
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-11-21T19:57:24Z',
    topics: [],
    fork: true,
    ownerLogin: 'shruhood',
  },
  {
    id: 5,
    name: 'SurveillanceSystem',
    full_name: 'shruhood/SurveillanceSystem',
    description:
      'AI-powered surveillance system built with Python that performs real-time face detection and recognition using dlib and face_recognition.',
    html_url: 'https://github.com/shruhood/SurveillanceSystem',
    homepage: null,
    language: null,
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-07-01T11:46:34Z',
    topics: [],
    fork: true,
    ownerLogin: 'shruhood',
  },
];
