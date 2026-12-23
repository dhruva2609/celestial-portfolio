import { type ComponentRef, type RefObject, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { PORTFOLIO, STOPS, type StopMeta } from '../data/portfolio';

export interface CameraTelemetry {
  az: number;
  alt: number;
  fov: number;
}

export interface Scene3DProps {
  mode: 'landing' | 'journey';
  activeIndex: number;
  drawerOpen: boolean;
  resetCount: number;
  lockTarget?: boolean;
  selectedProjectIndex?: number;
  onSelectStop: (index: number) => void;
  onSelectProject?: (index: number) => void;
  onTelemetry?: (telemetry: CameraTelemetry) => void;
}

const EMISSIVE_WARM = '#FFD178';
const EMISSIVE_DIM = '#F6C86E';
const MULLION_DARK = '#4B372B';
const SANDSTONE = '#BFA98E';
const SANDSTONE_SIDE = '#B6A68E';
const PILASTER = '#9F8E7A';
const CORNICE = '#3E4152';
const COPPER_BAND = '#965B3F';
const COPPER_SCOPE = '#A46F49';
const LENS_DARK = '#232634';
const DOME_SLATE = '#4A5268';
const DOME_RIB = '#2D3243';
const SLIT_TRIM = '#A6754B';
const BRASS_GEAR = '#B88B4A';
const BRASS_SPOKE = '#7B5830';
const SLATE_ROOF = '#4D5367';
const STONE_WALL = '#9A9287';
const STONE_TREAD = '#B8AFA2';
const STONE_RISER = '#6E6861';
const GRASS_MAIN = '#6A7E53';
const GRASS_LIT = '#819462';
const GRASS_SHADE = '#4E5E40';
const PINE_LIT = '#5B7A53';
const PINE_MID = '#435E45';
const PINE_DARK = '#2F4536';
const TRUNK = '#5C4332';

const ISLAND_POSITIONS: [number, number, number][] = [
  [8.6, -1.5, 7.8],
  [0.2, 2.7, -11.0],
  [-12.2, 1.0, 0.2],
  [-8.0, -1.8, 7.4],
  [-6.8, 2.1, -7.8],
  [7.8, 2.1, -7.2],
  [12.4, 0.8, -0.4],
];

const HERO_SHOTS: Array<{ dist: number; side: number; elev: number; lookY: number }> = [
  { dist: 9.8, side: 2.8, elev: 3.2, lookY: 1.2 },
  { dist: 10.2, side: -3.2, elev: 3.4, lookY: 1.3 },
  { dist: 10.8, side: 3.3, elev: 3.7, lookY: 1.5 },
  { dist: 10.0, side: -2.9, elev: 3.2, lookY: 1.25 },
  { dist: 10.4, side: 3.0, elev: 3.3, lookY: 1.5 },
  { dist: 10.6, side: -3.0, elev: 3.4, lookY: 1.4 },
  { dist: 11.4, side: 3.6, elev: 3.8, lookY: 1.65 },
];

const PIN_LAYOUT: Array<{
  star: [number, number, number];
  stemTop: [number, number, number];
  shortName: string;
  tag: string;
}> = [
  { star: [-1.85, 2.75, 1.15], stemTop: [-3.5, 2.85, 1.25], shortName: "Udaan'26", tag: 'Full Stack' },
  { star: [-1.45, 3.6, 0.35], stemTop: [-1.15, 4.7, 0.25], shortName: "KnowHow'26", tag: '55k+ Requests' },
  { star: [1.05, 3.35, -0.35], stemTop: [1.55, 4.15, -0.4], shortName: 'Bhargavi Portfolio', tag: '3D Archive' },
  { star: [1.95, 2.45, 0.85], stemTop: [3.35, 2.75, 0.9], shortName: 'Manga Reader', tag: 'CDN Proxy' },
];

type ArrivalPulse = { index: number; time: number };

function getIslandPos(index: number): [number, number, number] {
  return ISLAND_POSITIONS[index] ?? [0, 0, 0];
}

function createSharedGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 2, 128, 128, 124);
    grad.addColorStop(0.0, 'rgba(255, 209, 120, 1.0)');
    grad.addColorStop(0.35, 'rgba(184, 139, 74, 0.48)');
    grad.addColorStop(0.7, 'rgba(184, 139, 74, 0.12)');
    grad.addColorStop(1.0, 'rgba(13, 17, 34, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createAuraTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
    grad.addColorStop(0.0, 'rgba(92, 86, 148, 0.95)');
    grad.addColorStop(0.45, 'rgba(46, 45, 85, 0.65)');
    grad.addColorStop(1.0, 'rgba(13, 17, 34, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createStarBurstTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 1, 64, 64, 42);
    grad.addColorStop(0.0, 'rgba(255, 240, 191, 1.0)');
    grad.addColorStop(0.35, 'rgba(242, 214, 155, 0.55)');
    grad.addColorStop(1.0, 'rgba(13, 17, 34, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = 'rgba(255, 244, 210, 0.95)';
    ctx.beginPath();
    ctx.moveTo(64, 8);
    ctx.lineTo(71, 57);
    ctx.lineTo(120, 64);
    ctx.lineTo(71, 71);
    ctx.lineTo(64, 120);
    ctx.lineTo(57, 71);
    ctx.lineTo(8, 64);
    ctx.lineTo(57, 57);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createFacetedClayRock(radius: number, detail: number, seed: number, squashY: number) {
  const base = new THREE.IcosahedronGeometry(radius, detail);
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
  const cLit = new THREE.Color('#9C6D55');
  const cMid = new THREE.Color('#6F4B3B');
  const cDeep = new THREE.Color('#3B2D28');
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

function SkyDome() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        toneMapped: false,
        uniforms: {
          uVoid: { value: new THREE.Color('#0D1122') },
          uHorizonL: { value: new THREE.Color('#111528') },
          uHorizonR: { value: new THREE.Color('#191832') },
          uMid: { value: new THREE.Color('#242746') },
          uPlum: { value: new THREE.Color('#2A274A') },
        },
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uVoid;
          uniform vec3 uHorizonL;
          uniform vec3 uHorizonR;
          uniform vec3 uMid;
          uniform vec3 uPlum;
          varying vec3 vDir;
          void main() {
            float y = vDir.y;
            vec3 horizon = mix(uHorizonL, uHorizonR, smoothstep(-0.8, 0.8, vDir.x));
            float upperBand = smoothstep(0.05, 0.72, y);
            float centerGlow = exp(-pow(vDir.y - 0.08, 2.0) * 6.5) * exp(-pow(vDir.x, 2.0) * 1.4);
            vec3 base = mix(horizon, uVoid, upperBand);
            vec3 twilight = mix(uMid, uPlum, smoothstep(-0.3, 0.45, vDir.x));
            vec3 col = mix(base, twilight, clamp(centerGlow * 0.78, 0.0, 0.78));
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    []
  );

  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  return (
    <mesh renderOrder={-10} material={material}>
      <sphereGeometry args={[240, 32, 32]} />
    </mesh>
  );
}

function TwilightAura({ auraTex }: { auraTex: THREE.CanvasTexture }) {
  const spriteRef = useRef<THREE.Sprite>(null);
  const camDir = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera }) => {
    if (!spriteRef.current) return;
    camDir.set(0, 0.8, 0).sub(camera.position).normalize();
    spriteRef.current.position.set(camDir.x * 9, 1.0 + camDir.y * 9, camDir.z * 9);
  });

  return (
    <sprite ref={spriteRef} scale={[44, 30, 1]} renderOrder={-3}>
      <spriteMaterial
        map={auraTex}
        transparent
        opacity={0.18}
        depthWrite={false}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
      />
    </sprite>
  );
}

function RoundStarfield({ isMobile }: { isMobile: boolean }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { geometry, material } = useMemo(() => {
    const count = isMobile ? 950 : 2200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);

    const palette = [
      new THREE.Color('#F5F3EC'),
      new THREE.Color('#BFD4FF'),
      new THREE.Color('#F2D9A0'),
    ];

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 65 + Math.random() * 140;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const pick = Math.random();
      const c = pick < 0.62 ? palette[0] : pick < 0.84 ? palette[1] : palette[2];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = 0.7 + Math.random() * 1.15;
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.45 + Math.random() * 1.4;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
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
          float twinkle = 0.65 + 0.35 * sin(uTime * aSpeed + aPhase);
          vAlpha = twinkle;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (1.25 + 0.28 * twinkle);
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
  }, [isMobile]);

  useEffect(() => {
    matRef.current = material;
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.getElapsedTime();
  });

  return <points geometry={geometry} material={material} renderOrder={-5} />;
}

function DiagonalShootingStar({ glowTex }: { glowTex: THREE.CanvasTexture }) {
  const groupRef = useRef<THREE.Group>(null);

  const tailGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(11, 0.22);
    geo.translate(5.5, 0, 0);
    return geo;
  }, []);

  const tailMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          void main() {
            float fadeX = pow(1.0 - vUv.x, 1.85);
            float fadeY = 1.0 - abs(vUv.y - 0.5) * 2.0;
            vec3 col = mix(vec3(0.92, 0.95, 1.0), vec3(0.28, 0.34, 0.65), vUv.x);
            gl_FragColor = vec4(col, fadeX * fadeY * 0.72);
          }
        `,
      }),
    []
  );

  useEffect(() => {
    return () => {
      tailGeo.dispose();
      tailMat.dispose();
    };
  }, [tailGeo, tailMat]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const cycle = (clock.getElapsedTime() * 0.085) % 1;
    const active = cycle < 0.16;
    groupRef.current.visible = active;
    if (active) {
      const k = cycle / 0.16;
      groupRef.current.position.set(-22 - k * 28, 28 - k * 14, -72);
    }
  });

  return (
    <group ref={groupRef} rotation={[0, 0, 0.44]}>
      <mesh geometry={tailGeo} material={tailMat} />
      <sprite scale={[2.4, 2.4, 1]}>
        <spriteMaterial
          map={glowTex}
          color="#EAF3FF"
          transparent
          opacity={0.9}
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  );
}

function ForegroundConstellation({ starTex }: { starTex: THREE.CanvasTexture }) {
  const pts = useMemo(
    () => [
      new THREE.Vector3(-23, -1.5, 4),
      new THREE.Vector3(-19.5, -5.2, 6),
      new THREE.Vector3(-14.2, -4.6, 8),
      new THREE.Vector3(-9.2, -7.8, 9),
      new THREE.Vector3(-4.8, -5.8, 10.5),
    ],
    []
  );

  const lineObj = useMemo(() => {
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineDashedMaterial({
      color: '#C9AD78',
      dashSize: 0.35,
      gapSize: 0.28,
      transparent: true,
      opacity: 0.55,
    });
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances();
    return line;
  }, [pts]);

  useEffect(() => {
    return () => {
      lineObj.geometry.dispose();
      (lineObj.material as THREE.Material).dispose();
    };
  }, [lineObj]);

  return (
    <group>
      <primitive object={lineObj} />
      {pts.map((p, i) => (
        <sprite key={i} position={[p.x, p.y, p.z]} scale={[i === 1 || i === 3 ? 1.5 : 1.0, i === 1 || i === 3 ? 1.5 : 1.0, 1]}>
          <spriteMaterial
            map={starTex}
            color="#FFF0BF"
            transparent
            opacity={0.9}
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
    </group>
  );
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
          <torusGeometry args={[radius, radius * 0.16, 8, 22]} />
          <meshStandardMaterial color={BRASS_GEAR} metalness={0.65} roughness={0.35} flatShading />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius * 0.28, radius * 0.28, 0.18, 8]} />
          <meshStandardMaterial color={BRASS_SPOKE} metalness={0.65} roughness={0.35} flatShading />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation={[0, 0, (i / 4) * Math.PI]}>
            <boxGeometry args={[radius * 1.86, 0.08, 0.09]} />
            <meshStandardMaterial color={BRASS_SPOKE} metalness={0.65} roughness={0.35} flatShading />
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
              <meshStandardMaterial color={BRASS_GEAR} metalness={0.65} roughness={0.35} flatShading />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function CurvedStoneStairs() {
  return (
    <group position={[0.15, -0.02, 1.38]}>
      {Array.from({ length: 7 }).map((_, i) => {
        const angle = i * 0.14;
        const x = Math.sin(angle) * 0.45;
        const z = i * 0.22;
        const y = -i * 0.075;
        return (
          <group key={i} position={[x, y, z]} rotation={[0, angle, 0]}>
            <mesh castShadow receiveShadow position={[0, 0, 0]}>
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
  );
}

function MullionedWindow({
  position,
  rotation = [0, 0, 0],
  width = 0.26,
  height = 0.4,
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
          emissiveIntensity={1.4}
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
      <sprite position={[0, 0, 0.12]} scale={[0.95, 1.05, 1]}>
        <spriteMaterial
          map={glowTex}
          transparent
          opacity={0.42}
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  );
}

function HeroObservatoryLandmark({ glowTex }: { glowTex: THREE.CanvasTexture }) {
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
        <meshStandardMaterial color={COPPER_BAND} metalness={0.65} roughness={0.35} flatShading />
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
          <meshStandardMaterial color={SLIT_TRIM} metalness={0.62} roughness={0.36} flatShading />
        </mesh>
        <group position={[0.04, 0.72, 0.42]} rotation={[0.56, 0.14, -0.26]}>
          <mesh position={[0, 0.62, 0]} castShadow>
            <cylinderGeometry args={[0.19, 0.27, 1.48, 10]} />
            <meshStandardMaterial color={COPPER_SCOPE} metalness={0.68} roughness={0.32} flatShading />
          </mesh>
          <mesh position={[0, 1.32, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.16, 10]} />
            <meshStandardMaterial color={LENS_DARK} metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.32, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.1, 10]} />
            <meshStandardMaterial color={BRASS_GEAR} metalness={0.68} roughness={0.32} />
          </mesh>
        </group>
      </group>

      <group position={[1.28, 0.48, 0.2]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.78, 0.68, 0.86]} />
          <meshStandardMaterial color={SANDSTONE_SIDE} roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 0.48, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.72, 0.42, 4]} />
          <meshStandardMaterial color={COPPER_BAND} metalness={0.62} roughness={0.36} flatShading />
        </mesh>
        <MullionedWindow position={[0.4, 0.02, 0]} rotation={[0, Math.PI / 2, 0]} glowTex={glowTex} />
      </group>

      <group position={[-1.18, 0.56, 0.16]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.86, 0.78]} />
          <meshStandardMaterial color={SANDSTONE_SIDE} roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 0.56, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.64, 0.42, 4]} />
          <meshStandardMaterial color={COPPER_BAND} metalness={0.62} roughness={0.36} flatShading />
        </mesh>
        <MullionedWindow position={[-0.37, 0.06, 0]} rotation={[0, -Math.PI / 2, 0]} glowTex={glowTex} />
      </group>

      <group position={[0, 0.64, 1.22]}>
        <mesh>
          <boxGeometry args={[0.48, 0.64, 0.1]} />
          <meshStandardMaterial
            color={EMISSIVE_WARM}
            emissive={EMISSIVE_WARM}
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.1, 10, 1, false, 0, Math.PI]} />
          <meshStandardMaterial
            color={EMISSIVE_WARM}
            emissive={EMISSIVE_WARM}
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.08, 0.06]}>
          <boxGeometry args={[0.04, 0.68, 0.03]} />
          <meshStandardMaterial color={MULLION_DARK} roughness={0.9} />
        </mesh>
        <sprite position={[0, 0.1, 0.2]} scale={[1.65, 1.65, 1]}>
          <spriteMaterial
            map={glowTex}
            transparent
            opacity={0.58}
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      </group>

      <MullionedWindow position={[-0.78, 0.92, 0.96]} rotation={[0, -0.68, 0]} glowTex={glowTex} />
      <MullionedWindow position={[0.78, 0.92, 0.96]} rotation={[0, 0.68, 0]} glowTex={glowTex} />

      <CurvedStoneStairs />

      <BrassGear position={[-1.08, 0.24, 1.56]} rotation={[0.15, 0.25, 0]} radius={0.44} speed={0.45} teeth={10} />
      <BrassGear position={[-1.62, 0.05, 1.24]} rotation={[0.15, 0.35, 0]} radius={0.28} speed={-0.75} teeth={8} />
      <BrassGear position={[-0.95, -0.78, 1.9]} rotation={[0.45, 0.15, 0]} radius={0.34} speed={0.5} teeth={9} />

      <PineTree position={[-1.92, 0, -0.45]} scale={0.92} />
      <PineTree position={[-1.55, 0, -1.2]} scale={0.78} />
      <PineTree position={[1.88, 0, -0.45]} scale={0.9} />
      <PineTree position={[1.5, 0, 1.05]} scale={0.76} />
      <PineTree position={[1.18, 0, -1.35]} scale={0.74} />
    </group>
  );
}

function SideShrineLandmark({ variant, glowTex }: { variant: number; glowTex: THREE.CanvasTexture }) {
  return (
    <group position={[0, 0.34, 0]}>
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.95, 0.28, 1.85]} />
        <meshStandardMaterial color={STONE_WALL} roughness={0.9} flatShading />
      </mesh>
      {variant % 2 === 0 ? (
        <>
          <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.38, 0.86, 1.2]} />
            <meshStandardMaterial color={SANDSTONE_SIDE} roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0, 1.32, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.28, 0.56, 4]} />
            <meshStandardMaterial color={SLATE_ROOF} roughness={0.75} flatShading />
          </mesh>
          <MullionedWindow position={[0, 0.62, 0.62]} width={0.32} height={0.44} glowTex={glowTex} />
          <MullionedWindow position={[-0.4, 0.66, 0.62]} width={0.18} height={0.28} glowTex={glowTex} />
          <MullionedWindow position={[0.4, 0.66, 0.62]} width={0.18} height={0.28} glowTex={glowTex} />
        </>
      ) : (
        <>
          <mesh position={[-0.48, 0.82, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.14, 0.16, 1.15, 6]} />
            <meshStandardMaterial color={SANDSTONE_SIDE} roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0.48, 0.82, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.14, 0.16, 1.15, 6]} />
            <meshStandardMaterial color={SANDSTONE_SIDE} roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0, 0.72, -0.1]} castShadow receiveShadow>
            <boxGeometry args={[0.82, 0.92, 0.78]} />
            <meshStandardMaterial color={SANDSTONE} roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0, 1.48, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.18, 0.48, 4]} />
            <meshStandardMaterial color={SLATE_ROOF} roughness={0.75} flatShading />
          </mesh>
          <MullionedWindow position={[0, 0.66, 0.31]} width={0.28} height={0.4} glowTex={glowTex} />
        </>
      )}
      {variant === 3 && (
        <BrassGear position={[0.88, 0.62, 0.56]} radius={0.34} speed={0.65} teeth={9} />
      )}
      {variant === 5 && (
        <Float speed={2.1} floatIntensity={0.2}>
          <mesh position={[0, 1.98, 0]}>
            <octahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial
              color={EMISSIVE_DIM}
              emissive={EMISSIVE_WARM}
              emissiveIntensity={1.35}
              toneMapped={false}
            />
          </mesh>
        </Float>
      )}
      <PineTree position={[-1.32, 0, -0.35]} scale={0.76} />
      <PineTree position={[1.34, 0, 0.25]} scale={0.72} />
      <PineTree position={[-1.08, 0, 0.85]} scale={0.62} />
    </group>
  );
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
              opacity={isSelected ? 0.9 : 0.72}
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
                {!isMobile && (
                  <span className="ml-1 text-[#A6ACBC]">— {pin.tag}</span>
                )}
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

function FloatingIsland({
  stop,
  position,
  active,
  isMobile,
  isCoarsePointer,
  glowTex,
  starTex,
  arrivalRef,
  selectedProjectIndex,
  onSelectProject,
  onSelect,
}: {
  stop: StopMeta;
  position: [number, number, number];
  active: boolean;
  isMobile: boolean;
  isCoarsePointer: boolean;
  glowTex: THREE.CanvasTexture;
  starTex: THREE.CanvasTexture;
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

  const isHero = stop.id === 'projects' || stop.id === 'home';
  const rockGeo = useMemo(
    () => createFacetedClayRock(isHero ? 2.75 : 2.35, 1, stop.index + 1, 0.78),
    [isHero, stop.index]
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
        position[1] +
        liftRef.current +
        Math.sin(clock.getElapsedTime() * 0.7 + stop.index * 1.15) * 0.14;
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

  return (
    <group
      ref={groupRef}
      position={position}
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
          color="#F2D69B"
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
        <cylinderGeometry args={[isHero ? 2.48 : 2.12, isHero ? 2.66 : 2.28, 0.3, 12]} />
        <meshStandardMaterial color={GRASS_SHADE} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.31, 0]} receiveShadow>
        <cylinderGeometry args={[isHero ? 2.18 : 1.88, isHero ? 2.4 : 2.04, 0.08, 12]} />
        <meshStandardMaterial color={active || hovered ? GRASS_LIT : GRASS_MAIN} roughness={0.88} flatShading />
      </mesh>

      {isHero ? (
        <HeroObservatoryLandmark glowTex={glowTex} />
      ) : (
        <SideShrineLandmark variant={stop.index} glowTex={glowTex} />
      )}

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
        <Html position={[0, 3.8, 0]} center distanceFactor={18} zIndexRange={[10, 0]}>
          <span className="pointer-events-none whitespace-nowrap rounded-full border border-[#E8CA8A]/45 bg-[#181F33]/92 px-2.5 py-1 font-mono text-[9.5px] tracking-[0.14em] text-[#F5EFE4] uppercase backdrop-blur-md">
            {stop.shortLabel}
          </span>
        </Html>
      )}
    </group>
  );
}

function MultiTiltOrbits({
  activeIndex,
  glowTex,
  arrivalRef,
}: {
  activeIndex: number;
  glowTex: THREE.CanvasTexture;
  arrivalRef: RefObject<ArrivalPulse>;
}) {
  const moon1Ref = useRef<THREE.Group>(null);
  const moon2Ref = useRef<THREE.Group>(null);
  const moon3Ref = useRef<THREE.Group>(null);
  const cometRef = useRef<THREE.Group>(null);
  const uFromRef = useRef(activeIndex / STOPS.length);
  const uDeltaRef = useRef(0);
  const uCurrentRef = useRef(activeIndex / STOPS.length);
  const travelRef = useRef({ active: false, time: 0, duration: 1.05 });
  const prevIdxRef = useRef(activeIndex);

  const { curve, mainTubeGeo } = useMemo(() => {
    const pts = ISLAND_POSITIONS.map(([x, y, z]) => new THREE.Vector3(x, y + 0.35, z));
    const c = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.55);
    const tg = new THREE.TubeGeometry(c, 128, 0.032, 6, true);
    return { curve: c, mainTubeGeo: tg };
  }, []);

  useEffect(() => {
    return () => mainTubeGeo.dispose();
  }, [mainTubeGeo]);

  useEffect(() => {
    if (prevIdxRef.current !== activeIndex) {
      prevIdxRef.current = activeIndex;
      const targetU = activeIndex / STOPS.length;
      let diff = targetU - uCurrentRef.current;
      if (diff > 0.5) diff -= 1;
      if (diff < -0.5) diff += 1;
      uFromRef.current = uCurrentRef.current;
      uDeltaRef.current = diff;
      travelRef.current.active = true;
      travelRef.current.time = 0;
    }
  }, [activeIndex]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (moon1Ref.current) {
      const a = t * 0.16;
      moon1Ref.current.position.set(Math.cos(a) * 14.5, Math.sin(a) * 2.2, Math.sin(a) * 14.5);
    }
    if (moon2Ref.current) {
      const a = -t * 0.11 + 2.1;
      moon2Ref.current.position.set(Math.cos(a) * 12.2, Math.sin(a) * 4.1, Math.sin(a) * 12.2);
    }
    if (moon3Ref.current) {
      const a = t * 0.22 + 4.2;
      moon3Ref.current.position.set(Math.cos(a) * 10.6, Math.cos(a) * 1.4, Math.sin(a) * 10.6);
    }

    if (travelRef.current.active) {
      travelRef.current.time += dt;
      const raw = Math.min(1, travelRef.current.time / travelRef.current.duration);
      const eased = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      uCurrentRef.current = (uFromRef.current + uDeltaRef.current * eased + 10) % 1;
      if (raw >= 1) {
        travelRef.current.active = false;
        arrivalRef.current.index = activeIndex;
        arrivalRef.current.time = 0;
      }
    }

    if (cometRef.current) {
      const pt = curve.getPointAt(uCurrentRef.current);
      const lift = travelRef.current.active
        ? Math.sin(Math.min(1, travelRef.current.time / travelRef.current.duration) * Math.PI) * 1.8
        : 0;
      cometRef.current.position.set(pt.x, pt.y + 1.8 + lift, pt.z);
    }
  });

  return (
    <group>
      <mesh geometry={mainTubeGeo}>
        <meshBasicMaterial color="#C8A870" transparent opacity={0.42} depthWrite={false} />
      </mesh>

      <mesh rotation={[Math.PI / 2 - 0.16, 0.12, 0.08]}>
        <torusGeometry args={[14.5, 0.032, 8, 96]} />
        <meshBasicMaterial color="#F2D69B" transparent opacity={0.34} depthWrite={false} />
      </mesh>

      <mesh rotation={[Math.PI / 2 + 0.34, -0.18, 0.22]}>
        <torusGeometry args={[12.2, 0.025, 8, 96]} />
        <meshBasicMaterial color="#C8A870" transparent opacity={0.28} depthWrite={false} />
      </mesh>

      <mesh rotation={[Math.PI / 2 - 0.1, 0.08, -0.14]}>
        <torusGeometry args={[10.6, 0.022, 8, 84]} />
        <meshBasicMaterial color="#6D5B42" transparent opacity={0.36} depthWrite={false} />
      </mesh>

      <group ref={moon1Ref}>
        <mesh>
          <dodecahedronGeometry args={[0.38, 1]} />
          <meshStandardMaterial color="#BFA78A" roughness={0.85} flatShading />
        </mesh>
        <mesh rotation={[Math.PI / 2 - 0.45, 0.2, 0]}>
          <ringGeometry args={[0.52, 0.72, 24]} />
          <meshBasicMaterial color="#DCD0B8" side={THREE.DoubleSide} transparent opacity={0.62} />
        </mesh>
      </group>

      <group ref={moon2Ref}>
        <mesh>
          <dodecahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial color="#6E748B" roughness={0.88} flatShading />
        </mesh>
      </group>

      <group ref={moon3Ref}>
        <mesh>
          <dodecahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial color="#DCD0B8" roughness={0.85} flatShading />
        </mesh>
      </group>

      <group ref={cometRef}>
        <mesh>
          <octahedronGeometry args={[0.18, 0]} />
          <meshBasicMaterial color="#FFF0BF" toneMapped={false} />
        </mesh>
        <sprite scale={[1.6, 1.6, 1]}>
          <spriteMaterial
            map={glowTex}
            transparent
            opacity={0.78}
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      </group>
    </group>
  );
}

function SceneWorld({
  mode,
  activeIndex,
  drawerOpen,
  resetCount,
  lockTarget = true,
  selectedProjectIndex,
  skyResetCount,
  isMobile,
  onSelectStop,
  onSelectProject,
  onTelemetry,
}: Scene3DProps & { skyResetCount: number; isMobile: boolean }) {
  const { camera, size } = useThree();
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const parallaxRef = useRef<THREE.Group>(null);
  const arrivalRef = useRef<ArrivalPulse>({ index: -1, time: 10 });
  const isTransitioningRef = useRef(true);
  const telemetryClockRef = useRef(0);
  const [internalProjectIdx, setInternalProjectIdx] = useState(0);
  const activeProjectIdx = selectedProjectIndex ?? internalProjectIdx;

  const glowTex = useMemo(() => createSharedGlowTexture(), []);
  const auraTex = useMemo(() => createAuraTexture(), []);
  const starTex = useMemo(() => createStarBurstTexture(), []);

  useEffect(() => {
    return () => {
      glowTex.dispose();
      auraTex.dispose();
      starTex.dispose();
    };
  }, [glowTex, auraTex, starTex]);

  const isCoarsePointer = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
    []
  );
  const isPortrait = size.height > size.width;

  const startCamRef = useRef(new THREE.Vector3(0, 15.5, 34));
  const midArcRef = useRef(new THREE.Vector3(0, 18, 22));
  const endCamRef = useRef(new THREE.Vector3(0, 14, 34));
  const startTargetRef = useRef(new THREE.Vector3(0, 0.2, 0));
  const endTargetRef = useRef(new THREE.Vector3(0, 0.2, 0));
  const animRef = useRef({ time: 0, duration: 1.05 });

  const lastResetRef = useRef(resetCount);
  const lastSkyResetRef = useRef(skyResetCount);
  const prevModeRef = useRef(mode);
  const prevIndexRef = useRef(activeIndex);
  const prevDrawerRef = useRef(drawerOpen);
  const prevLockRef = useRef(lockTarget);
  const didInitRef = useRef(false);

  const overviewDist = useMemo(() => {
    const aspect = Math.max(0.42, size.width / Math.max(1, size.height));
    const vFovRad = THREE.MathUtils.degToRad(42);
    const hFovHalfTan = Math.tan(vFovRad / 2) * aspect;
    const distH = 16.8 / hFovHalfTan;
    const distV = 10.2 / Math.tan(vFovRad / 2);
    const cap = isPortrait ? 78 : 48;
    return THREE.MathUtils.clamp(Math.max(distH, distV, 24), 24, cap);
  }, [size.width, size.height, isPortrait]);

  const computeAndStartTransition = (toOverview: boolean) => {
    const controls = controlsRef.current;
    startCamRef.current.copy(camera.position);
    if (controls) {
      startTargetRef.current.copy(controls.target);
    } else {
      startTargetRef.current.set(0, 0.1, 0);
    }

    if (toOverview) {
      const dist = mode === 'landing' ? Math.min(isPortrait ? 80 : 54, overviewDist * 1.1) : overviewDist;
      const targetY = mode === 'landing' && isPortrait ? -4.0 : 0.1;
      endCamRef.current.set(0, dist * (isPortrait ? 0.52 : 0.4), dist * 0.88);
      endTargetRef.current.set(0, targetY, 0);
    } else {
      const pos = getIslandPos(activeIndex);
      const shot = HERO_SHOTS[activeIndex] ?? HERO_SHOTS[0];
      const outward = new THREE.Vector3(pos[0], 0, pos[2]).normalize();
      const tangent = new THREE.Vector3(-outward.z, 0, outward.x);

      const camPos = new THREE.Vector3(
        pos[0] + outward.x * shot.dist + tangent.x * shot.side,
        pos[1] + shot.elev,
        pos[2] + outward.z * shot.dist + tangent.z * shot.side
      );

      const target = new THREE.Vector3(pos[0], pos[1] + shot.lookY, pos[2]);
      if (drawerOpen) {
        if (isPortrait) {
          target.y -= 1.45;
        } else {
          const forward = new THREE.Vector3().subVectors(target, camPos).normalize();
          const camRight = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
          target.addScaledVector(camRight, 2.25);
          camPos.addScaledVector(camRight, 0.85);
        }
      }

      endCamRef.current.copy(camPos);
      endTargetRef.current.copy(target);
    }

    const chord = startCamRef.current.distanceTo(endCamRef.current);
    midArcRef.current.addVectors(startCamRef.current, endCamRef.current).multiplyScalar(0.5);
    const outMid = new THREE.Vector3(midArcRef.current.x, 0, midArcRef.current.z);
    if (outMid.lengthSq() > 0.01) outMid.normalize();
    midArcRef.current.y += THREE.MathUtils.clamp(chord * 0.25, 2.2, 7.6);
    midArcRef.current.addScaledVector(outMid, THREE.MathUtils.clamp(chord * 0.12, 0.8, 3.8));

    animRef.current.time = 0;
    animRef.current.duration = toOverview ? 0.95 : 1.05;
    isTransitioningRef.current = true;
  };

  useEffect(() => {
    if (!didInitRef.current) {
      didInitRef.current = true;
      computeAndStartTransition(mode === 'landing' || !lockTarget);
      return;
    }

    if (lastResetRef.current !== resetCount) {
      lastResetRef.current = resetCount;
      computeAndStartTransition(true);
      return;
    }

    if (lastSkyResetRef.current !== skyResetCount) {
      lastSkyResetRef.current = skyResetCount;
      computeAndStartTransition(true);
      return;
    }

    const modeChanged = prevModeRef.current !== mode;
    const indexChanged = prevIndexRef.current !== activeIndex;
    const drawerClosed = prevDrawerRef.current && !drawerOpen;
    const drawerOpened = !prevDrawerRef.current && drawerOpen;
    const lockChanged = prevLockRef.current !== lockTarget;

    prevModeRef.current = mode;
    prevIndexRef.current = activeIndex;
    prevDrawerRef.current = drawerOpen;
    prevLockRef.current = lockTarget;

    if (modeChanged && mode === 'landing') {
      computeAndStartTransition(true);
    } else if (lockChanged && !lockTarget && mode === 'journey') {
      computeAndStartTransition(true);
    } else if (lockChanged && lockTarget && mode === 'journey') {
      computeAndStartTransition(false);
    } else if (drawerClosed && mode === 'journey') {
      computeAndStartTransition(true);
    } else if (modeChanged || indexChanged || drawerOpened) {
      computeAndStartTransition(!lockTarget);
    }
  }, [mode, activeIndex, drawerOpen, resetCount, skyResetCount, lockTarget]);

  useFrame(({ pointer, clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    arrivalRef.current.time += dt;

    if (parallaxRef.current && !isCoarsePointer) {
      const targetRx = THREE.MathUtils.clamp(pointer.y * 0.035, -0.035, 0.035);
      const targetRy = THREE.MathUtils.clamp(pointer.x * 0.055, -0.055, 0.055);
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
    if (controls && isTransitioningRef.current) {
      animRef.current.time += dt;
      const raw = Math.min(1, animRef.current.time / animRef.current.duration);
      const e = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      const inv = 1 - e;

      camera.position.set(
        inv * inv * startCamRef.current.x + 2 * inv * e * midArcRef.current.x + e * e * endCamRef.current.x,
        inv * inv * startCamRef.current.y + 2 * inv * e * midArcRef.current.y + e * e * endCamRef.current.y,
        inv * inv * startCamRef.current.z + 2 * inv * e * midArcRef.current.z + e * e * endCamRef.current.z
      );
      controls.target.lerpVectors(startTargetRef.current, endTargetRef.current, e);
      controls.update();

      if (
        raw >= 1 ||
        (camera.position.distanceTo(endCamRef.current) < 0.06 &&
          controls.target.distanceTo(endTargetRef.current) < 0.06)
      ) {
        isTransitioningRef.current = false;
      }
    }

    if (onTelemetry && controls) {
      const now = clock.getElapsedTime();
      if (now - telemetryClockRef.current >= 0.12) {
        telemetryClockRef.current = now;
        const dx = camera.position.x - controls.target.x;
        const dy = camera.position.y - controls.target.y;
        const dz = camera.position.z - controls.target.z;
        const horiz = Math.sqrt(dx * dx + dz * dz);
        const az = ((THREE.MathUtils.radToDeg(Math.atan2(dx, dz)) % 360) + 360) % 360;
        const alt = THREE.MathUtils.radToDeg(Math.atan2(dy, Math.max(0.001, horiz)));
        const fov = camera instanceof THREE.PerspectiveCamera ? camera.fov : 42;
        onTelemetry({ az, alt, fov });
      }
    }
  });

  const handleSelectProject = (idx: number) => {
    setInternalProjectIdx(idx);
    onSelectProject?.(idx);
  };

  return (
    <>
      <color attach="background" args={['#0D1122']} />
      <SkyDome />
      <TwilightAura auraTex={auraTex} />
      <fog attach="fog" args={['#111528', 80, 195]} />

      <Environment preset="night" background={false} />
      <hemisphereLight args={['#8C9CE0', '#2E242B', 0.85]} />
      <directionalLight
        castShadow={!isMobile}
        position={[-16, 22, 16]}
        intensity={2.1}
        color="#FFE4B8"
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-near={2}
        shadow-camera-far={75}
      />
      <directionalLight position={[18, 12, -14]} intensity={0.65} color="#7B8FD8" />

      <RoundStarfield isMobile={isMobile} />
      <DiagonalShootingStar glowTex={glowTex} />
      <ForegroundConstellation starTex={starTex} />

      <group ref={parallaxRef}>
        <MultiTiltOrbits activeIndex={activeIndex} glowTex={glowTex} arrivalRef={arrivalRef} />
        {STOPS.map((stop) => (
          <FloatingIsland
            key={stop.id}
            stop={stop}
            position={getIslandPos(stop.index)}
            active={mode === 'journey' && activeIndex === stop.index}
            isMobile={isMobile}
            isCoarsePointer={isCoarsePointer}
            glowTex={glowTex}
            starTex={starTex}
            arrivalRef={arrivalRef}
            selectedProjectIndex={activeProjectIdx}
            onSelectProject={handleSelectProject}
            onSelect={() => onSelectStop(stop.index)}
          />
        ))}
      </group>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.07}
        enableZoom
        minDistance={5.5}
        maxDistance={isPortrait ? 82 : 56}
        enableRotate
        enablePan={false}
        minPolarAngle={Math.PI * 0.14}
        maxPolarAngle={Math.PI * 0.49}
        touches={{
          ONE: THREE.TOUCH.ROTATE,
          TWO: THREE.TOUCH.DOLLY_ROTATE,
        }}
        onStart={() => {
          isTransitioningRef.current = false;
        }}
      />
    </>
  );
}

export default function Scene3D(props: Scene3DProps) {
  const [skyResetCount, setSkyResetCount] = useState(0);
  const [contextLost, setContextLost] = useState(false);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div
      style={{ touchAction: 'none' }}
      className="fixed inset-0 h-[100dvh] w-full touch-none overflow-hidden bg-[#0D1122]"
    >
      {contextLost ? (
        <div className="flex h-full w-full items-center justify-center bg-[#0D1122] p-6 text-center">
          <div className="max-w-xs rounded-2xl border border-[#E8CA8A]/25 bg-[#161C2E]/92 p-5 text-xs text-[#F5EFE4]">
            WebGL context paused. Reload to restore the observatory.
          </div>
        </div>
      ) : (
        <Canvas
          shadows={!isMobile}
          dpr={isMobile ? [1, 1.35] : [1, 1.75]}
          camera={{ position: [0, 15.5, 34], fov: 42, near: 0.1, far: 340 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
          onCreated={({ gl }) => {
            if (!isMobile) {
              gl.shadowMap.enabled = true;
              gl.shadowMap.type = THREE.PCFSoftShadowMap;
            }
            const canvas = gl.domElement;
            const onLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            const onRestored = () => setContextLost(false);
            canvas.addEventListener('webglcontextlost', onLost, false);
            canvas.addEventListener('webglcontextrestored', onRestored, false);
          }}
          onPointerMissed={() => {
            if (props.mode === 'journey') {
              setSkyResetCount((c) => c + 1);
            }
          }}
          className="h-full w-full"
        >
          <SceneWorld {...props} skyResetCount={skyResetCount} isMobile={isMobile} />
        </Canvas>
      )}
    </div>
  );
}
