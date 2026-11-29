import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { motion } from 'framer-motion';
import { Code2, ExternalLink } from 'lucide-react';
import { Component, ReactNode, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { TechStackEntry } from '../data/projects';
import {
  isSoftwareWebGL,
  isWebGLAvailable,
  useInViewport,
  useIsMobileViewport,
  useReducedMotionPref,
} from '../utils/webgl';

interface TechStackProps {
  techStack: TechStackEntry[];
  source: 'live' | 'cached' | 'snapshot';
}

class TechErrorBoundary extends Component<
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

function OrbitingTechNodes({
  entries,
  activeName,
  onSelect,
  reducedMotion,
}: {
  entries: TechStackEntry[];
  activeName: string | null;
  onSelect: (name: string) => void;
  reducedMotion: boolean;
}) {
  const orbitGroupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      if (orbitGroupRef.current) orbitGroupRef.current.rotation.y += dt * 0.2;
      if (coreRef.current) {
        coreRef.current.rotation.x += dt * 0.16;
        coreRef.current.rotation.y -= dt * 0.22;
      }
    }
  });

  return (
    <group>
      <mesh ref={coreRef}>
        <octahedronGeometry args={[0.7, 0]} />
        <meshStandardMaterial
          color="#a1a1aa"
          emissive="#38bdf8"
          emissiveIntensity={0.28}
          wireframe
        />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.4, 0]} />
        <meshStandardMaterial
          color="#e4e4e7"
          emissive="#38bdf8"
          emissiveIntensity={0.35}
          metalness={0.9}
          roughness={0.16}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.35, 0.01, 10, 90]} />
        <meshStandardMaterial color="#52525b" transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[Math.PI / 2.3, 0.25, 0]}>
        <torusGeometry args={[1.7, 0.008, 10, 80]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.32} />
      </mesh>

      <group ref={orbitGroupRef}>
        {entries.map((entry, index) => {
          const angle = (index / Math.max(entries.length, 1)) * Math.PI * 2;
          const radius = index % 2 === 0 ? 2.35 : 1.7;
          const y = ((index % 3) - 1) * 0.42;
          const pos: [number, number, number] = [
            Math.cos(angle) * radius,
            y,
            Math.sin(angle) * radius,
          ];
          const isActive = activeName === entry.name;

          return (
            <group
              key={entry.name}
              position={pos}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(entry.name);
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <mesh scale={isActive ? 1.35 : 1}>
                {index % 2 === 0 ? (
                  <dodecahedronGeometry args={[0.21, 0]} />
                ) : (
                  <boxGeometry args={[0.28, 0.28, 0.28]} />
                )}
                <meshStandardMaterial
                  color={entry.accentColor}
                  emissive={entry.accentColor}
                  emissiveIntensity={isActive ? 0.95 : 0.42}
                  metalness={0.85}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function TechFallbackVisual({ activeName }: { activeName: string | null }) {
  return (
    <div className="flex h-full flex-col items-center justify-center p-6 text-center">
      <div className="flex h-28 w-28 items-center justify-center rounded-full border border-white/15 bg-zinc-900/70">
        <Code2 className="h-8 w-8 text-sky-400" aria-hidden="true" />
      </div>
      <p className="mt-4 font-mono text-xs text-zinc-400">
        {activeName ? `Selected: ${activeName}` : 'Select any technology'}
      </p>
    </div>
  );
}

export function TechStack({ techStack, source }: TechStackProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const inViewport = useInViewport(viewportRef, '350px');
  const reducedMotion = useReducedMotionPref();
  const isMobile = useIsMobileViewport();
  const webglOk = useMemo(() => isWebGLAvailable(), []);
  const softwareGl = useMemo(() => isSoftwareWebGL(), []);

  const [selectedTech, setSelectedTech] = useState<string | null>(
    techStack[0]?.name ?? null
  );

  const activeEntry =
    techStack.find((t) => t.name === selectedTech) ?? techStack[0] ?? null;

  return (
    <section id="tech-stack" className="relative z-10 py-24 sm:py-32">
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
              03. Stack
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl lg:text-5xl"
            >
              Technology Stack
            </h2>
          </div>
          <p className="max-w-md text-sm text-zinc-400">
            Languages and platforms derived automatically from public repositories across
            @shruhood and connected organizations ({source === 'live' ? 'live API' : source}).
          </p>
        </motion.div>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div
            ref={viewportRef}
            className="relative h-[320px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c0c0f]/95 sm:h-[380px] lg:col-span-5"
          >
            {webglOk && inViewport ? (
              <TechErrorBoundary
                fallback={<TechFallbackVisual activeName={activeEntry?.name ?? null} />}
              >
                <Canvas
                  dpr={softwareGl ? 1 : [1, isMobile ? 1.5 : 2]}
                  camera={{ position: [0, 1.4, 5.2], fov: 44 }}
                  gl={{
                    antialias: !softwareGl,
                    alpha: true,
                    powerPreference: 'high-performance',
                  }}
                >
                  <ambientLight intensity={0.7} />
                  <pointLight position={[4, 5, 4]} intensity={1.5} color="#f8fafc" />
                  <pointLight position={[-4, -3, -3]} intensity={1.2} color="#38bdf8" />
                  <OrbitingTechNodes
                    entries={techStack}
                    activeName={activeEntry?.name ?? null}
                    onSelect={setSelectedTech}
                    reducedMotion={reducedMotion}
                  />
                  <OrbitControls
                    enableZoom={false}
                    enablePan={false}
                    enableDamping={!softwareGl}
                    rotateSpeed={0.5}
                  />
                </Canvas>
              </TechErrorBoundary>
            ) : (
              <TechFallbackVisual activeName={activeEntry?.name ?? null} />
            )}

            {activeEntry && (
              <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#09090b]/85 px-3 py-1.5 font-mono text-[11px] text-zinc-300">
                <span className="truncate">{activeEntry.name}</span>
                <span className="text-zinc-500 shrink-0 pl-2">Drag to rotate</span>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between gap-5 lg:col-span-7">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {techStack.map((item) => {
                const isActive = activeEntry?.name === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setSelectedTech(item.name)}
                    style={{
                      borderColor: isActive ? item.accentColor : 'rgba(255,255,255,0.08)',
                    }}
                    className={`flex items-center justify-between rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                      isActive
                        ? 'bg-[#16161b]'
                        : 'bg-[#111114]/80 hover:bg-[#15151a]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Code2
                        className="h-4 w-4 shrink-0"
                        style={{ color: item.accentColor }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="font-display truncate text-sm font-semibold text-zinc-100">
                          {item.name}
                        </p>
                        <p className="text-xs text-zinc-500">{item.category}</p>
                      </div>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-zinc-400 shrink-0 pl-2">
                      {item.repoCount} {item.repoCount === 1 ? 'repo' : 'repos'}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeEntry && (
              <div className="rounded-2xl border border-white/[0.08] bg-[#111114]/90 p-6">
                <div>
                  <h3 className="font-display text-base font-bold text-zinc-100">
                    {activeEntry.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Verified across {activeEntry.repoCount} public{' '}
                    {activeEntry.repoCount === 1 ? 'repository' : 'repositories'}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  {activeEntry.sampleRepos.map((repoFullName) => (
                    <a
                      key={repoFullName}
                      href={`https://github.com/${repoFullName}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#09090b] px-3 py-1.5 font-mono text-xs text-zinc-200 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                    >
                      <span>{repoFullName}</span>
                      <ExternalLink className="h-3 w-3 text-zinc-500" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
