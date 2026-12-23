import { type RefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { STOPS } from '../data/portfolio';
import {
  type ArrivalPulse,
  ISLAND_CONFIGS,
  ORBIT_BODIES,
  WAKE_COUNT,
  createCraterMoonTexture,
  createDesertPlanetTexture,
  createIceMoonTexture,
  createPlanetBandTexture,
  disposeTextures,
} from './textures';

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

export function LuminousOrbits({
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
      disposeTextures([gasTex, craterTex, desertTex, iceTex]);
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

export default function SkyAndOrbits({
  skyTex,
  glowTex,
  starTex,
  isMobile,
}: {
  skyTex: THREE.CanvasTexture;
  glowTex: THREE.CanvasTexture;
  starTex: THREE.CanvasTexture;
  isMobile: boolean;
}) {
  return (
    <>
      <color attach="background" args={['#11162E']} />
      <mesh renderOrder={-10}>
        <sphereGeometry args={[240, 32, 32]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} toneMapped={false} depthWrite={false} />
      </mesh>
      <fog attach="fog" args={['#1A1E3D', 88, 210]} />
      <RoundStarfield isMobile={isMobile} />
      <DiagonalShootingStar glowTex={glowTex} />
      <ForegroundConstellation starTex={starTex} />
    </>
  );
}
