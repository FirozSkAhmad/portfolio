import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerspectiveCamera, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { store, damp, range } from "../lib/store";

const RED = "#ff3d42";
const CLOSED = Math.PI / 2 - 0.015;
const OPEN = -0.27;
const FOV = 30;

// The screen replays a FuelGenie production start-up under PM2.
const PROMPT_USER = "firoz@prod";
const PROMPT_PATH = " ~/fuelgenie-api $";
const COMMAND = "pm2 start ecosystem.config.js";
const OUTPUT = [
  { text: "" },
  { text: "[PM2] Starting fuelgenie-api in cluster mode" },
  { text: "" },
  { ok: "MongoDB replica set connected" },
  { ok: "Redis connected" },
  { ok: "Razorpay webhooks listening" },
  { ok: "S3 storage ready" },
  { ok: "Push, email and SMS channels ready" },
  { text: "" },
  { text: "fuelgenie-api      cluster      online", strong: true },
  { text: "396 endpoints · 71 models · 4 apps", strong: true },
  { text: "Live in production.", red: true },
];
const FONT = '500 25px "Cascadia Mono", Consolas, "SF Mono", ui-monospace, monospace';

function useTerminal() {
  const canvas = useMemo(() => {
    // Drawn in 1024x640 coordinates but stored at 768x480: plenty for the
    // screen's size on the page, and each update uploads less to the GPU.
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 480;
    return c;
  }, []);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [canvas]);
  useEffect(() => () => texture.dispose(), [texture]);

  const last = useRef("");
  const draw = (chars, lines, cursorOn) => {
    const key = `${chars}|${lines}|${cursorOn}`;
    if (key === last.current) return;
    last.current = key;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(0.75, 0, 0, 0.75, 0, 0);
    ctx.fillStyle = "#0e0a0a";
    ctx.fillRect(0, 0, 1024, 640);
    ctx.fillStyle = "#1a1212";
    ctx.fillRect(0, 0, 1024, 46);
    ["#ff5f57", "#febc2e", "#3a2c2c"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(30 + i * 26, 23, 7, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.font = '500 18px "Archivo", sans-serif';
    ctx.fillStyle = "#8d7f7f";
    ctx.fillText("fuelgenie-api  —  zsh", 420, 29);

    ctx.font = FONT;
    let y = 96;
    ctx.fillStyle = RED;
    ctx.fillText(PROMPT_USER, 36, y);
    ctx.fillStyle = "#8d7f7f";
    ctx.fillText(PROMPT_PATH, 36 + ctx.measureText(PROMPT_USER).width, y);
    ctx.fillStyle = "#f3eeee";
    const promptW = ctx.measureText(`${PROMPT_USER}${PROMPT_PATH} `).width;
    const typed = COMMAND.slice(0, chars);
    ctx.fillText(typed, 36 + promptW, y);
    if (lines === 0 && cursorOn) ctx.fillRect(36 + promptW + ctx.measureText(typed).width + 2, y - 22, 13, 28);

    y += 38;
    for (let i = 0; i < lines; i++) {
      const line = OUTPUT[i];
      if (line.ok) {
        ctx.fillStyle = RED;
        ctx.fillRect(36, y - 22, 46, 30);
        ctx.fillStyle = "#fff";
        ctx.fillText("OK", 44, y);
        ctx.fillStyle = "#cfc6c6";
        ctx.fillText(line.ok, 100, y);
        y += 36;
      } else {
        ctx.fillStyle = line.red ? RED : line.strong ? "#f3eeee" : "#cfc6c6";
        ctx.fillText(line.text, 36, y);
        y += line.text ? 36 : 14;
      }
    }
    if (lines >= OUTPUT.length && cursorOn) ctx.fillRect(36, y - 6, 13, 28);
    texture.needsUpdate = true;
  };

  return { texture, draw };
}

function useKeyboard() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 360;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#151010";
    ctx.fillRect(0, 0, 1024, 360);
    const rows = 6;
    const cols = 14;
    const gap = 8;
    const kw = (1024 - gap * (cols + 1)) / cols;
    const kh = (360 - gap * (rows + 1)) / rows;
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < cols; k++) {
        if (r === 5 && k > 3 && k < 10) continue;
        const x = gap + k * (kw + gap);
        const y = gap + r * (kh + gap);
        ctx.fillStyle = "rgba(255, 61, 66, 0.22)";
        ctx.fillRect(x - 1, y - 1, kw + 2, kh + 2);
        ctx.fillStyle = "#231b1b";
        ctx.fillRect(x, y, kw, kh);
      }
    }
    // space bar
    const x = gap + 4 * (kw + gap);
    const y = gap + 5 * (kh + gap);
    ctx.fillStyle = "rgba(255, 61, 66, 0.22)";
    ctx.fillRect(x - 1, y - 1, 6 * kw + 5 * gap + 2, kh + 2);
    ctx.fillStyle = "#231b1b";
    ctx.fillRect(x, y, 6 * kw + 5 * gap, kh);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
}

function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
    g.addColorStop(0, "rgba(0,0,0,0.9)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
}

const metal = { color: "#4a4141", metalness: 0.4, roughness: 0.38 };

export default function LaptopScene() {
  const rig = useRef();
  const lid = useRef();
  const screenLight = useRef();
  const screenMat = useRef();
  const { texture, draw } = useTerminal();
  const keyboard = useKeyboard();
  const shadow = useShadowTexture();
  const openFor = useRef(0);

  useFrame((state, delta) => {
    const p = store.laptop;
    const eased = THREE.MathUtils.smootherstep(p, 0, 1);
    lid.current.rotation.x = damp(lid.current.rotation.x, THREE.MathUtils.lerp(CLOSED, OPEN, eased), 6, delta);
    const lit = range(p, 0.55, 0.9);
    screenMat.current.color.setScalar(0.08 + lit * 0.92);
    screenLight.current.intensity = lit * 6;

    // Type the command once the lid is open, then stream the results; loop.
    if (p > 0.85) openFor.current += delta;
    else if (p < 0.4) openFor.current = 0;
    const cycle = store.reduced ? 99 : openFor.current % 11;
    const chars = Math.min(COMMAND.length, Math.floor(Math.max(0, cycle - 0.4) * 14));
    const lines = cycle < 2 ? 0 : Math.min(OUTPUT.length, Math.floor((cycle - 2) * 4.5));
    // Only redraw (and re-upload) the screen once the lid is open enough to see it.
    if (p > 0.3) draw(chars, lines, Math.floor(state.clock.elapsedTime * 2) % 2 === 0);

    rig.current.rotation.y = damp(rig.current.rotation.y, -0.42 + store.pointer.x * 0.18, 2, delta);

    // Keep laptop and mug (about 5.2 x 3.4 units) in frame for any view shape.
    const cam = state.camera;
    const k = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const dist = Math.max(4.7 / (k * cam.aspect), 3.1 / k);
    cam.position.set(0, dist * 0.38, dist);
    cam.lookAt(0.05, 0.8, 0);
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 2.5, 6.3]} fov={FOV} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[-3, 5, 4]} intensity={2.6} />
      <pointLight position={[3, 2.5, -2.5]} color={RED} intensity={30} distance={9} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2} position={[0, 4, 3]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={3} position={[4, 1, -2]} scale={[2, 4, 1]} color={RED} />
      </Environment>

      <group ref={rig} position={[0.35, 0, 0]}>
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, 0.1]}>
          <planeGeometry args={[5.4, 3.6]} />
          <meshBasicMaterial map={shadow} transparent opacity={0.75} depthWrite={false} />
        </mesh>

        {/* base */}
        <RoundedBox args={[3.2, 0.1, 2.1]} radius={0.04} smoothness={3} position={[0, 0.05, 0]}>
          <meshStandardMaterial {...metal} />
        </RoundedBox>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.101, -0.28]}>
          <planeGeometry args={[2.8, 0.98]} />
          <meshStandardMaterial map={keyboard} roughness={0.8} emissive="#ffffff" emissiveMap={keyboard} emissiveIntensity={0.25} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.101, 0.6]}>
          <planeGeometry args={[1.1, 0.6]} />
          <meshStandardMaterial color="#2a2222" metalness={0.5} roughness={0.4} />
        </mesh>

        {/* lid, hinged at the back edge of the base */}
        <group ref={lid} position={[0, 0.1, -1.03]} rotation-x={CLOSED}>
          <RoundedBox args={[3.2, 2.06, 0.07]} radius={0.03} smoothness={3} position={[0, 1.03, -0.035]}>
            <meshStandardMaterial {...metal} />
          </RoundedBox>
          <mesh position={[0, 1.05, 0.002]}>
            <planeGeometry args={[2.98, 1.86]} />
            <meshBasicMaterial ref={screenMat} map={texture} toneMapped={false} />
          </mesh>
          <pointLight ref={screenLight} position={[0, 1.1, 0.8]} color="#ffb3b3" intensity={0} distance={3} />
        </group>

        {/* mug */}
        <group position={[-2.25, 0, 0.55]}>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.27, 0.25, 0.6, 40]} />
            <meshStandardMaterial color="#141010" roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.585, 0]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.24, 32]} />
            <meshStandardMaterial color="#2a1408" roughness={0.2} />
          </mesh>
          <mesh position={[0.29, 0.32, 0]} rotation-z={-Math.PI / 2}>
            <torusGeometry args={[0.12, 0.035, 12, 24, Math.PI]} />
            <meshStandardMaterial color="#141010" roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.2705, 0.2705, 0.03, 40, 1, true]} />
            <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={0.3} />
          </mesh>
        </group>
      </group>
    </>
  );
}
