import { Component, ReactNode, useCallback, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { GitHubActivity } from './components/GitHubActivity';
import { HeroSection } from './components/HeroSection';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { ParticleBackground } from './components/ParticleBackground';
import { ProjectUniverse } from './components/ProjectUniverse';
import { TechStack } from './components/TechStack';
import { GITHUB_PROFILE_URL } from './data/projects';
import { useGitHubData } from './hooks/useGitHubData';

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090b] px-6 text-center text-zinc-100">
          <h1 className="font-display text-3xl font-bold tracking-tight">SHRUHOOD</h1>
          <p className="mt-3 max-w-md text-sm text-zinc-400">
            Building Digital Worlds. Engineering the Future.
          </p>
          <a
            href={GITHUB_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 rounded-lg bg-zinc-100 px-5 py-2.5 text-xs font-semibold text-zinc-950"
          >
            Open GitHub Profile
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const github = useGitHubData();

  const handleLoaderComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  return (
    <AppErrorBoundary>
      <div className="space-grid-bg relative min-h-screen w-full overflow-x-hidden bg-[#09090b] text-zinc-100">
        {!introDone && <LoadingScreen onComplete={handleLoaderComplete} />}

        <ParticleBackground />
        <Navbar />

        <main className="relative z-10">
          <HeroSection />
          <AboutSection user={github.user} />
          <ProjectUniverse orgStats={github.orgStats} />
          <TechStack techStack={github.techStack} source={github.source} />
          <GitHubActivity github={github} />
        </main>

        <Footer />
      </div>
    </AppErrorBoundary>
  );
}
