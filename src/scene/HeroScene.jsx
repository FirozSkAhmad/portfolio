import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, Preload, useTexture } from "@react-three/drei";
import * as THREE from "three";
import portraitUrl from "../assets/portrait-cutout.webp";
import { planeVertex } from "./glsl";
import { store, damp, range } from "../lib/store";

const BASE_Z = 12;
const FOV = 30;
const visibleHeight = (z) => 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * (BASE_Z - z);

// Cut-out stroke around the portrait, in pixels of the source photo.
const OUTLINE = 13;
const KEYLINE = 5; // thin dark line outside the red, so it reads over the red wordmark
const OUTLINE_COLOR = "#f0242c";
const KEYLINE_COLOR = "#0b0707";

// Giant "PORTFOLIO": letters slide up out of a mask, staggered left to right.
const wordFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uReveal;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float r = clamp(uReveal * 1.45 - vUv.x * 0.45, 0.0, 1.0);
    r = 1.0 - pow(1.0 - r, 4.0);
    vec2 uv = vec2(vUv.x, vUv.y - (1.0 - r));
    vec4 t = uv.y < 0.0 ? vec4(0.0) : texture2D(uMap, uv);
    gl_FragColor = vec4(t.rgb, t.a * uOpacity);
  }
`;

// Portrait: wipes in from the bottom on load and fades into the page at its base.
const portraitFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uReveal;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    float edge = uReveal * 1.15;
    float vis = 1.0 - smoothstep(edge - 0.12, edge, vUv.y);
    float bottom = smoothstep(0.0, 0.18, vUv.y);
    gl_FragColor = vec4(c.rgb, c.a * vis * bottom * uOpacity);
  }
`;

function makeCanvas(w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

// Draws the photo with a solid red stroke and a dark keyline around its
// silhouette. The stroke follows a hard-edged copy of the alpha, so it stays one
// continuous line around hair and shoulders instead of tinting loose strands.
function bakeOutlinedPortrait(image) {
  const w = image.naturalWidth || image.width;
  const h = image.naturalHeight || image.height;

  const silhouette = makeCanvas(w, h);
  const sctx = silhouette.getContext("2d", { willReadFrequently: true });
  sctx.drawImage(image, 0, 0);
  const pixels = sctx.getImageData(0, 0, w, h);
  for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = pixels.data[i] > 110 ? 255 : 0;
  sctx.putImageData(pixels, 0, 0);

  const tinted = (color) => {
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(silhouette, 0, 0);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    return canvas;
  };

  const out = makeCanvas(w, h);
  const ctx = out.getContext("2d");
  // Dilate by stamping the silhouette around rings of a few radii.
  const stamp = (source, radius) => {
    for (const k of [1, 0.66, 0.33]) {
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        ctx.drawImage(source, Math.cos(a) * radius * k, Math.sin(a) * radius * k);
      }
    }
  };
  stamp(tinted(KEYLINE_COLOR), OUTLINE + KEYLINE);
  stamp(tinted(OUTLINE_COLOR), OUTLINE);
  ctx.drawImage(image, 0, 0);

  const texture = new THREE.CanvasTexture(out);
  texture.colorSpace = THREE.NoColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function useWordmark(word) {
  const [texture, setTexture] = useState(null);
  useEffect(() => {
    let alive = true;
    let made;
    document.fonts.load("400 100px Anton").then(() => {
      if (!alive) return;
      const size = 520;
      const padX = 6;
      const padY = 24;
      const canvas = document.createElement("canvas");
      let ctx = canvas.getContext("2d");
      const setup = () => {
        ctx.font = `400 ${size}px Anton`;
        ctx.letterSpacing = "-4px";
      };
      setup();
      const m = ctx.measureText(word);
      const ascent = m.actualBoundingBoxAscent;
      const height = ascent + m.actualBoundingBoxDescent;
      canvas.width = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight + padX * 2);
      canvas.height = Math.ceil(height + padY * 2);
      ctx = canvas.getContext("2d");
      setup();
      const gradient = ctx.createLinearGradient(0, padY, 0, padY + height);
      gradient.addColorStop(0, "#d61f28");
      gradient.addColorStop(0.6, "#a3121a");
      gradient.addColorStop(1, "#4d070b");
      ctx.fillStyle = gradient;
      ctx.fillText(word, padX + m.actualBoundingBoxLeft, padY + ascent);
      made = new THREE.CanvasTexture(canvas);
      made.colorSpace = THREE.NoColorSpace;
      made.anisotropy = 8;
      made.userData.aspect = canvas.width / canvas.height;
      setTexture(made);
    });
    return () => {
      alive = false;
      made?.dispose();
    };
  }, [word]);
  return texture;
}

function HeroContent() {
  const photo = useTexture(portraitUrl);
  const portraitMap = useMemo(() => bakeOutlinedPortrait(photo.image), [photo]);
  useEffect(() => () => portraitMap.dispose(), [portraitMap]);
  const wordMap = useWordmark("PORTFOLIO");

  const portrait = useRef();
  const word = useRef();

  const portraitUniforms = useMemo(
    () => ({ uMap: { value: portraitMap }, uReveal: { value: 0 }, uOpacity: { value: 1 } }),
    [portraitMap]
  );
  const wordUniforms = useMemo(() => ({ uMap: { value: null }, uReveal: { value: 0 }, uOpacity: { value: 1 } }), []);

  useFrame((state, delta) => {
    const cam = state.camera;
    const aspect = cam.aspect;
    const mobile = aspect < 0.9;
    const H0 = visibleHeight(0);
    const W0 = H0 * aspect;
    const t = state.clock.elapsedTime;
    const intro = store.intro;
    const out = store.hero;

    // Camera: gentle cursor parallax on desktop, slow sway on touch, push-in on scroll.
    const px = mobile ? Math.sin(t * 0.3) * 0.12 : store.pointer.x * 0.45;
    const py = mobile ? Math.cos(t * 0.25) * 0.06 : store.pointer.y * 0.25;
    cam.position.x = damp(cam.position.x, px, 2.5, delta);
    cam.position.y = damp(cam.position.y, py - out * 0.6, 2.5, delta);
    cam.position.z = damp(cam.position.z, BASE_Z - out * 2.4, 4, delta);
    cam.lookAt(0, -out * 0.9, -1.5);

    // Portrait: bottom-aligned, as tall as the stage allows.
    const imageAspect = portraitMap.image.width / portraitMap.image.height;
    const ph = mobile ? Math.min(H0 * 0.84, (W0 * 1.04) / imageAspect) : H0 * 0.96;
    const pw = ph * imageAspect;
    const reveal = range(intro, 0.15, 0.9);
    const lift = (1 - THREE.MathUtils.smootherstep(reveal, 0, 1)) * 0.35;
    portrait.current.scale.set(pw, ph, 1);
    portrait.current.position.set(mobile ? 0 : W0 * 0.015, -H0 / 2 + ph / 2 - 0.02 - lift, 0);
    const pu = portrait.current.material.uniforms;
    pu.uMap.value = portraitMap;
    pu.uReveal.value = reveal;
    pu.uOpacity.value = 1 - range(out, 0.35, 1) * 0.85;

    // Wordmark: full-width band near the top, one layer further back.
    if (wordMap) {
      const zT = -3;
      const HT = visibleHeight(zT);
      const WT = HT * aspect;
      const tw = WT * (mobile ? 0.94 : 0.975);
      const th = tw / wordMap.userData.aspect;
      word.current.visible = true;
      word.current.scale.set(tw, th, 1);
      word.current.position.set(0, HT / 2 - HT * (mobile ? 0.12 : 0.075) - th / 2 + out * 1.2, zT);
      const wu = word.current.material.uniforms;
      wu.uMap.value = wordMap;
      wu.uReveal.value = range(intro, 0, 0.72);
      wu.uOpacity.value = 1 - range(out, 0.2, 0.9);
    }
  });

  return (
    <>
      <mesh ref={word} visible={false} renderOrder={1}>
        <planeGeometry />
        <shaderMaterial
          vertexShader={planeVertex}
          fragmentShader={wordFragment}
          uniforms={wordUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>
      <mesh ref={portrait} renderOrder={2}>
        <planeGeometry />
        <shaderMaterial
          vertexShader={planeVertex}
          fragmentShader={portraitFragment}
          uniforms={portraitUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

export default function HeroScene() {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, BASE_Z]} fov={FOV} near={0.1} far={60} />
      <Suspense fallback={null}>
        <HeroContent />
        <Preload all />
      </Suspense>
    </>
  );
}
