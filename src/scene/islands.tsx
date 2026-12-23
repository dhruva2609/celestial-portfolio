import { type RefObject, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { PORTFOLIO, STOPS, type StopMeta } from '../data/portfolio';
import {
  type ArrivalPulse,
  BRASS,
  BRASS_DARK,
  BRICK,
  COPPER,
  CORNICE,
  DOME_RIB,
  DOME_SLATE,
  EMISSIVE_AMBER,
  EMISSIVE_ICE,
  EMISSIVE_WARM,
  FLOWER_COLORS,
  type FlowerResources,
  GRASS_EDGE,
  GRASS_MAIN,
  GRASS_SIDE,
  ISLAND_CONFIGS,
  type IslandConfig,
  MULLION_DARK,
  PILASTER,
  PINE_DARK,
  PINE_LIT,
  PINE_MID,
  PIN_LAYOUT,
  SANDSTONE,
  SANDSTONE_SHADE,
  SLATE_ROOF,
  STONE_RISER,
  STONE_TREAD,
  STONE_WALL,
  TEAL_ROOF,
  TIMBER,
  TRUNK,
} from './textures';

function createFacetedClayRock(radius: number, seed: number, squashY: number) {
  const base = new THREE.IcosahedronGeometry(radius, 1);
  const pos = base.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const dir = v.clone().normalize();
    const n =
      Math.sin(dir.x * 4.3 + seed * 1.7) * Math.cos(dir.z * 3.9 - seed * 2.1) * 0.14 +
      Math.sin(dir.y * 5.7 + seed * 3.1) * 0.08;
    let r = radius * (1 + n);
    let y = v.y * squashY;
    if (y > 0.28) {
      y = 0.28 + (y - 0.28) * 0.1;
      r *= 1.05;
    } else if (y < -0.45) {
      const pinch = Math.max(0.32, 1 + (y + 0.45) * 0.34);
      v.x *= pinch;
      v.z *= pinch;
      y -= Math.abs(Math.sin(dir.x * 5 + seed)) * 0.42;
    }
    const scale = r / Math.max(0.0001, v.length());
    pos.setXYZ(i, v.x * scale, y, v.z * scale);
  }

  const geo = base.toNonIndexed();
  base.dispose();
  geo.computeVertexNormals();

  const p = geo.attributes.position as THREE.BufferAttribute;
  const norm = geo.attributes.normal as THREE.BufferAttribute;
  const colors = new Float32Array(p.count * 3);
  const cLit = new THREE.Color('#A8775C');
  const cMid = new THREE.Color('#785240');
  const cDeep = new THREE.Color('#43312B');
  const cTmp = new THREE.Color();

  for (let i = 0; i < p.count; i += 3) {
    const avgY = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
    const ny = (norm.getY(i) + norm.getY(i + 1) + norm.getY(i + 2)) / 3;
    const nx = (norm.getX(i) + norm.getX(i + 1) + norm.getX(i + 2)) / 3;
    const hT = THREE.MathUtils.clamp((avgY + 2.3) / 2.7, 0, 1);
    const lightBias = THREE.MathUtils.clamp(0.5 + ny * 0.35 - nx * 0.25, 0, 1);
    const k = THREE.MathUtils.clamp(hT * 0.68 + lightBias * 0.32, 0, 1);

    if (k < 0.5) {
      cTmp.copy(cDeep).lerp(cMid, k * 2);
    } else {
      cTmp.copy(cMid).lerp(cLit, (k - 0.5) * 2);
    }

    for (let j = 0; j < 3; j++) {
      colors[(i + j) * 3] = cTmp.r;
      colors[(i + j) * 3 + 1] = cTmp.g;
      colors[(i + j) * 3 + 2] = cTmp.b;
    }
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

function PineTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.06, 0.095, 0.42, 5]} />
        <meshStandardMaterial color={TRUNK} flatShading roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.54, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.38, 0.62, 6]} />
        <meshStandardMaterial color={PINE_DARK} flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.88, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.3, 0.52, 6]} />
        <meshStandardMaterial color={PINE_MID} flatShading roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.18, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.2, 0.38, 6]} />
        <meshStandardMaterial color={PINE_LIT} flatShading roughness={0.86} />
      </mesh>
    </group>
  );
}

function GardenBush({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <mesh position={position} scale={scale} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.24, 0]} />
      <meshStandardMaterial color={PINE_LIT} flatShading roughness={0.9} />
    </mesh>
  );
}

function BrassGear({
  position,
  rotation = [0, 0, 0],
  radius,
  speed,
  teeth = 10,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  radius: number;
  speed: number;
  teeth?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = clock.getElapsedTime() * speed;
  });
  return (
    <group position={position} rotation={rotation}>
      <group ref={ref}>
        <mesh castShadow>
          <torusGeometry args={[radius, radius * 0.16, 8, 20]} />
          <meshStandardMaterial color={BRASS} metalness={0.65} roughness={0.35} flatShading />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius * 0.28, radius * 0.28, 0.18, 8]} />
          <meshStandardMaterial color={BRASS_DARK} metalness={0.65} roughness={0.35} flatShading />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation={[0, 0, (i / 4) * Math.PI]}>
            <boxGeometry args={[radius * 1.86, 0.08, 0.09]} />
            <meshStandardMaterial color={BRASS_DARK} metalness={0.65} roughness={0.35} flatShading />
          </mesh>
        ))}
        {Array.from({ length: teeth }).map((_, i) => {
          const a = (i / teeth) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * (radius + radius * 0.16), Math.sin(a) * (radius + radius * 0.16), 0]}
              rotation={[0, 0, a]}
            >
              <boxGeometry args={[radius * 0.26, radius * 0.15, 0.14]} />
              <meshStandardMaterial color={BRASS} metalness={0.65} roughness={0.35} flatShading />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function MullionedWindow({
  position,
  rotation = [0, 0, 0],
  width = 0.26,
  height = 0.42,
  glowTex,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  glowTex: THREE.CanvasTexture;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[width, height, 0.06]} />
        <meshStandardMaterial
          color={EMISSIVE_WARM}
          emissive={EMISSIVE_WARM}
          emissiveIntensity={1.45}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0, 0.035]}>
        <boxGeometry args={[0.03, height, 0.02]} />
        <meshStandardMaterial color={MULLION_DARK} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.035]}>
        <boxGeometry args={[width, 0.03, 0.02]} />
        <meshStandardMaterial color={MULLION_DARK} roughness={0.9} />
      </mesh>
      <sprite position={[0, 0, 0.14]} scale={[0.95, 1.05, 1]}>
        <spriteMaterial
          map={glowTex}
          transparent
          opacity={0.46}
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  );
}

function GrandObservatoryLandmark({ glowTex }: { glowTex: THREE.CanvasTexture }) {
  const domeRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (domeRef.current) domeRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.26) * 0.16;
  });

  return (
    <group position={[0, 0.34, 0]}>
      <pointLight position={[0.25, 0.9, 2.35]} color="#FFC970" intensity={3.2} distance={10} decay={2} />

      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.45, 1.62, 0.36, 12]} />
        <meshStandardMaterial color={STONE_WALL} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.18, 1.24, 1.15, 12]} />
        <meshStandardMaterial color={SANDSTONE} roughness={0.86} flatShading />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2 + 0.38;
        return (
          <mesh
            key={i}
            position={[Math.sin(a) * 1.21, 0.9, Math.cos(a) * 1.21]}
            rotation={[0, a, 0]}
            castShadow
          >
            <boxGeometry args={[0.14, 1.14, 0.1]} />
            <meshStandardMaterial color={PILASTER} roughness={0.88} flatShading />
          </mesh>
        );
      })}
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[1.28, 1.24, 0.14, 12]} />
        <meshStandardMaterial color={CORNICE} roughness={0.78} flatShading />
      </mesh>
      <mesh position={[0, 1.64, 0]} castShadow>
        <cylinderGeometry args={[1.22, 1.28, 0.18, 12]} />
        <meshStandardMaterial color={COPPER} metalness={0.65} roughness={0.35} flatShading />
      </mesh>

      <group ref={domeRef} position={[0, 1.72, 0]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[1.14, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={DOME_SLATE} metalness={0.5} roughness={0.42} flatShading />
        </mesh>
        {[-0.95, -0.45, 0.45, 0.95, 2.0, -2.0, Math.PI].map((a) => (
          <mesh key={a} rotation={[0, a, 0]}>
            <torusGeometry args={[1.145, 0.032, 6, 18, Math.PI / 2]} />
            <meshStandardMaterial color={DOME_RIB} metalness={0.6} roughness={0.4} flatShading />
          </mesh>
        ))}
        <mesh position={[0, 0.48, 0.36]} rotation={[0.42, 0, 0]}>
          <boxGeometry args={[0.38, 1.0, 0.88]} />
          <meshStandardMaterial color={COPPER} metalness={0.62} roughness={0.36} flatShading />
        </mesh>
        <group position={[0.04, 0.72, 0.42]} rotation={[0.56, 0.14, -0.26]}>
          <mesh position={[0, 0.62, 0]} castShadow>
            <cylinderGeometry args={[0.19, 0.27, 1.48, 10]} />
            <meshStandardMaterial color={COPPER} metalness={0.68} roughness={0.32} flatShading />
          </mesh>
          <mesh position={[0, 1.32, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.16, 10]} />
            <meshStandardMaterial color="#232634" metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.32, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.1, 10]} />
            <meshStandardMaterial color={BRASS} metalness={0.68} roughness={0.32} />
          </mesh>
        </group>
      </group>

      <group position={[1.28, 0.48, 0.2]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.78, 0.68, 0.86]} />
          <meshStandardMaterial color={SANDSTONE_SHADE} roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 0.48, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.72, 0.42, 4]} />
          <meshStandardMaterial color={COPPER} metalness={0.62} roughness={0.36} flatShading />
        </mesh>
        <MullionedWindow position={[0.4, 0.02, 0]} rotation={[0, Math.PI / 2, 0]} glowTex={glowTex} />
      </group>

      <group position={[0, 0.64, 1.22]}>
        <mesh>
          <boxGeometry args={[0.48, 0.64, 0.1]} />
          <meshStandardMaterial
            color={EMISSIVE_WARM}
            emissive={EMISSIVE_WARM}
            emissiveIntensity={1.45}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.1, 10, 1, false, 0, Math.PI]} />
          <meshStandardMaterial
            color={EMISSIVE_WARM}
            emissive={EMISSIVE_WARM}
            emissiveIntensity={1.45}
            toneMapped={false}
          />
        </mesh>
        <sprite position={[0, 0.1, 0.2]} scale={[1.7, 1.7, 1]}>
          <spriteMaterial
            map={glowTex}
            transparent
            opacity={0.62}
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      </group>

      <MullionedWindow position={[-0.78, 0.92, 0.96]} rotation={[0, -0.68, 0]} glowTex={glowTex} />
      <MullionedWindow position={[0.78, 0.92, 0.96]} rotation={[0, 0.68, 0]} glowTex={glowTex} />

      <group position={[0.15, -0.02, 1.38]}>
        {Array.from({ length: 7 }).map((_, i) => {
          const angle = i * 0.14;
          return (
            <group key={i} position={[Math.sin(angle) * 0.45, -i * 0.075, i * 0.22]} rotation={[0, angle, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.92, 0.12, 0.26]} />
                <meshStandardMaterial color={STONE_RISER} roughness={0.92} flatShading />
              </mesh>
              <mesh receiveShadow position={[0, 0.065, 0]}>
                <boxGeometry args={[0.94, 0.03, 0.28]} />
                <meshStandardMaterial color={STONE_TREAD} roughness={0.88} flatShading />
              </mesh>
              <mesh castShadow position={[-0.5, 0.14, 0]}>
                <boxGeometry args={[0.12, 0.28, 0.28]} />
                <meshStandardMaterial color={STONE_WALL} roughness={0.9} flatShading />
              </mesh>
              <mesh castShadow position={[0.5, 0.14, 0]}>
                <boxGeometry args={[0.12, 0.28, 0.28]} />
                <meshStandardMaterial color={STONE_WALL} roughness={0.9} flatShading />
              </mesh>
            </group>
          );
        })}
      </group>

      <BrassGear position={[-1.08, 0.24, 1.56]} rotation={[0.15, 0.25, 0]} radius={0.44} speed={0.45} teeth={10} />
      <BrassGear position={[-1.62, 0.05, 1.24]} rotation={[0.15, 0.35, 0]} radius={0.28} speed={-0.75} teeth={8} />
      <PineTree position={[-1.92, 0, -0.45]} scale={0.92} />
      <PineTree position={[-1.55, 0, -1.2]} scale={0.78} />
      <PineTree position={[1.88, 0, -0.45]} scale={0.9} />
      <PineTree position={[1.5, 0, 1.05]} scale={0.76} />
    </group>
  );
}

function GazeboPavilionLandmark({ glowTex }: { glowTex: THREE.CanvasTexture }) {
  const cols = useMemo(() => Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2), []);
  return (
    <group position={[0, 0.34, 0]}>
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.5, 1.62, 0.24, 6]} />
        <meshStandardMaterial color={STONE_TREAD} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.27, 0]} receiveShadow>
        <cylinderGeometry args={[1.3, 1.38, 0.08, 6]} />
        <meshStandardMaterial color={SANDSTONE} roughness={0.86} flatShading />
      </mesh>

      {cols.map((a, idx) => {
        const x = Math.cos(a) * 1.15;
        const z = Math.sin(a) * 1.15;
        return (
          <group key={idx} position={[x, 0, z]}>
            <mesh position={[0, 0.96, 0]} castShadow>
              <cylinderGeometry args={[0.075, 0.095, 1.35, 6]} />
              <meshStandardMaterial color={SANDSTONE} roughness={0.85} flatShading />
            </mesh>
            <mesh position={[0, 1.38, 0]}>
              <octahedronGeometry args={[0.1, 0]} />
              <meshStandardMaterial
                color={EMISSIVE_WARM}
                emissive={EMISSIVE_WARM}
                emissiveIntensity={1.6}
                toneMapped={false}
              />
            </mesh>
            {idx % 2 === 0 && (
              <sprite position={[0, 1.38, 0]} scale={[0.75, 0.75, 1]}>
                <spriteMaterial
                  map={glowTex}
                  transparent
                  opacity={0.5}
                  depthWrite={false}
                  toneMapped={false}
                  blending={THREE.AdditiveBlending}
                />
              </sprite>
            )}
          </group>
        );
      })}

      <mesh position={[0, 1.65, 0]} castShadow>
        <cylinderGeometry args={[1.32, 1.36, 0.14, 6]} />
        <meshStandardMaterial color={SANDSTONE_SHADE} roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0, 2.15, 0]} castShadow>
        <coneGeometry args={[1.55, 0.92, 6]} />
        <meshStandardMaterial color={TEAL_ROOF} roughness={0.72} flatShading />
      </mesh>
      <mesh position={[0, 2.68, 0]}>
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial color={BRASS} metalness={0.68} roughness={0.32} />
      </mesh>

      <group position={[0, 0.56, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.44, 0.42]} />
          <meshStandardMaterial color={TIMBER} roughness={0.9} flatShading />
        </mesh>
        <mesh position={[-0.12, 0.28, 0]} rotation={[0.18, 0, -0.25]}>
          <boxGeometry args={[0.26, 0.05, 0.34]} />
          <meshStandardMaterial color="#F5EFE4" roughness={0.78} />
        </mesh>
        <mesh position={[0.12, 0.28, 0]} rotation={[0.18, 0, 0.25]}>
          <boxGeometry args={[0.26, 0.05, 0.34]} />
          <meshStandardMaterial color="#F5EFE4" roughness={0.78} />
        </mesh>
      </group>

      <GardenBush position={[-1.45, 0.18, 0.6]} scale={1.05} />
      <GardenBush position={[1.45, 0.18, -0.5]} scale={0.95} />
      <GardenBush position={[-1.1, 0.16, -1.2]} scale={0.85} />
      <PineTree position={[1.55, 0, -1.05]} scale={0.68} />
    </group>
  );
}

function LibraryTempleLandmark({ glowTex }: { glowTex: THREE.CanvasTexture }) {
  return (
    <group position={[0, 0.34, 0]}>
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.55, 0.24, 2.05]} />
        <meshStandardMaterial color={STONE_RISER} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.32, 0.16, 1.82]} />
        <meshStandardMaterial color={STONE_TREAD} roughness={0.88} flatShading />
      </mesh>

      <mesh position={[0, 1.05, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[1.95, 1.38, 1.2]} />
        <meshStandardMaterial color={SANDSTONE_SHADE} roughness={0.88} flatShading />
      </mesh>

      {[-0.78, -0.26, 0.26, 0.78].map((x) => (
        <mesh key={x} position={[x, 1.02, 0.64]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 1.32, 8]} />
          <meshStandardMaterial color="#DFCCB0" roughness={0.84} flatShading />
        </mesh>
      ))}

      <mesh position={[0, 1.76, 0.08]} castShadow>
        <boxGeometry args={[2.36, 0.18, 1.78]} />
        <meshStandardMaterial color={SANDSTONE} roughness={0.85} flatShading />
      </mesh>

      <mesh position={[0, 2.26, 0.08]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <coneGeometry args={[1.28, 0.85, 3]} />
        <meshStandardMaterial color={SLATE_ROOF} roughness={0.72} flatShading />
      </mesh>
      <mesh position={[0, 2.18, 0.92]}>
        <coneGeometry args={[1.25, 0.68, 3]} />
        <meshStandardMaterial color={SANDSTONE} roughness={0.84} flatShading />
      </mesh>

      <MullionedWindow position={[0, 1.02, 0.42]} width={0.44} height={0.72} glowTex={glowTex} />
      <MullionedWindow position={[-0.99, 1.06, -0.2]} rotation={[0, -Math.PI / 2, 0]} width={0.32} height={0.62} glowTex={glowTex} />
      <MullionedWindow position={[0.99, 1.06, -0.2]} rotation={[0, Math.PI / 2, 0]} width={0.32} height={0.62} glowTex={glowTex} />

      <mesh position={[-1.08, 0.45, 0.72]}>
        <boxGeometry args={[0.3, 0.14, 0.22]} />
        <meshStandardMaterial color={COPPER} roughness={0.75} flatShading />
      </mesh>
      <mesh position={[-1.06, 0.56, 0.72]} rotation={[0, 0.25, 0]}>
        <boxGeometry args={[0.26, 0.1, 0.2]} />
        <meshStandardMaterial color="#F5EFE4" roughness={0.8} />
      </mesh>
      <PineTree position={[-1.55, 0, -0.65]} scale={0.74} />
      <PineTree position={[1.52, 0, -0.58]} scale={0.7} />
    </group>
  );
}

function ClockworkWorkshopLandmark({ glowTex }: { glowTex: THREE.CanvasTexture }) {
  return (
    <group position={[0, 0.34, 0]}>
      <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.52, 1.64, 1.38]} />
        <meshStandardMaterial color={STONE_WALL} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 2.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.22, 1.36, 1.14]} />
        <meshStandardMaterial color={TIMBER} roughness={0.88} flatShading />
      </mesh>
      <mesh position={[0, 3.28, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.18, 0.96, 4]} />
        <meshStandardMaterial color={SLATE_ROOF} roughness={0.72} flatShading />
      </mesh>

      <mesh position={[0.58, 2.85, -0.35]} castShadow>
        <boxGeometry args={[0.32, 0.95, 0.32]} />
        <meshStandardMaterial color={BRICK} roughness={0.9} flatShading />
      </mesh>

      <group position={[0, 2.48, 0.59]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.08, 16]} />
          <meshStandardMaterial color={BRASS} metalness={0.65} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 0.04, 16]} />
          <meshStandardMaterial
            color={EMISSIVE_WARM}
            emissive={EMISSIVE_WARM}
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>
        <sprite position={[0, 0, 0.14]} scale={[1.1, 1.1, 1]}>
          <spriteMaterial
            map={glowTex}
            transparent
            opacity={0.48}
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      </group>

      <MullionedWindow position={[0, 0.72, 0.7]} width={0.42} height={0.56} glowTex={glowTex} />
      <MullionedWindow position={[0.78, 1.12, 0]} rotation={[0, Math.PI / 2, 0]} width={0.28} height={0.38} glowTex={glowTex} />

      <BrassGear position={[-0.96, 1.25, 0.2]} rotation={[0, Math.PI / 2, 0]} radius={0.82} speed={0.42} teeth={12} />
      <BrassGear position={[-0.86, 0.55, 0.65]} rotation={[0, Math.PI / 2, 0]} radius={0.34} speed={-0.95} teeth={8} />
      <PineTree position={[1.42, 0, -0.58]} scale={0.82} />
    </group>
  );
}

function BeaconSpireLandmark({ glowTex }: { glowTex: THREE.CanvasTexture }) {
  const satsRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (satsRef.current) satsRef.current.rotation.y = clock.getElapsedTime() * 0.48;
  });

  return (
    <group position={[0, 0.34, 0]}>
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.18, 1.48, 0.76, 8]} />
        <meshStandardMaterial color={STONE_WALL} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 1.32, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.84, 1.06, 1.18, 8]} />
        <meshStandardMaterial color={SANDSTONE} roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0, 2.28, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.56, 0.74, 0.85, 8]} />
        <meshStandardMaterial color={SANDSTONE_SHADE} roughness={0.86} flatShading />
      </mesh>

      <mesh position={[0, 2.75, 0]}>
        <cylinderGeometry args={[0.66, 0.62, 0.14, 8]} />
        <meshStandardMaterial color={BRASS} metalness={0.68} roughness={0.32} flatShading />
      </mesh>
      <mesh position={[0, 3.12, 0]}>
        <cylinderGeometry args={[0.42, 0.48, 0.62, 8]} />
        <meshStandardMaterial
          color={EMISSIVE_WARM}
          emissive={EMISSIVE_WARM}
          emissiveIntensity={1.65}
          toneMapped={false}
        />
      </mesh>
      <sprite position={[0, 3.12, 0]} scale={[2.8, 2.8, 1]}>
        <spriteMaterial
          map={glowTex}
          transparent
          opacity={0.68}
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
      <mesh position={[0, 3.68, 0]} castShadow>
        <coneGeometry args={[0.62, 0.64, 8]} />
        <meshStandardMaterial color={COPPER} metalness={0.65} roughness={0.34} flatShading />
      </mesh>

      <MullionedWindow position={[0, 1.28, 0.94]} width={0.28} height={0.44} glowTex={glowTex} />
      <MullionedWindow position={[0.78, 1.28, 0.5]} rotation={[0, 1.0, 0]} width={0.24} height={0.4} glowTex={glowTex} />
      <MullionedWindow position={[-0.78, 1.28, 0.5]} rotation={[0, -1.0, 0]} width={0.24} height={0.4} glowTex={glowTex} />

      <group ref={satsRef} position={[0, 3.18, 0]}>
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2;
          const isIce = i % 2 === 0;
          return (
            <group key={i} position={[Math.cos(a) * 1.48, Math.sin(i * 1.7) * 0.25, Math.sin(a) * 1.48]}>
              <mesh>
                <octahedronGeometry args={[0.16, 0]} />
                <meshStandardMaterial
                  color={isIce ? EMISSIVE_ICE : EMISSIVE_AMBER}
                  emissive={isIce ? EMISSIVE_ICE : EMISSIVE_AMBER}
                  emissiveIntensity={1.5}
                  toneMapped={false}
                />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0.3, 0]}>
                <torusGeometry args={[0.25, 0.02, 6, 16]} />
                <meshBasicMaterial color={BRASS} transparent opacity={0.75} />
              </mesh>
            </group>
          );
        })}
      </group>

      <PineTree position={[-1.5, 0, -0.45]} scale={0.74} />
      <PineTree position={[1.48, 0, -0.52]} scale={0.7} />
    </group>
  );
}

function CrystalOrreryLandmark({ glowTex }: { glowTex: THREE.CanvasTexture }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.65;
      coreRef.current.rotation.x = Math.sin(t * 0.8) * 0.2;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.4;
      ringRef.current.rotation.x = 0.6 + Math.sin(t * 0.3) * 0.15;
    }
  });

  return (
    <group position={[0, 0.34, 0]}>
      <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.68, 1.82, 0.24, 14]} />
        <meshStandardMaterial color={STONE_TREAD} roughness={0.88} flatShading />
      </mesh>
      <mesh position={[0, 0.26, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.18, 0.05, 8, 28]} />
        <meshStandardMaterial color={BRASS} metalness={0.68} roughness={0.32} />
      </mesh>

      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        const ice = i % 2 === 0;
        const col = ice ? EMISSIVE_ICE : EMISSIVE_AMBER;
        return (
          <group
            key={i}
            position={[Math.cos(a) * 1.18, 0.24, Math.sin(a) * 1.18]}
            rotation={[Math.sin(a) * -0.18, -a, Math.cos(a) * 0.18]}
          >
            <mesh position={[0, 0.65 + (i % 2) * 0.18, 0]} castShadow>
              <coneGeometry args={[0.24, 1.35 + (i % 2) * 0.3, 5]} />
              <meshStandardMaterial
                color={col}
                emissive={col}
                emissiveIntensity={1.25}
                toneMapped={false}
                flatShading
              />
            </mesh>
            <sprite position={[0, 0.85, 0]} scale={[1.2, 1.2, 1]}>
              <spriteMaterial
                map={glowTex}
                color={col}
                transparent
                opacity={0.42}
                depthWrite={false}
                toneMapped={false}
                blending={THREE.AdditiveBlending}
              />
            </sprite>
          </group>
        );
      })}

      <Float speed={2.2} floatIntensity={0.28}>
        <group position={[0, 1.65, 0]}>
          <mesh ref={coreRef}>
            <octahedronGeometry args={[0.48, 0]} />
            <meshStandardMaterial
              color="#FFF4D6"
              emissive={EMISSIVE_ICE}
              emissiveIntensity={1.5}
              toneMapped={false}
              flatShading
            />
          </mesh>
          <mesh ref={ringRef}>
            <torusGeometry args={[0.78, 0.035, 8, 32]} />
            <meshStandardMaterial color={BRASS} metalness={0.72} roughness={0.28} />
          </mesh>
          <sprite scale={[2.6, 2.6, 1]}>
            <spriteMaterial
              map={glowTex}
              color="#C8E7FF"
              transparent
              opacity={0.6}
              depthWrite={false}
              toneMapped={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
        </group>
      </Float>
    </group>
  );
}

function LighthouseLandmark({ glowTex }: { glowTex: THREE.CanvasTexture }) {
  const beamRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (beamRef.current) beamRef.current.rotation.y = clock.getElapsedTime() * 1.1;
  });

  return (
    <group position={[0, 0.34, 0]}>
      <group position={[-0.25, 0, 0]}>
        <mesh position={[0, 1.38, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.78, 2.76, 10]} />
          <meshStandardMaterial color={SANDSTONE} roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 1.75, 0]}>
          <cylinderGeometry args={[0.58, 0.62, 0.42, 10]} />
          <meshStandardMaterial color={COPPER} roughness={0.6} flatShading />
        </mesh>
        <mesh position={[0, 2.78, 0]}>
          <cylinderGeometry args={[0.56, 0.48, 0.14, 10]} />
          <meshStandardMaterial color={CORNICE} roughness={0.72} flatShading />
        </mesh>
        <mesh position={[0, 3.06, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.46, 8]} />
          <meshStandardMaterial
            color={EMISSIVE_WARM}
            emissive={EMISSIVE_WARM}
            emissiveIntensity={1.7}
            toneMapped={false}
          />
        </mesh>
        <sprite position={[0, 3.06, 0]} scale={[2.6, 2.6, 1]}>
          <spriteMaterial
            map={glowTex}
            transparent
            opacity={0.72}
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
        <mesh position={[0, 3.5, 0]} castShadow>
          <coneGeometry args={[0.52, 0.48, 8]} />
          <meshStandardMaterial color={COPPER} metalness={0.65} roughness={0.35} flatShading />
        </mesh>

        <group ref={beamRef} position={[0, 3.06, 0]}>
          <mesh position={[1.9, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.72, 3.6, 12, 1, true]} />
            <meshBasicMaterial
              color="#FFE599"
              transparent
              opacity={0.12}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      </group>

      <group position={[0.92, 0.38, 0.25]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.88, 0.72, 0.78]} />
          <meshStandardMaterial color={SANDSTONE_SHADE} roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0, 0.54, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.76, 0.42, 4]} />
          <meshStandardMaterial color={SLATE_ROOF} roughness={0.75} flatShading />
        </mesh>
        <MullionedWindow position={[0, 0.02, 0.4]} width={0.28} height={0.38} glowTex={glowTex} />
      </group>

      <group position={[0.85, 1.05, -0.58]} rotation={[-0.45, -0.55, 0.2]}>
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.05, 0.07, 0.75, 6]} />
          <meshStandardMaterial color={BRASS_DARK} metalness={0.65} roughness={0.38} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <sphereGeometry args={[0.42, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
          <meshStandardMaterial color={BRASS} metalness={0.68} roughness={0.32} side={THREE.DoubleSide} flatShading />
        </mesh>
      </group>

      <PineTree position={[-1.38, 0, 0.55]} scale={0.78} />
    </group>
  );
}

function IslandBuilding({ index, glowTex }: { index: number; glowTex: THREE.CanvasTexture }) {
  switch (index) {
    case 0:
      return <GrandObservatoryLandmark glowTex={glowTex} />;
    case 1:
      return <GazeboPavilionLandmark glowTex={glowTex} />;
    case 2:
      return <LibraryTempleLandmark glowTex={glowTex} />;
    case 3:
      return <ClockworkWorkshopLandmark glowTex={glowTex} />;
    case 4:
      return <BeaconSpireLandmark glowTex={glowTex} />;
    case 5:
      return <CrystalOrreryLandmark glowTex={glowTex} />;
    case 6:
      return <LighthouseLandmark glowTex={glowTex} />;
    default:
      return null;
  }
}

function ProjectPins({
  active,
  selectedIndex,
  isMobile,
  starTex,
  onSelectProject,
}: {
  active: boolean;
  selectedIndex: number;
  isMobile: boolean;
  starTex: THREE.CanvasTexture;
  onSelectProject: (idx: number) => void;
}) {
  if (!active) return null;

  return (
    <group>
      {PIN_LAYOUT.map((pin, idx) => {
        const proj = PORTFOLIO.projects[idx];
        if (!proj) return null;
        const isSelected = idx === selectedIndex;
        return (
          <group key={proj.name}>
            <Line
              points={[pin.star, pin.stemTop]}
              color="#E8CE96"
              lineWidth={isSelected ? 1.25 : 0.9}
              transparent
              opacity={isSelected ? 0.92 : 0.72}
            />
            <sprite
              position={pin.star}
              scale={[isSelected ? 0.8 : 0.58, isSelected ? 0.8 : 0.58, 1]}
            >
              <spriteMaterial
                map={starTex}
                color="#FFF0BF"
                transparent
                opacity={isSelected ? 1 : 0.85}
                depthWrite={false}
                toneMapped={false}
                blending={THREE.AdditiveBlending}
              />
            </sprite>
            <Html
              position={pin.stemTop}
              center
              distanceFactor={isMobile ? 16 : 14}
              zIndexRange={[14, 0]}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectProject(idx);
                }}
                className={`cursor-pointer whitespace-nowrap rounded-full border backdrop-blur-md transition-all ${
                  isMobile ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-1 text-[10.5px]'
                } ${
                  isSelected
                    ? 'border-[#E8CA8A] bg-[#181F33]/94 text-[#F5EFE4] shadow-[0_0_16px_rgba(232,202,138,0.34)]'
                    : 'border-[#5C5345] bg-[#181F33]/90 text-[#F5EFE4]/95 hover:border-[#E8CA8A]/75'
                }`}
              >
                <span className="mr-1 text-[#F3D38C]">✦</span>
                <span className="font-semibold">{pin.shortName}</span>
                {!isMobile && <span className="ml-1 text-[#A6ACBC]">— {pin.tag}</span>}
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

function IslandPebbles({ seed, radius }: { seed: number; radius: number }) {
  const ref = useRef<THREE.Group>(null);
  const pebbles = useMemo(
    () =>
      Array.from({ length: 3 }, (_, i) => {
        const a = seed * 1.3 + i * 2.15;
        const r = radius * (0.48 + (i % 2) * 0.28);
        return {
          pos: [Math.cos(a) * r, -1.65 - i * 0.42, Math.sin(a) * r] as [number, number, number],
          s: 0.16 + (i % 2) * 0.08,
          rot: [i * 0.5, a, 0.3] as [number, number, number],
        };
      }),
    [seed, radius]
  );

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y = Math.sin(clock.getElapsedTime() * 1.15 + seed) * 0.11;
  });

  return (
    <group ref={ref}>
      {pebbles.map((p, i) => (
        <mesh key={i} position={p.pos} rotation={p.rot} scale={p.s}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#785240' : '#4E382F'} roughness={0.92} flatShading />
        </mesh>
      ))}
    </group>
  );
}

function createSeededRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function isFlowerSpotClear(index: number, x: number, z: number) {
  switch (index) {
    case 0:
      if (Math.hypot(x, z) < 1.62) return false;
      if (z > 1.05 && x > -0.58 && x < 1.15) return false;
      if (x > 0.86 && z > -0.42 && z < 0.82) return false;
      if (x < -0.78 && z > 0.92 && z < 1.95) return false;
      return true;
    case 1:
      return Math.hypot(x, z) > 1.56;
    case 2:
      if (Math.abs(x) < 1.42 && Math.abs(z) < 1.18) return false;
      if (z > 0.8 && Math.abs(x) < 0.95) return false;
      return true;
    case 3:
      if (Math.abs(x) < 0.96 && Math.abs(z) < 0.88) return false;
      if (x < -0.75 && z > -0.45 && z < 0.85) return false;
      return true;
    case 4:
      return Math.hypot(x, z) > 1.52;
    case 5:
      return Math.hypot(x, z) > 1.72;
    case 6:
      if (Math.hypot(x + 0.25, z) < 0.96) return false;
      if (x > 0.35 && x < 1.5 && z > -0.32 && z < 0.82) return false;
      return true;
    default:
      return true;
  }
}

function IslandFlowers({
  index,
  radius,
  resources,
}: {
  index: number;
  radius: number;
  resources: FlowerResources;
}) {
  const stemRef = useRef<THREE.InstancedMesh>(null);
  const blossomRefs = useRef<Array<THREE.InstancedMesh | null>>([]);

  const { stems, blossomsByColor } = useMemo(() => {
    const rng = createSeededRng((index + 1) * 9173 + 41);
    const stemList: Array<{ x: number; z: number; h: number; tiltX: number; tiltZ: number }> = [];
    const byColor: Array<Array<{ x: number; y: number; z: number; s: number; rx: number; ry: number }>> =
      FLOWER_COLORS.map(() => []);

    const targetClusters = index === 5 ? 9 : 12;
    const minR = index === 5 ? radius * 0.84 : radius * 0.56;
    const maxR = radius * 0.9;
    let attempts = 0;
    let placed = 0;

    while (placed < targetClusters && attempts < 140) {
      attempts++;
      const angle = rng() * Math.PI * 2;
      const r = minR + Math.sqrt(rng()) * Math.max(0.08, maxR - minR);
      const cx = Math.cos(angle) * r;
      const cz = Math.sin(angle) * r;
      if (!isFlowerSpotClear(index, cx, cz)) continue;

      placed++;
      const count = 1 + Math.floor(rng() * 3);
      const clusterColor = Math.floor(rng() * FLOWER_COLORS.length);

      for (let i = 0; i < count; i++) {
        const oa = rng() * Math.PI * 2;
        const od = i === 0 ? 0 : 0.08 + rng() * 0.1;
        const fx = cx + Math.cos(oa) * od;
        const fz = cz + Math.sin(oa) * od;
        if (Math.hypot(fx, fz) > radius * 0.94) continue;
        if (!isFlowerSpotClear(index, fx, fz)) continue;

        const h = 0.13 + rng() * 0.1;
        const bRadius = 0.06 + rng() * 0.05;
        const scale = bRadius / 0.085;
        const cIdx = i === 0 || rng() < 0.7 ? clusterColor : Math.floor(rng() * FLOWER_COLORS.length);

        stemList.push({
          x: fx,
          z: fz,
          h,
          tiltX: (rng() - 0.5) * 0.18,
          tiltZ: (rng() - 0.5) * 0.18,
        });
        byColor[cIdx].push({
          x: fx + Math.sin((rng() - 0.5) * 0.1) * 0.02,
          y: 0.34 + h + bRadius * 0.32,
          z: fz,
          s: scale,
          rx: rng() * Math.PI,
          ry: rng() * Math.PI,
        });
      }
    }

    return { stems: stemList, blossomsByColor: byColor };
  }, [index, radius]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (stemRef.current) {
      stems.forEach((st, i) => {
        dummy.position.set(st.x, 0.34 + st.h * 0.5, st.z);
        dummy.rotation.set(st.tiltX, 0, st.tiltZ);
        dummy.scale.set(1, st.h / 0.18, 1);
        dummy.updateMatrix();
        stemRef.current!.setMatrixAt(i, dummy.matrix);
      });
      stemRef.current.instanceMatrix.needsUpdate = true;
    }

    blossomsByColor.forEach((list, cIdx) => {
      const mesh = blossomRefs.current[cIdx];
      if (!mesh) return;
      list.forEach((b, i) => {
        dummy.position.set(b.x, b.y, b.z);
        dummy.rotation.set(b.rx, b.ry, 0);
        dummy.scale.set(b.s, b.s * 0.85, b.s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
  }, [stems, blossomsByColor]);

  return (
    <group>
      {stems.length > 0 && (
        <instancedMesh
          ref={stemRef}
          args={[resources.stemGeo, resources.stemMat, stems.length]}
          receiveShadow
        />
      )}
      {blossomsByColor.map((list, cIdx) =>
        list.length > 0 ? (
          <instancedMesh
            key={FLOWER_COLORS[cIdx]}
            ref={(el) => {
              blossomRefs.current[cIdx] = el;
            }}
            args={[resources.blossomGeo, resources.blossomMats[cIdx], list.length]}
          />
        ) : null
      )}
    </group>
  );
}

function FloatingIsland({
  stop,
  config,
  active,
  isMobile,
  isCoarsePointer,
  glowTex,
  starTex,
  flowerResources,
  arrivalRef,
  selectedProjectIndex,
  onSelectProject,
  onSelect,
}: {
  stop: StopMeta;
  config: IslandConfig;
  active: boolean;
  isMobile: boolean;
  isCoarsePointer: boolean;
  glowTex: THREE.CanvasTexture;
  starTex: THREE.CanvasTexture;
  flowerResources: FlowerResources;
  arrivalRef: RefObject<ArrivalPulse>;
  selectedProjectIndex: number;
  onSelectProject: (idx: number) => void;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const liftRef = useRef(0);
  const ringRef = useRef<THREE.Mesh>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const rockGeo = useMemo(
    () => createFacetedClayRock(config.rockRadius, stop.index + 1, config.squashY),
    [config.rockRadius, config.squashY, stop.index]
  );

  useEffect(() => {
    return () => {
      rockGeo.dispose();
      if (hovered) document.body.style.cursor = 'auto';
    };
  }, [rockGeo, hovered]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const showHover = !isCoarsePointer && hovered;
    liftRef.current = THREE.MathUtils.lerp(liftRef.current, showHover ? 0.28 : 0, Math.min(1, dt * 7));

    if (groupRef.current) {
      groupRef.current.position.y =
        config.pos[1] +
        liftRef.current +
        Math.sin(clock.getElapsedTime() * 0.72 + stop.index * 1.15) * 0.14;
    }

    const pulse = arrivalRef.current;
    if (pulse.index === stop.index && pulse.time < 1.35) {
      const p = pulse.time / 1.35;
      if (ringRef.current && ringMatRef.current) {
        ringRef.current.visible = true;
        ringRef.current.scale.setScalar(1 + p * 1.8);
        ringMatRef.current.opacity = Math.max(0, (1 - p) * 0.65);
      }
    } else if (ringRef.current) {
      ringRef.current.visible = false;
    }
  });

  const plateauTop = config.rockRadius * 0.88;
  const plateauSide = config.rockRadius * 0.96;

  return (
    <group
      ref={groupRef}
      position={config.pos}
      scale={config.scale}
      rotation={[0, config.rotY, 0]}
      onClick={(e) => {
        if (e.delta > 6) return;
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        if (isCoarsePointer) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        if (isCoarsePointer) return;
        e.stopPropagation();
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh>
        <sphereGeometry args={[3.35, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <mesh ref={ringRef} position={[0, 0.4, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[2.3, 2.52, 36]} />
        <meshBasicMaterial
          ref={ringMatRef}
          color="#E8C988"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh geometry={rockGeo} position={[0, -0.34, 0]} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.94} flatShading />
      </mesh>
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[plateauSide * 0.94, plateauSide, 0.3, 12]} />
        <meshStandardMaterial color={GRASS_SIDE} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.31, 0]} receiveShadow>
        <cylinderGeometry args={[plateauTop * 0.92, plateauTop, 0.08, 12]} />
        <meshStandardMaterial color={active || hovered ? GRASS_EDGE : GRASS_MAIN} roughness={0.88} flatShading />
      </mesh>

      <IslandBuilding index={stop.index} glowTex={glowTex} />
      <IslandFlowers index={stop.index} radius={plateauTop} resources={flowerResources} />

      <IslandPebbles seed={stop.index + 1} radius={config.rockRadius} />

      {stop.id === 'projects' && (
        <ProjectPins
          active={active}
          selectedIndex={selectedProjectIndex}
          isMobile={isMobile}
          starTex={starTex}
          onSelectProject={onSelectProject}
        />
      )}

      {!isCoarsePointer && hovered && !active && (
        <Html position={[0, 3.85, 0]} center distanceFactor={18} zIndexRange={[10, 0]}>
          <span className="pointer-events-none whitespace-nowrap rounded-full border border-[#E8CA8A]/45 bg-[#141B2D]/92 px-2.5 py-1 font-mono text-[9.5px] tracking-[0.14em] text-[#F5EFE4] uppercase backdrop-blur-md">
            {stop.shortLabel}
          </span>
        </Html>
      )}
    </group>
  );
}

export default function Islands({
  mode,
  activeIndex,
  isMobile,
  isCoarsePointer,
  glowTex,
  starTex,
  flowerResources,
  arrivalRef,
  selectedProjectIndex,
  onSelectProject,
  onSelectStop,
}: {
  mode: 'landing' | 'journey';
  activeIndex: number;
  isMobile: boolean;
  isCoarsePointer: boolean;
  glowTex: THREE.CanvasTexture;
  starTex: THREE.CanvasTexture;
  flowerResources: FlowerResources;
  arrivalRef: RefObject<ArrivalPulse>;
  selectedProjectIndex: number;
  onSelectProject: (idx: number) => void;
  onSelectStop: (index: number) => void;
}) {
  return (
    <>
      {STOPS.map((stop) => (
        <FloatingIsland
          key={stop.id}
          stop={stop}
          config={ISLAND_CONFIGS[stop.index]}
          active={mode === 'journey' && activeIndex === stop.index}
          isMobile={isMobile}
          isCoarsePointer={isCoarsePointer}
          glowTex={glowTex}
          starTex={starTex}
          flowerResources={flowerResources}
          arrivalRef={arrivalRef}
          selectedProjectIndex={selectedProjectIndex}
          onSelectProject={onSelectProject}
          onSelect={() => onSelectStop(stop.index)}
        />
      ))}
    </>
  );
}
