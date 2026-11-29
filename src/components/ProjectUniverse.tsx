import { Canvas, useThree } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import { motion } from 'framer-motion';
import { Component, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { UNIVERSE_PROJECTS, UniverseProject } from '../data/projects';
import { OrgLiveStats } from '../hooks/useGitHubData';
import {
  isSoftwareWebGL,
  isWebGLAvailable,
  useInViewport,
  useIsMobileViewport,
  useReducedMotionPref,
} from '../utils/webgl';
import { ProjectCard } from './ProjectCard';
import { ProjectPlanet } from './ProjectPlanet';

interface ProjectUniverseProps {
  orgStats: Record<string, OrgLiveStats>;
}

class UniverseErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function UniverseEnv() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const tex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = tex;
    return () => {
      scene.environment = null;
      tex.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function ConstellationLinks() {
  const pairs = useMemo(() => {
    const pts = UNIVERSE_PROJECTS.map((p) => p.orbitPosition);
    return [
      { start: pts[0], end: pts[1], color: '#38bdf8' },
      { start: pts[1], end: pts[2], color: '#a1a1aa' },
      { start: pts[2], end: pts[3], color: '#818cf8' },
      { start: pts[0], end: pts[3], color: '#52525b' },
    ];
  }, []);

  return (
    <group>
      {pairs.map((pair, idx) => (
        <Line
          key={idx}
          points={[pair.start, pair.end]}
          color={pair.color}
          lineWidth={1.2}
          transparent
          opacity={0.35}
          dashed
          dashSize={0.28}
          gapSize={0.18}
        />
      ))}
    </group>
  );
}

function ConstellationFallback({
  activeId,
  onSelect,
}: {
  activeId: UniverseProject['id'] | null;
  onSelect: (id: UniverseProject['id']) => void;
}) {
  return (
    <div className="flex h-full w-full items-center justify-center px-6">
      <svg viewBox="0 0 800 220" className="h-full w-full max-w-4xl" fill="none">
        <path
          d="M120 110 C 240 45, 290 165, 340 120 C 410 70, 470 55, 510 90 C 570 135, 630 140, 690 110"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.25"
          strokeDasharray="6 6"
        />
        {UNIVERSE_PROJECTS.map((proj, idx) => {
          const cx = 120 + idx * 190;
          const cy = idx % 2 === 0 ? 105 : 120;
          const selected = activeId === proj.id;
          return (
            <g
              key={proj.id}
              onClick={() => onSelect(proj.id)}
              className="cursor-pointer"
            >
              <circle
                cx={cx}
                cy={cy}
                r={selected ? 26 : 20}
                fill="#111114"
                stroke={proj.visualTheme.primary}
                strokeWidth={selected ? 2.2 : 1.4}
              />
              <text
                x={cx}
                y={cy + 44}
                textAnchor="middle"
                fill="#e4e4e7"
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                {proj.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function ProjectUniverse({ orgStats }: ProjectUniverseProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const inViewport = useInViewport(viewportRef, '350px');
  const reducedMotion = useReducedMotionPref();
  const isMobile = useIsMobileViewport();
  const webglOk = useMemo(() => isWebGLAvailable(), []);
  const softwareGl = useMemo(() => isSoftwareWebGL(), []);

  const [selectedId, setSelectedId] = useState<UniverseProject['id'] | null>(null);
  const [hoveredId, setHoveredId] = useState<UniverseProject['id'] | null>(null);

  const activeId = hoveredId ?? selectedId;

  const handlePlanetSelect = (id: UniverseProject['id']) => {
    setSelectedId(id);
    const project = UNIVERSE_PROJECTS.find((p) => p.id === id);
    if (project) {
      window.open(project.githubUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <section id="projects" className="relative z-10 py-24 sm:py-32">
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
              02. Ecosystem
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl lg:text-5xl"
            >
              My Digital Universe
            </h2>
          </div>
          <p className="max-w-md text-sm text-zinc-400">
            Four interconnected technology platforms spanning digital services, modular
            infrastructure operating systems, web engineering, and enterprise software.
          </p>
        </motion.div>

        <div
          ref={viewportRef}
          className="relative mb-10 h-[330px] w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c0c0f]/95 sm:h-[380px]"
        >
          {webglOk && inViewport ? (
            <UniverseErrorBoundary
              fallback={
                <ConstellationFallback activeId={activeId} onSelect={handlePlanetSelect} />
              }
            >
              <Canvas
                dpr={softwareGl ? 1 : [1, isMobile ? 1.5 : 2]}
                camera={{ position: [0, 1.35, isMobile ? 11.2 : 8.6], fov: 42 }}
                gl={{
                  antialias: !softwareGl,
                  alpha: true,
                  powerPreference: 'high-performance',
                  toneMapping: THREE.ACESFilmicToneMapping,
                  toneMappingExposure: 1.15,
                }}
              >
                <UniverseEnv />
                <hemisphereLight args={['#e0f2fe', '#09090b', 0.65]} />
                <directionalLight position={[6, 8, 6]} intensity={1.8} color="#f8fafc" />
                <pointLight position={[-6, -3, 4]} intensity={1.3} color="#38bdf8" distance={22} />

                <ConstellationLinks />

                {UNIVERSE_PROJECTS.map((project) => (
                  <ProjectPlanet
                    key={project.id}
                    project={project}
                    isSelected={selectedId === project.id}
                    isHovered={hoveredId === project.id}
                    reducedMotion={reducedMotion}
                    onSelect={handlePlanetSelect}
                    onHover={setHoveredId}
                  />
                ))}

                <OrbitControls
                  enableZoom={false}
                  enablePan={false}
                  enableDamping={!softwareGl}
                  maxPolarAngle={Math.PI * 0.62}
                  minPolarAngle={Math.PI * 0.34}
                  rotateSpeed={0.5}
                />
              </Canvas>
            </UniverseErrorBoundary>
          ) : (
            <ConstellationFallback activeId={activeId} onSelect={handlePlanetSelect} />
          )}

          {/* Interactive DOM Planet Selector Bar (replaces unstable R3F Html portals) */}
          <div className="pointer-events-auto absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#09090b]/90 px-3 py-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {UNIVERSE_PROJECTS.map((proj) => {
                const active = activeId === proj.id;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onMouseEnter={() => setHoveredId(proj.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => handlePlanetSelect(proj.id)}
                    style={{
                      borderColor: active ? proj.visualTheme.primary : 'rgba(255,255,255,0.08)',
                    }}
                    className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap transition-colors ${
                      active ? 'bg-zinc-800 text-white' : 'bg-zinc-900/70 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {proj.name}
                  </button>
                );
              })}
            </div>
            <span className="hidden font-mono text-[11px] text-zinc-500 md:inline">
              Drag to orbit · Click planet to open
            </span>
          </div>
        </div>

        <div className="relative">
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 420"
            className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
            preserveAspectRatio="none"
          >
            <line
              x1="300"
              y1="110"
              x2="900"
              y2="110"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
              strokeDasharray="5 5"
            />
            <line
              x1="300"
              y1="310"
              x2="900"
              y2="310"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
              strokeDasharray="5 5"
            />
            <line
              x1="300"
              y1="110"
              x2="300"
              y2="310"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
              strokeDasharray="5 5"
            />
            <line
              x1="900"
              y1="110"
              x2="900"
              y2="310"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
              strokeDasharray="5 5"
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {UNIVERSE_PROJECTS.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                liveStats={orgStats[project.orgLogin]}
                isHighlighted={activeId === project.id}
                onHover={setHoveredId}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
