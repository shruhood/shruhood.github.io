import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { UniverseProject } from '../data/projects';
import { createPlanetSurfaceTexture } from '../utils/proceduralTextures';

interface ProjectPlanetProps {
  project: UniverseProject;
  isSelected: boolean;
  isHovered: boolean;
  reducedMotion: boolean;
  onSelect: (id: UniverseProject['id']) => void;
  onHover: (id: UniverseProject['id'] | null) => void;
}

export function ProjectPlanet({
  project,
  isSelected,
  isHovered,
  reducedMotion,
  onSelect,
  onHover,
}: ProjectPlanetProps) {
  const { gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const planetRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const satellitesRef = useRef<THREE.Group>(null);

  const texture = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    return createPlanetSurfaceTexture(
      project.visualTheme.primary,
      project.visualTheme.secondary,
      project.visualTheme.planetType,
      maxAniso
    );
  }, [gl, project.visualTheme]);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const active = isSelected || isHovered;
    const targetScale = project.planetScale * (active ? 1.16 : 1);

    if (groupRef.current) {
      const s = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 5, dt);
      groupRef.current.scale.setScalar(s);
      if (!reducedMotion) {
        groupRef.current.position.y =
          project.orbitPosition[1] +
          Math.sin(state.clock.elapsedTime * 0.85 + project.orbitPosition[0]) * 0.12;
      }
    }

    if (planetRef.current && !reducedMotion) {
      planetRef.current.rotation.y += dt * (active ? 0.5 : 0.22);
    }

    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z += dt * 0.32;
    }

    if (satellitesRef.current && !reducedMotion) {
      satellitesRef.current.rotation.y -= dt * 0.44;
    }
  });

  const active = isSelected || isHovered;

  return (
    <group
      ref={groupRef}
      position={project.orbitPosition}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(project.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover(project.id);
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        onHover(null);
      }}
    >
      <mesh ref={planetRef}>
        <sphereGeometry args={[0.72, 36, 36]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive={new THREE.Color(project.visualTheme.primary)}
          emissiveIntensity={active ? 0.95 : 0.55}
          roughness={0.32}
          metalness={0.72}
        />
      </mesh>

      <mesh ref={ringRef} rotation={[Math.PI * 0.36, 0.3, 0]}>
        <torusGeometry args={[1.08, 0.02, 12, 80]} />
        <meshStandardMaterial
          color={project.visualTheme.ring}
          emissive={project.visualTheme.primary}
          emissiveIntensity={active ? 0.9 : 0.4}
          metalness={0.9}
          roughness={0.18}
        />
      </mesh>

      <group ref={satellitesRef}>
        {project.visualTheme.planetType === 'os' && (
          <>
            <mesh position={[1.18, 0.22, 0]} rotation={[0.2, 0.4, 0]}>
              <boxGeometry args={[0.26, 0.18, 0.03]} />
              <meshStandardMaterial
                color="#18181b"
                emissive={project.visualTheme.primary}
                emissiveIntensity={0.65}
              />
            </mesh>
            <mesh position={[-1.12, -0.2, 0.3]} rotation={[-0.2, -0.3, 0]}>
              <boxGeometry args={[0.22, 0.16, 0.03]} />
              <meshStandardMaterial
                color="#18181b"
                emissive={project.visualTheme.secondary}
                emissiveIntensity={0.65}
              />
            </mesh>
          </>
        )}

        {project.visualTheme.planetType === 'web' && (
          <>
            <mesh position={[1.15, 0.15, 0.2]} rotation={[0.3, 0.5, 0.1]}>
              <planeGeometry args={[0.32, 0.22]} />
              <meshStandardMaterial
                color={project.visualTheme.primary}
                emissive={project.visualTheme.secondary}
                emissiveIntensity={0.55}
                side={THREE.DoubleSide}
                wireframe
              />
            </mesh>
            <mesh position={[-1.08, -0.18, -0.25]}>
              <octahedronGeometry args={[0.12, 0]} />
              <meshStandardMaterial
                color={project.visualTheme.secondary}
                emissive={project.visualTheme.secondary}
                emissiveIntensity={0.65}
              />
            </mesh>
          </>
        )}

        {(project.visualTheme.planetType === 'network' ||
          project.visualTheme.planetType === 'nexus') && (
          <>
            {[0, 1, 2].map((idx) => {
              const ang = (idx / 3) * Math.PI * 2;
              return (
                <mesh
                  key={idx}
                  position={[Math.cos(ang) * 1.18, (idx - 1) * 0.2, Math.sin(ang) * 1.18]}
                >
                  <icosahedronGeometry args={[0.09, 0]} />
                  <meshStandardMaterial
                    color={project.visualTheme.primary}
                    emissive={project.visualTheme.primary}
                    emissiveIntensity={0.7}
                  />
                </mesh>
              );
            })}
          </>
        )}
      </group>

      {(project.visualTheme.planetType === 'nexus' ||
        project.visualTheme.planetType === 'network') && (
        <mesh rotation={[-Math.PI * 0.34, -0.45, 0.2]}>
          <torusGeometry args={[1.26, 0.011, 10, 72]} />
          <meshStandardMaterial
            color={project.visualTheme.secondary}
            emissive={project.visualTheme.secondary}
            emissiveIntensity={0.45}
            metalness={0.92}
            roughness={0.2}
          />
        </mesh>
      )}
    </group>
  );
}
