import { type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Html, Line, OrbitControls, Sparkles, Stars } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { STOPS, type StopMeta } from '../data/portfolio';

export interface Scene3DProps {
  mode: 'landing' | 'journey';
  activeIndex: number;
  drawerOpen: boolean;
  resetCount: number;
  onSelectStop: (index: number) => void;
}

const GOLD_EMISSIVE = '#F5CA6F';
const CRYSTAL_AMBER = '#F2A93B';
const BRUSHED_GOLD = '#C89D54';
const COPPER_ROOF = '#7D5A3B';
const SLATE_ROOF = '#4A5568';
const SANDSTONE = '#C5B79F';
const FLAGSTONE = '#9A9288';
const ROCK_WARM = '#6B5F58';
const ROCK_DARK = '#443F42';
const MOSS = '#6A7A49';
const PINE_DARK = '#3E5D46';
const PINE_MID = '#4E7052';
const TRUNK = '#4E3B2E';

const ISLAND_POSITIONS: [number, number, number][] = [
  [8.4, -1.6, 7.6],
  [0.4, 2.8, -10.8],
  [-12.2, 1.1, 0.2],
  [-8.0, -2.0, 7.2],
  [-6.8, 2.3, -7.8],
  [7.8, 2.2, -7.4],
  [12.4, 0.9, -0.4],
];

function getIslandPos(index: number): [number, number, number] {
  return ISLAND_POSITIONS[index] ?? [0, 0, 0];
}

function SkySphere() {
  return (
    <mesh renderOrder={-10}>
      <sphereGeometry args={[240, 32, 32]} />
      <meshBasicMaterial color="#0F1A33" side={THREE.BackSide} toneMapped={false} depthWrite={false} />
    </mesh>
  );
}

function CustomStarfield() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { geometry, material } = useMemo(() => {
    const count = 2200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);

    const palette = [
      new THREE.Color('#FFFFFF'),
      new THREE.Color('#C6DAFF'),
      new THREE.Color('#F5E6B3'),
    ];

    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 60 + Math.random() * 140;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const pick = Math.random();
      const c = pick < 0.62 ? palette[0] : pick < 0.85 ? palette[1] : palette[2];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = 0.6 + Math.random() * 1.0;
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.55 + Math.random() * 1.65;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        attribute float aSpeed;
        uniform float uTime;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = aColor;
          float twinkle = 0.68 + 0.32 * sin(uTime * aSpeed + aPhase);
          vAlpha = twinkle;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (1.2 + 0.25 * twinkle);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float falloff = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(vColor, falloff * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, []);

  useEffect(() => {
    matRef.current = material;
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  return <points geometry={geometry} material={material} renderOrder={-5} />;
}

function ShootingStars() {
  const star1Ref = useRef<THREE.Group>(null);
  const star2Ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p1 = (t * 0.11) % 1;
    if (star1Ref.current) {
      const active = p1 < 0.14;
      star1Ref.current.visible = active;
      if (active) {
        const k = p1 / 0.14;
        star1Ref.current.position.set(-48 + k * 72, 34 - k * 24, -82);
      }
    }
    const p2 = ((t + 5.2) * 0.085) % 1;
    if (star2Ref.current) {
      const active = p2 < 0.12;
      star2Ref.current.visible = active;
      if (active) {
        const k = p2 / 0.12;
        star2Ref.current.position.set(44 - k * 68, 29 - k * 19, -95);
      }
    }
  });

  return (
    <group>
      <group ref={star1Ref} rotation={[0, 0, -0.32]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.14, 5.2, 6]} />
          <meshBasicMaterial
            color="#E8F0FF"
            transparent
            opacity={0.42}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
      <group ref={star2Ref} rotation={[0, 0, 0.27]}>
        <mesh rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.12, 4.6, 6]} />
          <meshBasicMaterial
            color="#F3E5AB"
            transparent
            opacity={0.36}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
    </group>
  );
}

function createDisplacedRock(radius: number, detail: number, seed: number, squashY: number) {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position as THREE.BufferAttribute;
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
      y = 0.28 + (y - 0.28) * 0.12;
      r *= 1.04;
    } else if (y < -0.5) {
      const pinch = Math.max(0.45, 1 + (y + 0.5) * 0.28);
      v.x *= pinch;
      v.z *= pinch;
      y -= Math.abs(Math.sin(dir.x * 5 + seed)) * 0.35;
    }
    const scale = r / Math.max(0.0001, v.length());
    pos.setXYZ(i, v.x * scale, y, v.z * scale);
  }
  geo.computeVertexNormals();
  return geo;
}

function CursorGlow() {
  const lightRef = useRef<THREE.PointLight>(null);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.2), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const smoothPos = useRef(new THREE.Vector3(0, 1.2, 0));

  useFrame(({ camera, pointer }, delta) => {
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.ray.intersectPlane(plane, hit)) {
      hit.x = THREE.MathUtils.clamp(hit.x, -18, 18);
      hit.z = THREE.MathUtils.clamp(hit.z, -16, 16);
      smoothPos.current.lerp(hit, Math.min(1, delta * 8));
    }
    if (lightRef.current) {
      lightRef.current.position.copy(smoothPos.current);
    }
  });

  return <pointLight ref={lightRef} color="#FFD984" intensity={2.2} distance={10} decay={2} />;
}

function AstrolabeCore() {
  const ring1 = useRef<THREE.Group>(null);
  const ring2 = useRef<THREE.Group>(null);
  const ring3 = useRef<THREE.Group>(null);
  const ring4 = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const swirlRef = useRef<THREE.InstancedMesh>(null);

  const rivets8 = useMemo(() => Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2), []);
  const rivets16 = useMemo(() => Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const swirlData = useMemo(
    () =>
      Array.from({ length: 52 }, (_, i) => ({
        angle: (i / 52) * Math.PI * 2,
        radius: 4.5 + (i % 4) * 0.42,
        y: Math.sin(i * 1.9) * 0.45,
        s: 0.04 + (i % 3) * 0.016,
      })),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ring1.current) {
      ring1.current.rotation.y = t * 0.14;
      ring1.current.rotation.x = Math.sin(t * 0.2) * 0.12 + 0.24;
    }
    if (ring2.current) {
      ring2.current.rotation.z = -t * 0.11;
      ring2.current.rotation.y = t * 0.08;
    }
    if (ring3.current) {
      ring3.current.rotation.x = t * 0.075 + 0.9;
      ring3.current.rotation.z = t * 0.095;
    }
    if (ring4.current) {
      ring4.current.rotation.y = -t * 0.04;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.35;
      coreRef.current.rotation.x = t * 0.22;
      coreRef.current.scale.setScalar(1 + Math.sin(t * 2.2) * 0.05);
    }
    if (swirlRef.current) {
      swirlData.forEach((p, i) => {
        const a = p.angle + t * 0.22;
        dummy.position.set(
          Math.cos(a) * p.radius,
          p.y + Math.sin(t * 1.3 + i) * 0.12,
          Math.sin(a) * p.radius
        );
        dummy.scale.setScalar(p.s);
        dummy.updateMatrix();
        swirlRef.current?.setMatrixAt(i, dummy.matrix);
      });
      swirlRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0.7, 0]} scale={1.55}>
      <pointLight color="#FFD278" intensity={10} distance={34} decay={1.45} />

      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.92, 0]} />
        <meshStandardMaterial
          color="#FFE8A8"
          emissive="#F5CA6F"
          emissiveIntensity={1.55}
          toneMapped={false}
          roughness={0.28}
          metalness={0.32}
          flatShading
        />
      </mesh>
      <mesh scale={1.24}>
        <icosahedronGeometry args={[0.92, 1]} />
        <meshBasicMaterial color="#F5CA6F" transparent opacity={0.11} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      <group ref={ring1}>
        <mesh castShadow receiveShadow>
          <torusGeometry args={[1.95, 0.11, 16, 72]} />
          <meshStandardMaterial color={BRUSHED_GOLD} metalness={0.85} roughness={0.28} />
        </mesh>
        {rivets8.filter((_, i) => i % 2 === 0).map((a) => (
          <mesh key={a} position={[Math.cos(a) * 1.95, Math.sin(a) * 1.95, 0]}>
            <octahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial
              color="#FFF2CC"
              emissive={GOLD_EMISSIVE}
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      <group ref={ring2}>
        <mesh rotation={[Math.PI / 2, 0.4, 0]} castShadow receiveShadow>
          <torusGeometry args={[2.55, 0.12, 16, 84]} />
          <meshStandardMaterial color={BRUSHED_GOLD} metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0.4, 0]}>
          <torusGeometry args={[2.55, 0.045, 8, 84]} />
          <meshStandardMaterial color={COPPER_ROOF} metalness={0.88} roughness={0.32} />
        </mesh>
        {[0, Math.PI].map((a) => (
          <mesh key={a} position={[Math.cos(a) * 2.55, 0, Math.sin(a) * 2.55]}>
            <cylinderGeometry args={[0.12, 0.12, 0.34, 8]} />
            <meshStandardMaterial color={COPPER_ROOF} metalness={0.85} roughness={0.28} />
          </mesh>
        ))}
      </group>

      <group ref={ring3}>
        <mesh rotation={[0.55, 0.48, 0]} castShadow receiveShadow>
          <torusGeometry args={[3.18, 0.13, 18, 92]} />
          <meshStandardMaterial color={BRUSHED_GOLD} metalness={0.85} roughness={0.28} />
        </mesh>
        {rivets8.map((a) => (
          <mesh
            key={a}
            position={[
              Math.cos(a) * 3.18,
              Math.sin(a) * 3.18 * Math.cos(0.55),
              Math.sin(a) * 3.18 * Math.sin(0.55),
            ]}
          >
            <sphereGeometry args={[0.075, 8, 8]} />
            <meshStandardMaterial color="#F7DE9C" metalness={0.9} roughness={0.22} />
          </mesh>
        ))}
      </group>

      <group ref={ring4} rotation={[0.08, 0, 0.04]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <torusGeometry args={[3.72, 0.19, 10, 96]} />
          <meshStandardMaterial color={BRUSHED_GOLD} metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.94, 0.055, 8, 96]} />
          <meshStandardMaterial color={COPPER_ROOF} metalness={0.88} roughness={0.3} />
        </mesh>
        {rivets16.map((a, idx) => (
          <mesh key={a} position={[Math.cos(a) * 3.72, 0.14, Math.sin(a) * 3.72]}>
            <boxGeometry args={[0.07, idx % 2 === 0 ? 0.12 : 0.07, 0.16]} />
            <meshStandardMaterial
              color={idx % 4 === 0 ? '#FFF2CC' : COPPER_ROOF}
              emissive={idx % 4 === 0 ? GOLD_EMISSIVE : '#000000'}
              emissiveIntensity={idx % 4 === 0 ? 1.5 : 0}
              toneMapped={idx % 4 !== 0}
              metalness={0.85}
              roughness={0.28}
            />
          </mesh>
        ))}
      </group>

      <instancedMesh ref={swirlRef} args={[undefined, undefined, swirlData.length]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#FFF2CC"
          emissive={GOLD_EMISSIVE}
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

function PineTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.06, 0.09, 0.4, 5]} />
        <meshStandardMaterial color={TRUNK} flatShading roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.36, 0.62, 6]} />
        <meshStandardMaterial color={PINE_DARK} flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.28, 0.5, 6]} />
        <meshStandardMaterial color={PINE_MID} flatShading roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.18, 0.36, 6]} />
        <meshStandardMaterial color="#4D8056" flatShading roughness={0.86} />
      </mesh>
    </group>
  );
}

function CrystalShards({
  position,
  scale = 1,
  rotation = [0, 0, 0],
  color = CRYSTAL_AMBER,
  glow = 1.3,
}: {
  position: [number, number, number];
  scale?: number;
  rotation?: [number, number, number];
  color?: string;
  glow?: number;
}) {
  return (
    <group position={position} scale={scale} rotation={rotation}>
      <mesh position={[0, 0.38, 0]} rotation={[0.06, 0.2, 0.05]}>
        <coneGeometry args={[0.2, 0.85, 5]} />
        <meshStandardMaterial
          color="#FFE3A3"
          emissive={color}
          emissiveIntensity={glow}
          toneMapped={false}
          roughness={0.22}
          flatShading
        />
      </mesh>
      <mesh position={[-0.19, 0.26, 0.08]} rotation={[0.28, 0.6, 0.45]}>
        <coneGeometry args={[0.13, 0.62, 5]} />
        <meshStandardMaterial
          color="#FFE3A3"
          emissive={color}
          emissiveIntensity={glow}
          toneMapped={false}
          flatShading
        />
      </mesh>
      <mesh position={[0.2, 0.24, -0.08]} rotation={[-0.26, 0.4, -0.4]}>
        <coneGeometry args={[0.12, 0.54, 5]} />
        <meshStandardMaterial
          color="#FFE3A3"
          emissive={color}
          emissiveIntensity={glow}
          toneMapped={false}
          flatShading
        />
      </mesh>
    </group>
  );
}

function LanternPost({
  position,
  height = 0.85,
  glow = 1.6,
}: {
  position: [number, number, number];
  height?: number;
  glow?: number;
}) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.055, height, 6]} />
        <meshStandardMaterial color={COPPER_ROOF} metalness={0.78} roughness={0.35} flatShading />
      </mesh>
      <mesh position={[0, height + 0.09, 0]}>
        <octahedronGeometry args={[0.12, 0]} />
        <meshStandardMaterial
          color="#FFF7DC"
          emissive={GOLD_EMISSIVE}
          emissiveIntensity={glow}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, height + 0.22, 0]}>
        <coneGeometry args={[0.16, 0.14, 6]} />
        <meshStandardMaterial color={BRUSHED_GOLD} metalness={0.85} roughness={0.28} flatShading />
      </mesh>
    </group>
  );
}

function StoneFlagstones({ positions }: { positions: [number, number, number][] }) {
  return (
    <group>
      {positions.map((p, i) => (
        <mesh key={i} position={p} rotation={[0, i * 0.9, 0]} receiveShadow>
          <cylinderGeometry args={[0.32 + (i % 2) * 0.08, 0.36, 0.07, 6]} />
          <meshStandardMaterial color={FLAGSTONE} roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  );
}

function StoneSteps({ position, count = 4 }: { position: [number, number, number]; count?: number }) {
  return (
    <group position={position}>
      {Array.from({ length: count }).map((_, i) => (
        <mesh key={i} position={[0, i * 0.1 + 0.05, -i * 0.22]} castShadow receiveShadow>
          <boxGeometry args={[0.82, 0.11, 0.26]} />
          <meshStandardMaterial color={FLAGSTONE} roughness={0.88} flatShading />
        </mesh>
      ))}
    </group>
  );
}

function ObservatoryLandmark({ glowBoost }: { glowBoost: number }) {
  const domeRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (domeRef.current) domeRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.35) * 0.32;
  });
  const winGlow = 1.2 * glowBoost;
  return (
    <group position={[0, 0.35, 0]}>
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.28, 1.4, 0.32, 10]} />
        <meshStandardMaterial color={FLAGSTONE} roughness={0.88} flatShading />
      </mesh>
      <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.14, 1.1, 10]} />
        <meshStandardMaterial color={SANDSTONE} roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.16, 1.12, 0.18, 10]} />
        <meshStandardMaterial color={COPPER_ROOF} metalness={0.78} roughness={0.32} flatShading />
      </mesh>

      <group ref={domeRef} position={[0, 1.48, 0]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[1.02, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={SLATE_ROOF} metalness={0.42} roughness={0.48} flatShading />
        </mesh>
        <mesh position={[0, 0.4, 0.35]} rotation={[0.45, 0, 0]}>
          <boxGeometry args={[0.36, 0.92, 0.82]} />
          <meshStandardMaterial color={COPPER_ROOF} metalness={0.75} roughness={0.32} flatShading />
        </mesh>
        <group position={[0.08, 0.62, 0.38]} rotation={[0.48, 0.18, -0.35]}>
          <mesh position={[0, 0.62, 0]} castShadow>
            <cylinderGeometry args={[0.19, 0.25, 1.4, 8]} />
            <meshStandardMaterial color={COPPER_ROOF} metalness={0.82} roughness={0.28} flatShading />
          </mesh>
          <mesh position={[0, 1.24, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.2, 8]} />
            <meshStandardMaterial color={BRUSHED_GOLD} metalness={0.88} roughness={0.24} flatShading />
          </mesh>
          <mesh position={[0, 1.36, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.05, 8]} />
            <meshStandardMaterial
              color="#FFF0C4"
              emissive={GOLD_EMISSIVE}
              emissiveIntensity={1.5 * glowBoost}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>

      {[1.55, -1.55, 3.14].map((a) => (
        <mesh
          key={a}
          position={[Math.sin(a) * 1.09, 0.84, Math.cos(a) * 1.09]}
          rotation={[0, a, 0]}
        >
          <boxGeometry args={[0.24, 0.42, 0.07]} />
          <meshStandardMaterial
            color="#FFF4CC"
            emissive={GOLD_EMISSIVE}
            emissiveIntensity={winGlow}
            toneMapped={false}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.58, 1.08]}>
        <boxGeometry args={[0.52, 0.72, 0.16]} />
        <meshStandardMaterial
          color="#FFF2CC"
          emissive={GOLD_EMISSIVE}
          emissiveIntensity={winGlow}
          toneMapped={false}
        />
      </mesh>
      <StoneSteps position={[0, -0.04, 1.72]} count={4} />
      <StoneFlagstones
        positions={[
          [0, 0.02, 2.02],
          [0.75, 0.02, 1.6],
          [-0.82, 0.02, 1.55],
        ]}
      />
      <CrystalShards position={[-1.42, 0.0, 0.95]} scale={1.15} glow={1.3 * glowBoost} />
      <PineTree position={[-1.58, 0, -0.35]} scale={0.95} />
      <PineTree position={[1.55, 0, 0.35]} scale={0.86} />
      <PineTree position={[1.22, 0, -1.08]} scale={0.78} />
      <LanternPost position={[0.82, 0, 1.48]} height={0.82} glow={1.6 * glowBoost} />
    </group>
  );
}

function PagodaLandmark({ glowBoost }: { glowBoost: number }) {
  const winGlow = 1.2 * glowBoost;
  return (
    <group position={[0, 0.35, 0]}>
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.28, 2.2]} />
        <meshStandardMaterial color={FLAGSTONE} roughness={0.88} flatShading />
      </mesh>
      <mesh position={[0, 0.65, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[1.45, 0.76, 1.28]} />
        <meshStandardMaterial color={SANDSTONE} roughness={0.78} flatShading />
      </mesh>
      <mesh position={[0, 0.56, 0.55]}>
        <boxGeometry args={[0.42, 0.54, 0.08]} />
        <meshStandardMaterial
          color="#FFF2CC"
          emissive={GOLD_EMISSIVE}
          emissiveIntensity={winGlow}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 1.18, -0.1]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.52, 0.48, 4]} />
        <meshStandardMaterial color={SLATE_ROOF} roughness={0.55} flatShading />
      </mesh>
      <mesh position={[0, 1.62, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[0.98, 0.58, 0.9]} />
        <meshStandardMaterial color={SANDSTONE} roughness={0.78} flatShading />
      </mesh>
      <mesh position={[0, 1.6, 0.36]}>
        <boxGeometry args={[0.26, 0.3, 0.06]} />
        <meshStandardMaterial
          color="#FFF2CC"
          emissive={GOLD_EMISSIVE}
          emissiveIntensity={winGlow}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 2.1, -0.1]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.12, 0.48, 4]} />
        <meshStandardMaterial color={COPPER_ROOF} metalness={0.78} roughness={0.3} flatShading />
      </mesh>
      <mesh position={[0, 2.58, -0.1]}>
        <octahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial
          color="#FFF7DC"
          emissive={GOLD_EMISSIVE}
          emissiveIntensity={1.6 * glowBoost}
          toneMapped={false}
        />
      </mesh>
      <LanternPost position={[-0.92, 0.25, 0.88]} height={0.84} glow={1.6 * glowBoost} />
      <LanternPost position={[0.92, 0.25, 0.88]} height={0.84} glow={1.6 * glowBoost} />
      <StoneSteps position={[0, 0, 1.65]} count={3} />
      <PineTree position={[-1.48, 0, -0.62]} scale={0.82} />
      <PineTree position={[1.48, 0, -0.52]} scale={0.76} />
    </group>
  );
}

function EducationLandmark({ glowBoost }: { glowBoost: number }) {
  const winGlow = 1.2 * glowBoost;
  const towers: Array<{ x: number; z: number; h: number }> = [
    { x: -0.9, z: 0.22, h: 1.65 },
    { x: 0.0, z: -0.25, h: 2.55 },
    { x: 0.9, z: 0.24, h: 1.92 },
  ];
  return (
    <group position={[0, 0.35, 0]}>
      {towers.map((t, idx) => (
        <group key={idx} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.72, t.h, 0.72]} />
            <meshStandardMaterial color={SANDSTONE} roughness={0.8} flatShading />
          </mesh>
          <mesh position={[0, t.h * 0.56, 0]} castShadow>
            <boxGeometry args={[0.8, 0.14, 0.8]} />
            <meshStandardMaterial color={COPPER_ROOF} metalness={0.78} roughness={0.3} flatShading />
          </mesh>
          <mesh position={[0, t.h + 0.12, 0]} castShadow>
            <boxGeometry args={[0.86, 0.22, 0.86]} />
            <meshStandardMaterial color={BRUSHED_GOLD} metalness={0.85} roughness={0.28} flatShading />
          </mesh>
          <mesh position={[0, t.h + 0.48, 0]} castShadow>
            <coneGeometry args={[0.46, 0.55, 4]} />
            <meshStandardMaterial color={SLATE_ROOF} flatShading roughness={0.55} />
          </mesh>
          <mesh position={[0, t.h * 0.76, 0.37]}>
            <boxGeometry args={[0.2, 0.32, 0.06]} />
            <meshStandardMaterial
              color="#FFF2CC"
              emissive={GOLD_EMISSIVE}
              emissiveIntensity={winGlow}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, t.h * 0.34, 0.37]}>
            <boxGeometry args={[0.2, 0.28, 0.06]} />
            <meshStandardMaterial
              color="#FFF2CC"
              emissive={GOLD_EMISSIVE}
              emissiveIntensity={winGlow}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
      <Float speed={2.2} floatIntensity={0.24}>
        <mesh position={[0, 3.45, -0.25]}>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial
            color="#FFF7DC"
            emissive={GOLD_EMISSIVE}
            emissiveIntensity={1.6 * glowBoost}
            toneMapped={false}
          />
        </mesh>
      </Float>
      <LanternPost position={[-1.08, 0, 1.15]} height={0.78} glow={1.6 * glowBoost} />
      <LanternPost position={[1.08, 0, 1.15]} height={0.78} glow={1.6 * glowBoost} />
      <PineTree position={[-1.5, 0, -0.65]} scale={0.78} />
      <PineTree position={[1.48, 0, -0.58]} scale={0.72} />
    </group>
  );
}

function GearWheel({
  position,
  radius,
  speed,
  teeth = 10,
}: {
  position: [number, number, number];
  radius: number;
  speed: number;
  teeth?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = clock.getElapsedTime() * speed;
  });
  return (
    <group ref={ref} position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[radius, radius * 0.16, 8, 20]} />
        <meshStandardMaterial color={BRUSHED_GOLD} metalness={0.85} roughness={0.28} flatShading />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.28, radius * 0.28, 0.22, 8]} />
        <meshStandardMaterial color={COPPER_ROOF} metalness={0.85} roughness={0.3} flatShading />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} rotation={[0, 0, (i / 4) * Math.PI]}>
          <boxGeometry args={[radius * 1.88, 0.08, 0.1]} />
          <meshStandardMaterial color={COPPER_ROOF} metalness={0.85} roughness={0.3} flatShading />
        </mesh>
      ))}
      {Array.from({ length: teeth }).map((_, i) => {
        const a = (i / teeth) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * (radius + radius * 0.18), Math.sin(a) * (radius + radius * 0.18), 0]}
            rotation={[0, 0, a]}
          >
            <boxGeometry args={[radius * 0.28, radius * 0.16, 0.18]} />
            <meshStandardMaterial color={BRUSHED_GOLD} metalness={0.85} roughness={0.26} flatShading />
          </mesh>
        );
      })}
    </group>
  );
}

function ExperienceLandmark({ glowBoost }: { glowBoost: number }) {
  const winGlow = 1.2 * glowBoost;
  return (
    <group position={[0, 0.35, 0]}>
      <mesh position={[0, 0.42, -0.15]} castShadow receiveShadow>
        <boxGeometry args={[1.95, 0.84, 1.2]} />
        <meshStandardMaterial color={SANDSTONE} roughness={0.82} flatShading />
      </mesh>
      {[-0.8, 0.8].map((x, idx) => (
        <group key={idx} position={[x, 0, -0.15]}>
          <mesh position={[0, 1.18, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.66, 2.36, 0.78]} />
            <meshStandardMaterial color={SANDSTONE} roughness={0.8} flatShading />
          </mesh>
          <mesh position={[0, 2.66, 0]} castShadow>
            <coneGeometry args={[0.56, 0.65, 4]} />
            <meshStandardMaterial color={COPPER_ROOF} metalness={0.78} roughness={0.3} flatShading />
          </mesh>
          <mesh position={[0, 1.88, 0.4]}>
            <boxGeometry args={[0.24, 0.32, 0.06]} />
            <meshStandardMaterial
              color="#FFF2CC"
              emissive={GOLD_EMISSIVE}
              emissiveIntensity={winGlow}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
      <GearWheel position={[0, 1.38, 0.34]} radius={0.74} speed={0.55} teeth={12} />
      <GearWheel position={[-0.72, 0.82, 0.62]} radius={0.38} speed={-0.95} teeth={8} />
      <GearWheel position={[0.78, 0.86, 0.62]} radius={0.42} speed={-0.8} teeth={9} />
      <CrystalShards position={[-1.42, 0, 0.78]} scale={1.15} glow={1.3 * glowBoost} />
      <PineTree position={[1.45, 0, -0.58]} scale={0.78} />
      <LanternPost position={[1.35, 0, 0.92]} height={0.82} glow={1.6 * glowBoost} />
    </group>
  );
}

function ProjectsLandmark({ glowBoost }: { glowBoost: number }) {
  const holoRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (holoRef.current) holoRef.current.rotation.y = clock.getElapsedTime() * 0.4;
  });
  return (
    <group position={[0, 0.35, 0]}>
      <CrystalShards position={[0, 0, 0]} scale={1.95} color={CRYSTAL_AMBER} glow={1.3 * glowBoost} />
      <group ref={holoRef} position={[0, 0.9, 0]}>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2;
          return (
            <group
              key={i}
              position={[Math.cos(a) * 1.32, 0, Math.sin(a) * 1.32]}
              rotation={[0, -a + Math.PI / 2, 0]}
            >
              <mesh position={[0, -0.4, 0]} castShadow>
                <boxGeometry args={[0.28, 0.95, 0.28]} />
                <meshStandardMaterial color={SLATE_ROOF} roughness={0.7} flatShading />
              </mesh>
              <mesh position={[0, 0.38, 0]}>
                <boxGeometry args={[0.78, 0.48, 0.06]} />
                <meshStandardMaterial
                  color="#7CAAD9"
                  emissive="#5B8FC9"
                  emissiveIntensity={1.5 * glowBoost}
                  toneMapped={false}
                  transparent
                  opacity={0.85}
                />
              </mesh>
            </group>
          );
        })}
      </group>
      <StoneFlagstones
        positions={[
          [0.9, 0.02, 1.05],
          [-0.95, 0.02, 0.95],
        ]}
      />
      <CrystalShards position={[-1.25, 0, 0.85]} scale={0.8} color="#7CAAD9" glow={1.3 * glowBoost} />
      <PineTree position={[1.45, 0, -0.58]} scale={0.72} />
    </group>
  );
}

function SkillsLandmark({ glowBoost }: { glowBoost: number }) {
  const prismsRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (prismsRef.current) prismsRef.current.rotation.y = clock.getElapsedTime() * 0.58;
  });
  return (
    <group position={[0, 0.35, 0]}>
      <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <torusGeometry args={[1.38, 0.1, 8, 12]} />
        <meshStandardMaterial color={FLAGSTONE} roughness={0.88} flatShading />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(a) * 1.28, 0, Math.sin(a) * 1.28]}>
            <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.16, 0.22, 1.16, 6]} />
              <meshStandardMaterial color={SANDSTONE} roughness={0.8} flatShading />
            </mesh>
            <mesh position={[0, 1.32, 0]}>
              <octahedronGeometry args={[0.15, 0]} />
              <meshStandardMaterial
                color="#FFF4CC"
                emissive={GOLD_EMISSIVE}
                emissiveIntensity={1.6 * glowBoost}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
      <group ref={prismsRef} position={[0, 1.48, 0]}>
        <mesh>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial
            color="#FFF7DC"
            emissive={GOLD_EMISSIVE}
            emissiveIntensity={1.7 * glowBoost}
            toneMapped={false}
            flatShading
          />
        </mesh>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.82, Math.sin(a * 2) * 0.2, Math.sin(a) * 0.82]}>
              <tetrahedronGeometry args={[0.22, 0]} />
              <meshStandardMaterial
                color="#9EC3E8"
                emissive="#5B8FC9"
                emissiveIntensity={1.6 * glowBoost}
                toneMapped={false}
                flatShading
              />
            </mesh>
          );
        })}
      </group>
      <PineTree position={[-1.45, 0, -0.65]} scale={0.72} />
    </group>
  );
}

function ContactLandmark({ glowBoost }: { glowBoost: number }) {
  const beamRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (beamRef.current) beamRef.current.rotation.y = clock.getElapsedTime() * 1.05;
  });
  return (
    <group position={[0, 0.35, 0]}>
      <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.76, 2.5, 10]} />
        <meshStandardMaterial color={SANDSTONE} roughness={0.76} flatShading />
      </mesh>
      {[0.5, 1.0, 1.5, 2.0].map((y, i) => {
        const a = i * 1.15;
        return (
          <mesh key={y} position={[Math.sin(a) * 0.62, y, Math.cos(a) * 0.62]}>
            <boxGeometry args={[0.42, 0.12, 0.32]} />
            <meshStandardMaterial color={COPPER_ROOF} metalness={0.75} roughness={0.32} flatShading />
          </mesh>
        );
      })}
      <mesh position={[0, 2.48, 0]}>
        <cylinderGeometry args={[0.52, 0.46, 0.16, 10]} />
        <meshStandardMaterial color={COPPER_ROOF} metalness={0.85} roughness={0.28} flatShading />
      </mesh>
      <mesh position={[0, 2.76, 0]}>
        <cylinderGeometry args={[0.4, 0.4, 0.46, 8]} />
        <meshStandardMaterial
          color="#FFF7DC"
          emissive={GOLD_EMISSIVE}
          emissiveIntensity={1.8 * glowBoost}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 3.2, 0]} castShadow>
        <coneGeometry args={[0.54, 0.5, 8]} />
        <meshStandardMaterial color={SLATE_ROOF} metalness={0.5} roughness={0.42} flatShading />
      </mesh>
      <group ref={beamRef} position={[0, 2.76, 0]}>
        <mesh position={[2.0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.78, 3.9, 14, 1, true]} />
          <meshBasicMaterial
            color="#FFE599"
            transparent
            opacity={0.07}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[-2.0, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.78, 3.9, 14, 1, true]} />
          <meshBasicMaterial
            color="#FFE599"
            transparent
            opacity={0.05}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
      <PineTree position={[-1.32, 0, 0.42]} scale={0.85} />
      <PineTree position={[1.28, 0, -0.58]} scale={0.76} />
      <LanternPost position={[1.08, 0, 0.92]} height={0.78} glow={1.6 * glowBoost} />
    </group>
  );
}

function IslandLandmark({ index, glowBoost }: { index: number; glowBoost: number }) {
  switch (index) {
    case 0:
      return <ObservatoryLandmark glowBoost={glowBoost} />;
    case 1:
      return <PagodaLandmark glowBoost={glowBoost} />;
    case 2:
      return <EducationLandmark glowBoost={glowBoost} />;
    case 3:
      return <ExperienceLandmark glowBoost={glowBoost} />;
    case 4:
      return <ProjectsLandmark glowBoost={glowBoost} />;
    case 5:
      return <SkillsLandmark glowBoost={glowBoost} />;
    case 6:
      return <ContactLandmark glowBoost={glowBoost} />;
    default:
      return null;
  }
}

function FloatingIsland({
  stop,
  position,
  active,
  onSelect,
}: {
  stop: StopMeta;
  position: [number, number, number];
  active: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const hoverLiftRef = useRef(0);
  const hoverScaleRef = useRef(1);
  const lightRef = useRef<THREE.PointLight>(null);

  const rockGeo = useMemo(() => createDisplacedRock(2.6, 1, stop.index + 1, 0.75), [stop.index]);
  const debris = useMemo(
    () => [
      { pos: [-1.75, -1.65, 1.1] as [number, number, number], s: 0.34, rot: [0.4, 0.2, 0.6] as [number, number, number] },
      { pos: [1.55, -1.95, -0.88] as [number, number, number], s: 0.28, rot: [0.2, 0.9, 0.3] as [number, number, number] },
      { pos: [0.15, -2.55, 0.45] as [number, number, number], s: 0.24, rot: [0.7, 0.4, 0.1] as [number, number, number] },
      { pos: [-0.95, -2.25, -1.15] as [number, number, number], s: 0.22, rot: [0.5, 1.1, 0.2] as [number, number, number] },
    ],
    []
  );

  useEffect(() => {
    return () => {
      if (hovered) document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerpF = Math.min(1, dt * 8);
    hoverLiftRef.current = THREE.MathUtils.lerp(hoverLiftRef.current, hovered ? 0.35 : 0, lerpF);
    hoverScaleRef.current = THREE.MathUtils.lerp(hoverScaleRef.current, hovered ? 1.07 : 1, lerpF);

    if (groupRef.current) {
      groupRef.current.position.y =
        position[1] +
        hoverLiftRef.current +
        Math.sin(clock.getElapsedTime() * 0.78 + stop.index * 1.15) * 0.16;
      groupRef.current.scale.setScalar(hoverScaleRef.current);
    }
    if (lightRef.current) {
      const targetIntensity = hovered ? 5.5 : active ? 3.5 : 0;
      lightRef.current.intensity = THREE.MathUtils.lerp(
        lightRef.current.intensity,
        targetIntensity,
        lerpF
      );
    }
  });

  const glowBoost = hovered ? 1.5 : active ? 1.2 : 1.0;

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh geometry={rockGeo} position={[0, -0.32, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={ROCK_WARM} roughness={0.92} flatShading />
      </mesh>
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.32, 2.52, 0.32, 10]} />
        <meshStandardMaterial color={MOSS} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.32, 0]} receiveShadow>
        <cylinderGeometry args={[1.95, 2.15, 0.08, 9]} />
        <meshStandardMaterial color={active || hovered ? '#768B52' : MOSS} roughness={0.9} flatShading />
      </mesh>

      {debris.map((d, i) => (
        <mesh key={i} position={d.pos} rotation={d.rot} castShadow>
          <dodecahedronGeometry args={[d.s, 0]} />
          <meshStandardMaterial color={i % 2 === 0 ? ROCK_WARM : ROCK_DARK} roughness={0.92} flatShading />
        </mesh>
      ))}

      <CrystalShards
        position={[0.45, -1.78, 1.05]}
        scale={0.78}
        rotation={[Math.PI - 0.35, 0.6, 0.2]}
        glow={1.3 * glowBoost}
      />
      <CrystalShards
        position={[-1.42, -0.68, -1.32]}
        scale={0.58}
        rotation={[0.45, 2.1, 0.85]}
        glow={1.3 * glowBoost}
      />

      <IslandLandmark index={stop.index} glowBoost={glowBoost} />

      <pointLight
        ref={lightRef}
        position={[0, 3.0, 2.6]}
        color="#FFD275"
        intensity={0}
        distance={11}
        decay={1.6}
      />

      {hovered && (
        <Html position={[0, 4.1, 0]} center distanceFactor={18} zIndexRange={[10, 0]}>
          <span className="pointer-events-none whitespace-nowrap rounded-full border border-[#E5C585]/55 bg-[#18233A]/92 px-3 py-1 font-mono text-[10px] font-medium tracking-[0.18em] text-[#F2DFB6] uppercase shadow-lg backdrop-blur-md">
            {stop.label}
          </span>
        </Html>
      )}
    </group>
  );
}

function OrbitalRibbonAndComet({ activeIndex }: { activeIndex: number }) {
  const headRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);
  const currentPos = useRef(
    new THREE.Vector3(ISLAND_POSITIONS[0][0], ISLAND_POSITIONS[0][1] + 2.8, ISLAND_POSITIONS[0][2])
  );

  const { curve, curvePoints, tubeGeo } = useMemo(() => {
    const pts = ISLAND_POSITIONS.map(([x, y, z]) => new THREE.Vector3(x, y + 0.35, z));
    const c = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.55);
    const cp = c.getPoints(160).map((v) => [v.x, v.y, v.z] as [number, number, number]);
    const tg = new THREE.TubeGeometry(c, 160, 0.045, 6, true);
    return { curve: c, curvePoints: cp, tubeGeo: tg };
  }, []);

  useFrame(({ clock }, delta) => {
    const targetU = activeIndex / STOPS.length;
    let diff = targetU - progressRef.current;
    if (diff > 0.5) diff -= 1;
    if (diff < -0.5) diff += 1;
    progressRef.current = (progressRef.current + diff * Math.min(1, delta * 1.9) + 1) % 1;

    const pt = curve.getPointAt(progressRef.current);
    const tangent = curve.getTangentAt(progressRef.current);
    const hoverY = 2.6 + Math.sin(clock.getElapsedTime() * 2.2) * 0.22;
    const goal = new THREE.Vector3(pt.x, pt.y + hoverY, pt.z);
    currentPos.current.lerp(goal, Math.min(1, delta * 6));

    if (headRef.current) {
      headRef.current.position.copy(currentPos.current);
      headRef.current.lookAt(
        currentPos.current.x + tangent.x,
        currentPos.current.y + tangent.y,
        currentPos.current.z + tangent.z
      );
    }
  });

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial
          color="#F7DA96"
          emissive="#F5CA6F"
          emissiveIntensity={1.35}
          toneMapped={false}
          transparent
          opacity={0.72}
        />
      </mesh>
      <Line
        points={curvePoints}
        color="#FFF3C4"
        lineWidth={1.2}
        dashed
        dashSize={0.65}
        gapSize={0.55}
        transparent
        opacity={0.7}
      />

      <group ref={headRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.2, 0.42, 8, 14]} />
          <meshStandardMaterial
            color="#FFF7DC"
            emissive={GOLD_EMISSIVE}
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0, -0.85]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.22, 1.55, 10]} />
          <meshBasicMaterial color={CRYSTAL_AMBER} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        <pointLight color={GOLD_EMISSIVE} intensity={3.5} distance={9} decay={1.6} />
        <Sparkles count={28} scale={[0.9, 0.9, 2.8]} position={[0, 0, -1.1]} size={2.6} speed={0.9} color="#FFE08A" />
      </group>
    </group>
  );
}

function SceneWorld({
  mode,
  activeIndex,
  drawerOpen,
  resetCount,
  onSelectStop,
}: Scene3DProps) {
  const { camera, size } = useThree();
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const parallaxRef = useRef<THREE.Group>(null);
  const isTransitioningRef = useRef(true);
  const isResetOverviewRef = useRef(false);
  const lastResetRef = useRef(resetCount);
  const desiredPos = useRef(new THREE.Vector3(0, 14, 34));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.2, 0));

  const overviewDist = useMemo(() => {
    const aspect = Math.max(0.5, size.width / Math.max(1, size.height));
    const vFovRad = THREE.MathUtils.degToRad(42);
    const hFovHalfTan = Math.tan(vFovRad / 2) * aspect;
    const distH = 17.6 / hFovHalfTan;
    const distV = 9.4 / Math.tan(vFovRad / 2);
    return THREE.MathUtils.clamp(Math.max(distH, distV, 24), 24, 44);
  }, [size.width, size.height]);

  useEffect(() => {
    if (lastResetRef.current !== resetCount) {
      lastResetRef.current = resetCount;
      isResetOverviewRef.current = true;
      isTransitioningRef.current = true;
    }
  }, [resetCount]);

  useEffect(() => {
    isResetOverviewRef.current = mode === 'landing';
    isTransitioningRef.current = true;
  }, [mode, activeIndex, drawerOpen, overviewDist]);

  useFrame(({ pointer }, delta) => {
    const dt = Math.min(delta, 0.05);

    if (parallaxRef.current) {
      const targetRx = THREE.MathUtils.clamp(pointer.y * 0.05, -0.05, 0.05);
      const targetRy = THREE.MathUtils.clamp(pointer.x * 0.08, -0.08, 0.08);
      parallaxRef.current.rotation.x = THREE.MathUtils.lerp(
        parallaxRef.current.rotation.x,
        targetRx,
        Math.min(1, dt * 4)
      );
      parallaxRef.current.rotation.y = THREE.MathUtils.lerp(
        parallaxRef.current.rotation.y,
        targetRy,
        Math.min(1, dt * 4)
      );
    }

    const controls = controlsRef.current;
    if (!controls) return;

    if (isTransitioningRef.current) {
      if (mode === 'landing' || isResetOverviewRef.current) {
        const dist = mode === 'landing' ? Math.min(54, overviewDist * 1.28) : overviewDist;
        desiredPos.current.set(0, dist * 0.44, dist * 0.9);
        desiredTarget.current.set(0, 0.1, 0);
      } else {
        const pos = getIslandPos(activeIndex);
        const radial = new THREE.Vector3(pos[0], 0, pos[2]).normalize();
        const tangent = new THREE.Vector3(-radial.z, 0, radial.x);
        const sideShift = drawerOpen ? 2.6 : 0;

        desiredPos.current.set(
          pos[0] + radial.x * 11.4 + tangent.x * sideShift,
          pos[1] + 5.1,
          pos[2] + radial.z * 11.4 + tangent.z * sideShift
        );
        desiredTarget.current.set(
          pos[0] + tangent.x * (drawerOpen ? 2.1 : 0),
          pos[1] + 1.0,
          pos[2] + tangent.z * (drawerOpen ? 2.1 : 0)
        );
      }

      const speed = Math.min(1, dt * 3.6);
      camera.position.lerp(desiredPos.current, speed);
      controls.target.lerp(desiredTarget.current, speed);
      controls.update();

      if (
        camera.position.distanceTo(desiredPos.current) < 0.08 &&
        controls.target.distanceTo(desiredTarget.current) < 0.08
      ) {
        isTransitioningRef.current = false;
      }
    }
  });

  return (
    <>
      <color attach="background" args={['#0F1A33']} />
      <SkySphere />
      <fog attach="fog" args={['#0F1A33', 65, 160]} />

      <Environment preset="night" background={false} />
      <hemisphereLight args={['#5E7CB8', '#1D263B', 0.75]} />
      <directionalLight
        castShadow
        position={[18, 22, 16]}
        intensity={2.4}
        color="#FFE8C2"
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-near={2}
        shadow-camera-far={75}
      />

      <Stars radius={110} depth={60} count={6000} factor={2.2} saturation={0.2} fade speed={0.25} />
      <CustomStarfield />
      <ShootingStars />
      <Sparkles count={70} scale={32} size={1.0} speed={0.22} color="#F3E5AB" opacity={0.45} />
      <CursorGlow />

      <group ref={parallaxRef}>
        <AstrolabeCore />
        <OrbitalRibbonAndComet activeIndex={activeIndex} />
        {STOPS.map((stop) => (
          <FloatingIsland
            key={stop.id}
            stop={stop}
            position={getIslandPos(stop.index)}
            active={mode === 'journey' && activeIndex === stop.index}
            onSelect={() => onSelectStop(stop.index)}
          />
        ))}
      </group>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.05}
        enableZoom
        minDistance={12}
        maxDistance={55}
        enableRotate
        enablePan={false}
        minPolarAngle={Math.PI * 0.15}
        maxPolarAngle={Math.PI * 0.48}
        onStart={() => {
          isTransitioningRef.current = false;
        }}
      />

      <EffectComposer>
        <Bloom mipmapBlur luminanceThreshold={1.2} intensity={0.35} radius={0.45} />
      </EffectComposer>
    </>
  );
}

export default function Scene3D(props: Scene3DProps) {
  return (
    <div className="fixed inset-0 h-screen w-screen overflow-hidden">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 15.5, 34], fov: 42, near: 0.1, far: 340 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
        className="h-full w-full"
      >
        <SceneWorld {...props} />
      </Canvas>
    </div>
  );
}
