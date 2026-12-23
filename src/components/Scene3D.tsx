import { memo, type RefObject, type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { PORTFOLIO, STOPS, type StopMeta } from '../data/portfolio';

export interface CameraTelemetry {
  az: string;
  alt: string;
  fov: number;
}

export interface Scene3DProps {
  mode: 'landing' | 'journey';
  activeIndex: number;
  isPanelOpen: boolean;
  resetCount: number;
  lockTarget?: boolean;
  selectedProjectIndex?: number;
  onSelectStop: (index: number) => void;
  onDismissPanel?: () => void;
  onSelectProject?: (index: number) => void;
  onTelemetry?: (telemetry: CameraTelemetry) => void;
}

const EMISSIVE_WARM = '#FFD680';
const EMISSIVE_ICE = '#7EC8FF';
const EMISSIVE_AMBER = '#FFD27D';
const MULLION_DARK = '#4B372B';
const SANDSTONE = '#C7B194';
const SANDSTONE_SHADE = '#A8947A';
const PILASTER = '#AB987F';
const CORNICE = '#424659';
const COPPER = '#B0784F';
const BRASS = '#C4944F';
const BRASS_DARK = '#7D5B30';
const DOME_SLATE = '#505A73';
const DOME_RIB = '#303649';
const TEAL_ROOF = '#3D6268';
const SLATE_ROOF = '#4A5268';
const TIMBER = '#6E4E38';
const BRICK = '#8F5043';
const STONE_WALL = '#A0988D';
const STONE_TREAD = '#C0B7AA';
const STONE_RISER = '#706A63';
const GRASS_MAIN = '#708657';
const GRASS_EDGE = '#8AA069';
const GRASS_SIDE = '#536544';
const PINE_LIT = '#618258';
const PINE_MID = '#4A6848';
const PINE_DARK = '#344B3A';
const TRUNK = '#5E4433';

const ISLAND_CONFIGS: Array<{
  pos: [number, number, number];
  scale: number;
  rotY: number;
  rockRadius: number;
  squashY: number;
}> = [
  { pos: [6.4, -1.6, 8.0], scale: 1.08, rotY: 0.15, rockRadius: 2.8, squashY: 0.78 },
  { pos: [-5.6, -2.1, 8.2], scale: 0.96, rotY: -0.35, rockRadius: 2.35, squashY: 0.74 },
  { pos: [-12.2, 0.7, 1.0], scale: 1.0, rotY: 0.55, rockRadius: 2.45, squashY: 0.72 },
  { pos: [-7.2, 2.2, -7.2], scale: 0.98, rotY: -0.25, rockRadius: 2.38, squashY: 0.8 },
  { pos: [0.0, 2.8, -11.4], scale: 1.04, rotY: 0.05, rockRadius: 2.55, squashY: 0.82 },
  { pos: [7.4, 2.2, -7.4], scale: 0.96, rotY: 0.42, rockRadius: 2.36, squashY: 0.7 },
  { pos: [12.4, 0.6, 0.8], scale: 0.98, rotY: -0.5, rockRadius: 2.4, squashY: 0.78 },
];

const HERO_SHOTS: Array<{ dist: number; side: number; elev: number; lookY: number }> = [
  { dist: 10.6, side: 2.6, elev: 3.3, lookY: 1.35 },
  { dist: 9.6, side: -2.4, elev: 3.0, lookY: 1.15 },
  { dist: 10.0, side: 2.8, elev: 3.2, lookY: 1.25 },
  { dist: 10.4, side: -2.6, elev: 3.4, lookY: 1.65 },
  { dist: 10.8, side: 2.6, elev: 3.5, lookY: 1.8 },
  { dist: 9.8, side: -2.2, elev: 3.1, lookY: 1.25 },
  { dist: 10.4, side: 2.8, elev: 3.5, lookY: 1.65 },
];

const PIN_LAYOUT: Array<{
  star: [number, number, number];
  stemTop: [number, number, number];
  shortName: string;
  tag: string;
}> = [
  { star: [-1.75, 2.65, 1.05], stemTop: [-3.4, 2.8, 1.15], shortName: "Udaan'26", tag: 'Full Stack' },
  { star: [-1.25, 3.85, 0.25], stemTop: [-1.1, 4.9, 0.2], shortName: "KnowHow'26", tag: '55k+ Requests' },
  { star: [1.05, 3.55, -0.35], stemTop: [1.65, 4.35, -0.4], shortName: 'Bhargavi Portfolio', tag: '3D Archive' },
  { star: [1.85, 2.45, 0.85], stemTop: [3.25, 2.75, 0.9], shortName: 'Manga Reader', tag: 'CDN Proxy' },
];

type ArrivalPulse = { index: number; time: number };

function createSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const baseGrad = ctx.createLinearGradient(0, 0, 0, 512);
    baseGrad.addColorStop(0.0, '#0C1226');
    baseGrad.addColorStop(0.32, '#181F3E');
    baseGrad.addColorStop(0.56, '#26284F');
    baseGrad.addColorStop(0.78, '#1B1F3F');
    baseGrad.addColorStop(1.0, '#11162E');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 1024, 512);

    const plum1 = ctx.createRadialGradient(512, 235, 18, 512, 235, 360);
    plum1.addColorStop(0.0, 'rgba(58, 52, 102, 0.55)');
    plum1.addColorStop(1.0, 'rgba(17, 22, 46, 0)');
    ctx.fillStyle = plum1;
    ctx.fillRect(0, 0, 1024, 512);

    const slate1 = ctx.createRadialGradient(260, 265, 12, 260, 265, 300);
    slate1.addColorStop(0.0, 'rgba(42, 54, 98, 0.5)');
    slate1.addColorStop(1.0, 'rgba(17, 22, 46, 0)');
    ctx.fillStyle = slate1;
    ctx.fillRect(0, 0, 1024, 512);

    const plum2 = ctx.createRadialGradient(780, 250, 14, 780, 250, 280);
    plum2.addColorStop(0.0, 'rgba(58, 52, 102, 0.45)');
    plum2.addColorStop(1.0, 'rgba(17, 22, 46, 0)');
    ctx.fillStyle = plum2;
    ctx.fillRect(0, 0, 1024, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 2, 128, 128, 124);
    grad.addColorStop(0.0, 'rgba(255, 209, 120, 1.0)');
    grad.addColorStop(0.35, 'rgba(184, 139, 74, 0.48)');
    grad.addColorStop(0.7, 'rgba(184, 139, 74, 0.12)');
    grad.addColorStop(1.0, 'rgba(17, 22, 46, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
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
    grad.addColorStop(1.0, 'rgba(17, 22, 46, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = 'rgba(255, 244, 210, 0.96)';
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
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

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
      new THREE.Color('#F8F7F2'),
      new THREE.Color('#C4DAFF'),
      new THREE.Color('#FFE8B3'),
    ];

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 68 + Math.random() * 140;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const pick = Math.random();
      const c = pick < 0.6 ? palette[0] : pick < 0.84 ? palette[1] : palette[2];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = 0.85 + Math.random() * 1.45;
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
          float twinkle = 0.75 + 0.25 * sin(uTime * aSpeed + aPhase);
          vAlpha = twinkle;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (1.25 + 0.25 * twinkle);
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
    const geo = new THREE.PlaneGeometry(12, 0.24);
    geo.translate(6, 0, 0);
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
            float fadeX = pow(1.0 - vUv.x, 1.8);
            float fadeY = 1.0 - abs(vUv.y - 0.5) * 2.0;
            vec3 col = mix(vec3(0.93, 0.96, 1.0), vec3(0.32, 0.44, 0.78), vUv.x);
            gl_FragColor = vec4(col, fadeX * fadeY * 0.8);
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
    const t = clock.getElapsedTime() % 6.0;
    const active = t < 1.15;
    groupRef.current.visible = active;
    if (active) {
      const k = t / 1.15;
      groupRef.current.position.set(-16 - k * 28, 25 - k * 14, -68);
    }
  });

  return (
    <group ref={groupRef} rotation={[0, 0, 0.45]}>
      <mesh geometry={tailGeo} material={tailMat} />
      <sprite scale={[2.6, 2.6, 1]}>
        <spriteMaterial
          map={glowTex}
          color="#EEF5FF"
          transparent
          opacity={0.95}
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
      color: '#D9B878',
      dashSize: 0.35,
      gapSize: 0.28,
      transparent: true,
      opacity: 0.58,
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
        <sprite
          key={i}
          position={[p.x, p.y, p.z]}
          scale={[i === 1 || i === 3 ? 1.5 : 1.05, i === 1 || i === 3 ? 1.5 : 1.05, 1]}
        >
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

function createPlanetBandTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0.0, '#9C856B');
    grad.addColorStop(0.18, '#E2D3B8');
    grad.addColorStop(0.32, '#C9B190');
    grad.addColorStop(0.46, '#9C856B');
    grad.addColorStop(0.62, '#DEC7A4');
    grad.addColorStop(0.78, '#B89E7E');
    grad.addColorStop(1.0, '#8D765C');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,244,220,0.14)' : 'rgba(92,70,50,0.12)';
      ctx.fillRect(0, i * 9 + 2, 256, 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCraterMoonTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#7E859B';
    ctx.fillRect(0, 0, 256, 128);
    const craters = [
      [42, 40, 16], [118, 30, 11], [192, 52, 19], [78, 86, 14],
      [152, 92, 12], [228, 88, 9], [16, 76, 8], [136, 62, 7],
    ];
    craters.forEach(([x, y, r]) => {
      const rim = ctx.createRadialGradient(x, y, r * 0.65, x, y, r * 1.15);
      rim.addColorStop(0, 'rgba(182, 190, 212, 0.35)');
      rim.addColorStop(1, 'rgba(126, 133, 155, 0)');
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(85, 92, 114, 0.72)';
      ctx.beginPath();
      ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createDesertPlanetTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0.0, '#8F5D40');
    grad.addColorStop(0.35, '#C68F62');
    grad.addColorStop(0.65, '#B27A50');
    grad.addColorStop(1.0, '#7F5036');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(235,190,140,0.22)' : 'rgba(110,60,38,0.22)';
      ctx.beginPath();
      ctx.ellipse(40 + i * 38, 28 + (i % 3) * 32, 34, 8, -0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createIceMoonTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 128);
    grad.addColorStop(0.0, '#C6DCF0');
    grad.addColorStop(0.5, '#A6C2DE');
    grad.addColorStop(1.0, '#8BA8C9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = 'rgba(235,246,255,0.38)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 36);
    ctx.lineTo(140, 52);
    ctx.lineTo(240, 34);
    ctx.moveTo(20, 92);
    ctx.lineTo(180, 74);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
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

function FloatingIsland({
  stop,
  config,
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
  config: (typeof ISLAND_CONFIGS)[number];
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

const ORBIT_BODIES = [
  { rx: 14.8, rz: 14.2, tilt: [0.16, 0.12, 0.08] as [number, number, number], speed: 0.14, phase: 0.4, radius: 0.48, rotSpeed: 0.35, ringed: true, kind: 'gas' as const },
  { rx: 12.6, rz: 11.9, tilt: [-0.3, -0.18, 0.22] as [number, number, number], speed: -0.18, phase: 2.0, radius: 0.32, rotSpeed: 0.48, ringed: false, kind: 'crater' as const },
  { rx: 10.6, rz: 10.2, tilt: [0.12, 0.08, -0.14] as [number, number, number], speed: 0.22, phase: 3.7, radius: 0.26, rotSpeed: 0.62, ringed: false, kind: 'desert' as const },
  { rx: 14.8, rz: 14.2, tilt: [0.16, 0.12, 0.08] as [number, number, number], speed: 0.14, phase: 3.6, radius: 0.24, rotSpeed: 0.55, ringed: false, kind: 'ice' as const },
  { rx: 12.6, rz: 11.9, tilt: [-0.3, -0.18, 0.22] as [number, number, number], speed: -0.18, phase: 5.2, radius: 0.34, rotSpeed: 0.4, ringed: true, kind: 'crater' as const },
];

const WAKE_COUNT = 8;

function OrbitSparkleDust({ radius }: { radius: number }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { geo, mat } = useMemo(() => {
    const count = 90;
    const pos = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = radius + (Math.random() - 0.5) * 0.7;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.4;
      pos[i * 3 + 2] = Math.sin(a) * r;
      phases[i] = Math.random() * Math.PI * 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        attribute float aPhase;
        uniform float uTime;
        varying float vAlpha;
        void main() {
          vAlpha = 0.3 + 0.5 * (0.5 + 0.5 * sin(uTime * 1.4 + aPhase));
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = 2.6;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float falloff = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(0.95, 0.84, 0.58, falloff * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geo: g, mat: m };
  }, [radius]);

  useEffect(() => {
    matRef.current = mat;
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.getElapsedTime();
  });

  return <points geometry={geo} material={mat} />;
}

function DashedHaloRing({ radius }: { radius: number }) {
  const lineObj = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineDashedMaterial({
      color: '#C9AD78',
      dashSize: 0.45,
      gapSize: 0.45,
      transparent: true,
      opacity: 0.28,
    });
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances();
    return line;
  }, [radius]);

  useEffect(() => {
    return () => {
      lineObj.geometry.dispose();
      (lineObj.material as THREE.Material).dispose();
    };
  }, [lineObj]);

  return <primitive object={lineObj} />;
}

function LuminousOrbits({
  activeIndex,
  glowTex,
  arrivalRef,
}: {
  activeIndex: number;
  glowTex: THREE.CanvasTexture;
  arrivalRef: RefObject<ArrivalPulse>;
}) {
  const planetGroups = useRef<Array<THREE.Group | null>>([]);
  const planetMeshes = useRef<Array<THREE.Mesh | null>>([]);
  const cometRef = useRef<THREE.Group>(null);
  const uFromRef = useRef(activeIndex / STOPS.length);
  const uDeltaRef = useRef(0);
  const uCurrentRef = useRef(activeIndex / STOPS.length);
  const travelRef = useRef({ active: false, time: 0, duration: 1.05 });
  const prevIdxRef = useRef(activeIndex);
  const anglesRef = useRef(ORBIT_BODIES.map((b) => b.phase));

  const gasTex = useMemo(() => createPlanetBandTexture(), []);
  const craterTex = useMemo(() => createCraterMoonTexture(), []);
  const desertTex = useMemo(() => createDesertPlanetTexture(), []);
  const iceTex = useMemo(() => createIceMoonTexture(), []);

  const wakeGeos = useMemo(() => {
    return ORBIT_BODIES.map(() => {
      const g = new THREE.BufferGeometry();
      const pos = new Float32Array(WAKE_COUNT * 3);
      const alpha = new Float32Array(WAKE_COUNT);
      for (let j = 0; j < WAKE_COUNT; j++) alpha[j] = (1 - j / WAKE_COUNT) * 0.68;
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));
      return g;
    });
  }, []);

  const wakeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: `
          attribute float aAlpha;
          varying float vAlpha;
          void main() {
            vAlpha = aAlpha;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = 3.2 * (0.4 + vAlpha);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;
            float falloff = smoothstep(0.5, 0.0, d);
            gl_FragColor = vec4(0.96, 0.85, 0.62, falloff * vAlpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const { curve, mainTubeGeo } = useMemo(() => {
    const pts = ISLAND_CONFIGS.map((cfg) => new THREE.Vector3(cfg.pos[0], cfg.pos[1] + 0.3, cfg.pos[2]));
    const c = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.55);
    const tg = new THREE.TubeGeometry(c, 128, 0.022, 6, true);
    return { curve: c, mainTubeGeo: tg };
  }, []);

  useEffect(() => {
    return () => {
      mainTubeGeo.dispose();
      gasTex.dispose();
      craterTex.dispose();
      desertTex.dispose();
      iceTex.dispose();
      wakeGeos.forEach((g) => g.dispose());
      wakeMat.dispose();
    };
  }, [mainTubeGeo, gasTex, craterTex, desertTex, iceTex, wakeGeos, wakeMat]);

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

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    for (let i = 0; i < ORBIT_BODIES.length; i++) {
      const b = ORBIT_BODIES[i];
      const nextAngle = anglesRef.current[i] + dt * b.speed;
      anglesRef.current[i] = nextAngle;
      const grp = planetGroups.current[i];
      if (grp) {
        grp.position.set(Math.cos(nextAngle) * b.rx, 0, Math.sin(nextAngle) * b.rz);
      }
      const mesh = planetMeshes.current[i];
      if (mesh) {
        mesh.rotation.y += dt * b.rotSpeed;
      }
      const attr = wakeGeos[i].attributes.position as THREE.BufferAttribute;
      const dir = b.speed >= 0 ? -1 : 1;
      for (let j = 0; j < WAKE_COUNT; j++) {
        const wa = nextAngle + dir * (j + 1) * 0.045;
        attr.setXYZ(j, Math.cos(wa) * b.rx, 0, Math.sin(wa) * b.rz);
      }
      attr.needsUpdate = true;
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
      cometRef.current.position.set(pt.x, pt.y + 1.85 + lift, pt.z);
    }
  });

  const texByKind = (kind: (typeof ORBIT_BODIES)[number]['kind']) =>
    kind === 'gas' ? gasTex : kind === 'crater' ? craterTex : kind === 'desert' ? desertTex : iceTex;

  return (
    <group>
      <mesh geometry={mainTubeGeo}>
        <meshBasicMaterial color="#E8CA8A" transparent opacity={0.52} depthWrite={false} />
      </mesh>

      <group rotation={[0.16, 0.12, 0.08]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[14.8, 0.022, 8, 96]} />
          <meshBasicMaterial color="#E8CA8A" transparent opacity={0.52} depthWrite={false} />
        </mesh>
        <DashedHaloRing radius={15.15} />
        <OrbitSparkleDust radius={14.8} />
      </group>

      <group rotation={[-0.3, -0.18, 0.22]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[12.6, 0.022, 8, 96]} />
          <meshBasicMaterial color="#E8CA8A" transparent opacity={0.48} depthWrite={false} />
        </mesh>
        <DashedHaloRing radius={12.95} />
      </group>

      <group rotation={[0.12, 0.08, -0.14]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[10.6, 0.02, 8, 84]} />
          <meshBasicMaterial color="#E8CA8A" transparent opacity={0.44} depthWrite={false} />
        </mesh>
      </group>

      {ORBIT_BODIES.map((b, i) => (
        <group key={i} rotation={b.tilt}>
          <points geometry={wakeGeos[i]} material={wakeMat} />
          <group
            ref={(el) => {
              planetGroups.current[i] = el;
            }}
          >
            <mesh
              ref={(el) => {
                planetMeshes.current[i] = el;
              }}
            >
              <sphereGeometry args={[b.radius, 18, 14]} />
              <meshStandardMaterial map={texByKind(b.kind)} roughness={0.82} metalness={0.05} />
            </mesh>
            {b.ringed && (
              <mesh rotation={[Math.PI / 2 - 0.42, 0.2, 0]}>
                <ringGeometry args={[b.radius * 1.32, b.radius * 1.88, 28]} />
                <meshBasicMaterial
                  color="#DEC79B"
                  side={THREE.DoubleSide}
                  transparent
                  opacity={0.55}
                  depthWrite={false}
                />
              </mesh>
            )}
            <sprite scale={[b.radius * 3.8, b.radius * 3.8, 1]}>
              <spriteMaterial
                map={glowTex}
                transparent
                opacity={0.32}
                depthWrite={false}
                toneMapped={false}
                blending={THREE.AdditiveBlending}
              />
            </sprite>
          </group>
        </group>
      ))}

      <group ref={cometRef}>
        <mesh>
          <octahedronGeometry args={[0.16, 0]} />
          <meshBasicMaterial color="#FFF0BF" toneMapped={false} />
        </mesh>
        <sprite scale={[1.55, 1.55, 1]}>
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
  isPanelOpen,
  resetCount,
  lockTarget = true,
  selectedProjectIndex,
  isMobile,
  onSelectStop,
  onSelectProject,
  onTelemetry,
}: Scene3DProps & { isMobile: boolean }) {
  const { camera, size } = useThree();
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const parallaxRef = useRef<THREE.Group>(null);
  const arrivalRef = useRef<ArrivalPulse>({ index: -1, time: 10 });
  const isTransitioningRef = useRef(true);
  const transitionStartRef = useRef(0);
  const lastEmitTimeRef = useRef(0);
  const lastTelemetryRef = useRef<CameraTelemetry>({ az: '', alt: '', fov: -1 });
  const [internalProjectIdx, setInternalProjectIdx] = useState(0);
  const activeProjectIdx = selectedProjectIndex ?? internalProjectIdx;

  const skyTex = useMemo(() => createSkyTexture(), []);
  const glowTex = useMemo(() => createGlowTexture(), []);
  const starTex = useMemo(() => createStarBurstTexture(), []);
  const touchesConfig = useMemo(
    () => ({ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }),
    []
  );

  const tmpOutward = useMemo(() => new THREE.Vector3(), []);
  const tmpTangent = useMemo(() => new THREE.Vector3(), []);
  const tmpForward = useMemo(() => new THREE.Vector3(), []);
  const tmpRight = useMemo(() => new THREE.Vector3(), []);
  const tmpUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tmpMid = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    return () => {
      skyTex.dispose();
      glowTex.dispose();
      starTex.dispose();
    };
  }, [skyTex, glowTex, starTex]);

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
  const animDurationRef = useRef(1.05);

  const lastResetRef = useRef(resetCount);
  const prevModeRef = useRef(mode);
  const prevIndexRef = useRef(activeIndex);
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

  const startTransition = (toOverview: boolean) => {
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
      const cfg = ISLAND_CONFIGS[activeIndex] ?? ISLAND_CONFIGS[0];
      const shot = HERO_SHOTS[activeIndex] ?? HERO_SHOTS[0];
      tmpOutward.set(cfg.pos[0], 0, cfg.pos[2]).normalize();
      tmpTangent.set(-tmpOutward.z, 0, tmpOutward.x);

      endCamRef.current.set(
        cfg.pos[0] + tmpOutward.x * shot.dist + tmpTangent.x * shot.side,
        cfg.pos[1] + shot.elev,
        cfg.pos[2] + tmpOutward.z * shot.dist + tmpTangent.z * shot.side
      );
      endTargetRef.current.set(cfg.pos[0], cfg.pos[1] + shot.lookY, cfg.pos[2]);

      if (isPanelOpen) {
        if (isPortrait) {
          endTargetRef.current.y -= 1.45;
        } else {
          tmpForward.subVectors(endTargetRef.current, endCamRef.current).normalize();
          tmpRight.crossVectors(tmpForward, tmpUp).normalize();
          endTargetRef.current.addScaledVector(tmpRight, 2.2);
          endCamRef.current.addScaledVector(tmpRight, 0.85);
        }
      }
    }

    const chord = startCamRef.current.distanceTo(endCamRef.current);
    midArcRef.current.addVectors(startCamRef.current, endCamRef.current).multiplyScalar(0.5);
    tmpMid.set(midArcRef.current.x, 0, midArcRef.current.z);
    if (tmpMid.lengthSq() > 0.01) tmpMid.normalize();
    midArcRef.current.y += THREE.MathUtils.clamp(chord * 0.25, 2.2, 7.6);
    midArcRef.current.addScaledVector(tmpMid, THREE.MathUtils.clamp(chord * 0.12, 0.8, 3.8));

    transitionStartRef.current = performance.now();
    animDurationRef.current = toOverview ? 0.95 : 1.05;
    isTransitioningRef.current = true;
  };

  useEffect(() => {
    if (!didInitRef.current) {
      didInitRef.current = true;
      startTransition(mode === 'landing' || !lockTarget);
      return;
    }

    if (lastResetRef.current !== resetCount) {
      lastResetRef.current = resetCount;
      startTransition(true);
      return;
    }

    const modeChanged = prevModeRef.current !== mode;
    const indexChanged = prevIndexRef.current !== activeIndex;
    const lockChanged = prevLockRef.current !== lockTarget;

    prevModeRef.current = mode;
    prevIndexRef.current = activeIndex;
    prevLockRef.current = lockTarget;

    if (modeChanged && mode === 'landing') {
      startTransition(true);
    } else if (lockChanged && !lockTarget && mode === 'journey') {
      startTransition(true);
    } else if (lockChanged && lockTarget && mode === 'journey') {
      startTransition(false);
    } else if (modeChanged || indexChanged) {
      startTransition(!lockTarget);
    }
  }, [mode, activeIndex, resetCount, lockTarget]);

  useFrame(({ pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    arrivalRef.current.time += dt;

    if (parallaxRef.current && !isCoarsePointer) {
      const targetRx = THREE.MathUtils.clamp(pointer.y * 0.032, -0.032, 0.032);
      const targetRy = THREE.MathUtils.clamp(pointer.x * 0.052, -0.052, 0.052);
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
      const elapsedSec = (performance.now() - transitionStartRef.current) / 1000;
      const raw = Math.min(1, elapsedSec / animDurationRef.current);
      const e = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      const inv = 1 - e;

      camera.position.set(
        inv * inv * startCamRef.current.x + 2 * inv * e * midArcRef.current.x + e * e * endCamRef.current.x,
        inv * inv * startCamRef.current.y + 2 * inv * e * midArcRef.current.y + e * e * endCamRef.current.y,
        inv * inv * startCamRef.current.z + 2 * inv * e * midArcRef.current.z + e * e * endCamRef.current.z
      );
      controls.target.lerpVectors(startTargetRef.current, endTargetRef.current, e);
      controls.update();

      const camDist = camera.position.distanceTo(endCamRef.current);
      const targetDist = controls.target.distanceTo(endTargetRef.current);
      if ((camDist < 0.08 && targetDist < 0.08) || elapsedSec > 1.4) {
        isTransitioningRef.current = false;
      }
    }

    if (onTelemetry && controls) {
      const now = performance.now();
      if (now - lastEmitTimeRef.current >= 200) {
        lastEmitTimeRef.current = now;
        const dx = camera.position.x - controls.target.x;
        const dy = camera.position.y - controls.target.y;
        const dz = camera.position.z - controls.target.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const az = (((THREE.MathUtils.radToDeg(Math.atan2(dx, dz)) + 360) % 360)).toFixed(1);
        const alt = THREE.MathUtils.radToDeg(
          Math.asin(THREE.MathUtils.clamp(dy / Math.max(dist, 0.001), -1, 1))
        ).toFixed(1);
        const fov = Math.round(camera instanceof THREE.PerspectiveCamera ? camera.fov : 42);
        const prev = lastTelemetryRef.current;
        if (prev.az !== az || prev.alt !== alt || prev.fov !== fov) {
          lastTelemetryRef.current = { az, alt, fov };
          onTelemetry({ az, alt, fov });
        }
      }
    }
  });

  const handleSelectProject = (idx: number) => {
    setInternalProjectIdx(idx);
    onSelectProject?.(idx);
  };

  return (
    <>
      <color attach="background" args={['#11162E']} />
      <mesh renderOrder={-10}>
        <sphereGeometry args={[240, 32, 32]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} toneMapped={false} depthWrite={false} />
      </mesh>
      <fog attach="fog" args={['#1A1E3D', 88, 210]} />

      <Environment preset="night" background={false} />
      <hemisphereLight args={['#9EB3F7', '#3D2E38', 1.05]} />
      <directionalLight
        castShadow={!isMobile}
        position={[-14, 18, 16]}
        intensity={2.2}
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
      <directionalLight position={[16, 10, -14]} intensity={0.85} color="#7F96E8" />

      <RoundStarfield isMobile={isMobile} />
      <DiagonalShootingStar glowTex={glowTex} />
      <ForegroundConstellation starTex={starTex} />

      <group ref={parallaxRef}>
        <LuminousOrbits activeIndex={activeIndex} glowTex={glowTex} arrivalRef={arrivalRef} />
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
        touches={touchesConfig}
        onStart={() => {
          isTransitioningRef.current = false;
        }}
      />
    </>
  );
}

const Scene3D = memo(function Scene3D(props: Scene3DProps) {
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
      className="fixed inset-0 h-[100dvh] w-full touch-none overflow-hidden bg-[#11162E]"
    >
      {contextLost ? (
        <div className="flex h-full w-full items-center justify-center bg-[#11162E] p-6 text-center">
          <div className="max-w-xs rounded-2xl border border-[#E8CA8A]/25 bg-[#141B2D]/90 p-5 text-xs text-[#F5EFE4]">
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
              props.onDismissPanel?.();
            }
          }}
          className="h-full w-full"
        >
          <SceneWorld {...props} isMobile={isMobile} />
        </Canvas>
      )}
    </div>
  );
});

export default Scene3D;
