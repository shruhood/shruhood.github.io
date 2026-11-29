import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, OrbitControls, Sparkles } from '@react-three/drei';
import { Component, ReactNode, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createPlanetSurfaceTexture } from '../utils/proceduralTextures';
import { isSoftwareWebGL, isWebGLAvailable, useIsMobileViewport, useReducedMotionPref } from '../utils/webgl';

class CanvasErrorBoundary extends Component<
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

function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    return () => {
      scene.environment = null;
      envTex.dispose();
      pmremGenerator.dispose();
    };
  }, [gl, scene]);

  return null;
}

function FresnelHalo({ radius, color }: { radius: number; color: string }) {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(color) },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 3.2);
          gl_FragColor = vec4(uColor, fresnel * 0.45);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
    });
  }, [color]);

  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  return (
    <mesh scale={1.12} material={material}>
      <sphereGeometry args={[radius, 40, 40]} />
    </mesh>
  );
}

interface CyberCoreProps {
  reducedMotion: boolean;
  isMobile: boolean;
}

function CyberCoreWorld({ reducedMotion, isMobile }: CyberCoreProps) {
  const { gl, pointer, camera } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const cageRef = useRef<THREE.Mesh>(null);
  const satellitesRef = useRef<THREE.Group>(null);

  const surfaceTexture = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    return createPlanetSurfaceTexture('#38bdf8', '#a1a1aa', 'core', maxAniso);
  }, [gl]);

  useEffect(() => {
    return () => surfaceTexture.dispose();
  }, [surfaceTexture]);

  const satelliteSpecs = useMemo(() => {
    const count = isMobile ? 4 : 6;
    return Array.from({ length: count }, (_, idx) => {
      const angle = (idx / count) * Math.PI * 2;
      const radius = 2.55 + (idx % 2) * 0.42;
      return {
        id: idx,
        position: [
          Math.cos(angle) * radius,
          ((idx % 3) - 1) * 0.72,
          Math.sin(angle) * radius,
        ] as [number, number, number],
        kind: idx % 3,
        color: idx % 2 === 0 ? '#38bdf8' : '#e4e4e7',
      };
    });
  }, [isMobile]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion && rootRef.current) {
      rootRef.current.rotation.y += dt * 0.15;

      if (cageRef.current) {
        cageRef.current.rotation.y -= dt * 0.22;
        cageRef.current.rotation.x += dt * 0.07;
      }
      if (ring1Ref.current) {
        ring1Ref.current.rotation.z += dt * 0.24;
      }
      if (ring2Ref.current) {
        ring2Ref.current.rotation.x -= dt * 0.2;
        ring2Ref.current.rotation.z += dt * 0.11;
      }
      if (ring3Ref.current) {
        ring3Ref.current.rotation.y += dt * 0.3;
      }
      if (satellitesRef.current) {
        satellitesRef.current.rotation.y -= dt * 0.19;
      }

      const targetX = pointer.x * 0.6;
      const targetY = pointer.y * 0.38;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 3.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY + 0.15, 3.2, dt);
      camera.lookAt(0, 0, 0);
    } else if (rootRef.current) {
      void state;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* 1. Brushed Obsidian & Ice-Blue Procedural Sphere */}
      <mesh>
        <sphereGeometry args={[1.36, 48, 48]} />
        <meshStandardMaterial
          map={surfaceTexture}
          emissiveMap={surfaceTexture}
          emissive={new THREE.Color('#0c4a6e')}
          emissiveIntensity={0.68}
          roughness={0.32}
          metalness={0.78}
        />
      </mesh>

      {/* 2. Titanium Geodesic Cage */}
      <mesh ref={cageRef}>
        <icosahedronGeometry args={[1.64, 1]} />
        <meshStandardMaterial
          color="#a1a1aa"
          emissive="#38bdf8"
          emissiveIntensity={0.22}
          wireframe
          roughness={0.18}
          metalness={0.95}
        />
      </mesh>

      {/* 3. Atmospheric Rim Shell */}
      <FresnelHalo radius={1.38} color="#38bdf8" />

      {/* 4. Precision Machined Orbital Rings */}
      <mesh ref={ring1Ref} rotation={[Math.PI * 0.38, 0.25, 0]}>
        <torusGeometry args={[2.15, 0.018, 16, 120]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={0.5}
          metalness={0.9}
          roughness={0.16}
        />
      </mesh>

      <mesh ref={ring2Ref} rotation={[-Math.PI * 0.28, -0.42, 0.35]}>
        <torusGeometry args={[2.48, 0.015, 16, 120]} />
        <meshStandardMaterial
          color="#d4d4d8"
          metalness={0.95}
          roughness={0.14}
        />
      </mesh>

      <mesh ref={ring3Ref} rotation={[Math.PI * 0.12, 0.65, -0.3]}>
        <torusGeometry args={[2.86, 0.01, 12, 120]} />
        <meshStandardMaterial
          color="#52525b"
          metalness={0.92}
          roughness={0.22}
        />
      </mesh>

      {/* 5. Orbiting Hardware / Systems Nodes */}
      <group ref={satellitesRef}>
        {satelliteSpecs.map((sat) => (
          <Float
            key={sat.id}
            speed={reducedMotion ? 0 : 1.6}
            rotationIntensity={reducedMotion ? 0 : 0.6}
            floatIntensity={reducedMotion ? 0 : 0.38}
          >
            <group position={sat.position}>
              {sat.kind === 0 && (
                <mesh>
                  <octahedronGeometry args={[0.15, 0]} />
                  <meshStandardMaterial
                    color={sat.color}
                    emissive={sat.color}
                    emissiveIntensity={0.35}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              )}
              {sat.kind === 1 && (
                <mesh>
                  <boxGeometry args={[0.22, 0.22, 0.22]} />
                  <meshStandardMaterial
                    color="#18181b"
                    emissive={sat.color}
                    emissiveIntensity={0.35}
                    metalness={0.92}
                    roughness={0.18}
                  />
                </mesh>
              )}
              {sat.kind === 2 && (
                <mesh>
                  <icosahedronGeometry args={[0.14, 0]} />
                  <meshStandardMaterial
                    color={sat.color}
                    emissive={sat.color}
                    emissiveIntensity={0.4}
                    wireframe
                  />
                </mesh>
              )}
            </group>
          </Float>
        ))}
      </group>

      {!reducedMotion && (
        <Sparkles
          count={isMobile ? 22 : 42}
          scale={7.2}
          size={1.4}
          speed={0.25}
          opacity={0.4}
          color="#bae6fd"
        />
      )}
    </group>
  );
}

function HeroFallbackVisual() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="relative flex h-72 w-72 items-center justify-center rounded-full border border-white/10 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.12),transparent_70%)]">
        <div className="h-48 w-48 rounded-full border border-white/15 bg-zinc-900/80" />
        <div className="absolute inset-4 rounded-full border border-dashed border-white/15 animate-orbit-slow" />
      </div>
    </div>
  );
}

export function HeroScene() {
  const reducedMotion = useReducedMotionPref();
  const isMobile = useIsMobileViewport();
  const webglOk = useMemo(() => isWebGLAvailable(), []);
  const softwareGl = useMemo(() => isSoftwareWebGL(), []);

  if (!webglOk) {
    return <HeroFallbackVisual />;
  }

  return (
    <CanvasErrorBoundary fallback={<HeroFallbackVisual />}>
      <div className="h-full w-full">
        <Canvas
          dpr={softwareGl ? 1 : [1, isMobile ? 1.5 : 2]}
          camera={{ position: [0, 0.15, isMobile ? 8.2 : 6.1], fov: 44 }}
          gl={{
            antialias: !softwareGl,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
        >
          <StudioEnvironment />
          <hemisphereLight args={['#e0f2fe', '#09090b', 0.6]} />
          <directionalLight position={[5, 5, 5]} intensity={1.9} color="#f8fafc" />
          <pointLight position={[-5, -3, -4]} intensity={1.3} color="#38bdf8" distance={18} />
          <pointLight position={[4, -2, 3]} intensity={1.0} color="#818cf8" distance={15} />

          <CyberCoreWorld reducedMotion={reducedMotion} isMobile={isMobile} />

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            enableDamping={!softwareGl}
            dampingFactor={0.06}
            rotateSpeed={0.55}
            autoRotate={!reducedMotion && !softwareGl}
            autoRotateSpeed={0.32}
          />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
