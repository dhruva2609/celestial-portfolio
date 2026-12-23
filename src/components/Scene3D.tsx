import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';
import {
  type ArrivalPulse,
  type CameraTelemetry,
  createFlowerResources,
  createGlowTexture,
  createSkyTexture,
  createStarBurstTexture,
  disposeFlowerResources,
  disposeTextures,
} from '../scene/textures';
import SkyAndOrbits, { LuminousOrbits } from '../scene/skyAndOrbits';
import Islands from '../scene/islands';
import CameraRig from '../scene/cameraRig';

export type { CameraTelemetry };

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
  const parallaxRef = useRef<THREE.Group>(null);
  const arrivalRef = useRef<ArrivalPulse>({ index: -1, time: 10 });
  const [internalProjectIdx, setInternalProjectIdx] = useState(0);
  const activeProjectIdx = selectedProjectIndex ?? internalProjectIdx;

  const skyTex = useMemo(() => createSkyTexture(), []);
  const glowTex = useMemo(() => createGlowTexture(), []);
  const starTex = useMemo(() => createStarBurstTexture(), []);
  const flowerResources = useMemo(() => createFlowerResources(), []);

  useEffect(() => {
    return () => {
      disposeTextures([skyTex, glowTex, starTex]);
      disposeFlowerResources(flowerResources);
    };
  }, [skyTex, glowTex, starTex, flowerResources]);

  const isCoarsePointer = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
    []
  );

  const handleSelectProject = (idx: number) => {
    setInternalProjectIdx(idx);
    onSelectProject?.(idx);
  };

  return (
    <>
      <SkyAndOrbits skyTex={skyTex} glowTex={glowTex} starTex={starTex} isMobile={isMobile} />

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

      <group ref={parallaxRef}>
        <LuminousOrbits activeIndex={activeIndex} glowTex={glowTex} arrivalRef={arrivalRef} />
        <Islands
          mode={mode}
          activeIndex={activeIndex}
          isMobile={isMobile}
          isCoarsePointer={isCoarsePointer}
          glowTex={glowTex}
          starTex={starTex}
          flowerResources={flowerResources}
          arrivalRef={arrivalRef}
          selectedProjectIndex={activeProjectIdx}
          onSelectProject={handleSelectProject}
          onSelectStop={onSelectStop}
        />
      </group>

      <CameraRig
        mode={mode}
        activeIndex={activeIndex}
        isPanelOpen={isPanelOpen}
        resetCount={resetCount}
        lockTarget={lockTarget}
        isCoarsePointer={isCoarsePointer}
        parallaxRef={parallaxRef}
        arrivalRef={arrivalRef}
        onTelemetry={onTelemetry}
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
      className="fixed inset-0 h-[100dvh] w-full touch-none overflow-hidden bg-[#0D1122]"
    >
      {contextLost ? (
        <div className="flex h-full w-full items-center justify-center bg-[#0D1122] p-6 text-center">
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
