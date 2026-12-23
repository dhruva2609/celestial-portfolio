import { type ComponentRef, type RefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { type ArrivalPulse, type CameraTelemetry, HERO_SHOTS, ISLAND_CONFIGS } from './textures';

export interface CameraRigProps {
  mode: 'landing' | 'journey';
  activeIndex: number;
  isPanelOpen: boolean;
  resetCount: number;
  lockTarget: boolean;
  isCoarsePointer: boolean;
  parallaxRef: RefObject<THREE.Group | null>;
  arrivalRef: RefObject<ArrivalPulse>;
  onTelemetry?: (telemetry: CameraTelemetry) => void;
}

export default function CameraRig({
  mode,
  activeIndex,
  isPanelOpen,
  resetCount,
  lockTarget,
  isCoarsePointer,
  parallaxRef,
  arrivalRef,
  onTelemetry,
}: CameraRigProps) {
  const { camera, size } = useThree();
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const isTransitioningRef = useRef(true);
  const transitionStartRef = useRef(0);
  const lastEmitTimeRef = useRef(0);
  const lastTelemetryRef = useRef<CameraTelemetry>({ az: '', alt: '', fov: -1 });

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

  return (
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
  );
}
