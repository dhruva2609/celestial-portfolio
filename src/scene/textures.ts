import * as THREE from 'three';

export interface CameraTelemetry {
  az: string;
  alt: string;
  fov: number;
}

export type ArrivalPulse = { index: number; time: number };

export const EMISSIVE_WARM = '#FFD680';
export const EMISSIVE_ICE = '#7EC8FF';
export const EMISSIVE_AMBER = '#FFD27D';
export const MULLION_DARK = '#4B372B';
export const SANDSTONE = '#C7B194';
export const SANDSTONE_SHADE = '#A8947A';
export const PILASTER = '#AB987F';
export const CORNICE = '#424659';
export const COPPER = '#B0784F';
export const BRASS = '#C4944F';
export const BRASS_DARK = '#7D5B30';
export const DOME_SLATE = '#505A73';
export const DOME_RIB = '#303649';
export const TEAL_ROOF = '#3D6268';
export const SLATE_ROOF = '#4A5268';
export const TIMBER = '#6E4E38';
export const BRICK = '#8F5043';
export const STONE_WALL = '#A0988D';
export const STONE_TREAD = '#C0B7AA';
export const STONE_RISER = '#706A63';
export const GRASS_MAIN = '#708657';
export const GRASS_EDGE = '#8AA069';
export const GRASS_SIDE = '#536544';
export const PINE_LIT = '#618258';
export const PINE_MID = '#4A6848';
export const PINE_DARK = '#344B3A';
export const TRUNK = '#5E4433';
export const FLOWER_COLORS = ['#F4B942', '#E87A86', '#A799F5', '#F8F0DC', '#7AD0F0'] as const;
export const FLOWER_STEM = '#4B7443';

export interface IslandConfig {
  pos: [number, number, number];
  scale: number;
  rotY: number;
  rockRadius: number;
  squashY: number;
}

export const ISLAND_CONFIGS: IslandConfig[] = [
  { pos: [6.4, -1.6, 8.0], scale: 1.08, rotY: 0.15, rockRadius: 2.8, squashY: 0.78 },
  { pos: [-5.6, -2.1, 8.2], scale: 0.96, rotY: -0.35, rockRadius: 2.35, squashY: 0.74 },
  { pos: [-12.2, 0.7, 1.0], scale: 1.0, rotY: 0.55, rockRadius: 2.45, squashY: 0.72 },
  { pos: [-7.2, 2.2, -7.2], scale: 0.98, rotY: -0.25, rockRadius: 2.38, squashY: 0.8 },
  { pos: [0.0, 2.8, -11.4], scale: 1.04, rotY: 0.05, rockRadius: 2.55, squashY: 0.82 },
  { pos: [7.4, 2.2, -7.4], scale: 0.96, rotY: 0.42, rockRadius: 2.36, squashY: 0.7 },
  { pos: [12.4, 0.6, 0.8], scale: 0.98, rotY: -0.5, rockRadius: 2.4, squashY: 0.78 },
];

export const HERO_SHOTS: Array<{ dist: number; side: number; elev: number; lookY: number }> = [
  { dist: 10.6, side: 2.6, elev: 3.3, lookY: 1.35 },
  { dist: 9.6, side: -2.4, elev: 3.0, lookY: 1.15 },
  { dist: 10.0, side: 2.8, elev: 3.2, lookY: 1.25 },
  { dist: 10.4, side: -2.6, elev: 3.4, lookY: 1.65 },
  { dist: 10.8, side: 2.6, elev: 3.5, lookY: 1.8 },
  { dist: 9.8, side: -2.2, elev: 3.1, lookY: 1.25 },
  { dist: 10.4, side: 2.8, elev: 3.5, lookY: 1.65 },
];

export const PIN_LAYOUT: Array<{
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

export const ORBIT_BODIES = [
  { rx: 14.8, rz: 14.2, tilt: [0.16, 0.12, 0.08] as [number, number, number], speed: 0.14, phase: 0.4, radius: 0.48, rotSpeed: 0.35, ringed: true, kind: 'gas' as const },
  { rx: 12.6, rz: 11.9, tilt: [-0.3, -0.18, 0.22] as [number, number, number], speed: -0.18, phase: 2.0, radius: 0.32, rotSpeed: 0.48, ringed: false, kind: 'crater' as const },
  { rx: 10.6, rz: 10.2, tilt: [0.12, 0.08, -0.14] as [number, number, number], speed: 0.22, phase: 3.7, radius: 0.26, rotSpeed: 0.62, ringed: false, kind: 'desert' as const },
  { rx: 14.8, rz: 14.2, tilt: [0.16, 0.12, 0.08] as [number, number, number], speed: 0.14, phase: 3.6, radius: 0.24, rotSpeed: 0.55, ringed: false, kind: 'ice' as const },
  { rx: 12.6, rz: 11.9, tilt: [-0.3, -0.18, 0.22] as [number, number, number], speed: -0.18, phase: 5.2, radius: 0.34, rotSpeed: 0.4, ringed: true, kind: 'crater' as const },
];

export const WAKE_COUNT = 8;

export interface FlowerResources {
  stemGeo: THREE.CylinderGeometry;
  blossomGeo: THREE.DodecahedronGeometry;
  stemMat: THREE.MeshStandardMaterial;
  blossomMats: THREE.MeshStandardMaterial[];
}

export function createFlowerResources(): FlowerResources {
  const stemGeo = new THREE.CylinderGeometry(0.016, 0.024, 0.18, 4);
  const blossomGeo = new THREE.DodecahedronGeometry(0.085, 0);
  const stemMat = new THREE.MeshStandardMaterial({
    color: FLOWER_STEM,
    roughness: 0.88,
    flatShading: true,
  });
  const blossomMats = FLOWER_COLORS.map(
    (hex) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.18,
        roughness: 0.75,
        flatShading: true,
      })
  );
  return { stemGeo, blossomGeo, stemMat, blossomMats };
}

export function disposeFlowerResources(resources: FlowerResources) {
  resources.stemGeo.dispose();
  resources.blossomGeo.dispose();
  resources.stemMat.dispose();
  resources.blossomMats.forEach((m) => m.dispose());
}

export function disposeTextures(textures: THREE.Texture[]) {
  textures.forEach((t) => t.dispose());
}

export function createSkyTexture() {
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

export function createGlowTexture() {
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

export function createStarBurstTexture() {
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

export function createPlanetBandTexture() {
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

export function createCraterMoonTexture() {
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

export function createDesertPlanetTexture() {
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

export function createIceMoonTexture() {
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
