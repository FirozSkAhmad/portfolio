import { memo, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Edges, Line, PerspectiveCamera, Text } from "@react-three/drei";
import * as THREE from "three";
import { caseStudies, systemEdges, systemNodes } from "../data/profile";
import { store, damp } from "../lib/store";

const FONT = "/fonts/archivo-600.woff";
const RED = new THREE.Color("#ff3d42");
const DIM_LINE = new THREE.Color("#6a5354");
const DIM_EDGE = new THREE.Color("#4d3a3b");
const LABEL_ON = new THREE.Color("#ffffff");
const LABEL_OFF = new THREE.Color("#8d7f7f");
const FOV = 36;

const nodeById = Object.fromEntries(systemNodes.map((n) => [n.id, n]));

// Per case study: which nodes it lights up (null = all of them) and where the
// camera drifts to. Worked out once so the frame loop allocates nothing.
const activeSets = caseStudies.map((c) => (c.nodes === "all" ? null : new Set(c.nodes)));
const focusPoints = caseStudies.map((c, i) => {
  const list = activeSets[i] ? systemNodes.filter((n) => activeSets[i].has(n.id)) : systemNodes;
  const sum = list.reduce((v, n) => v.add(new THREE.Vector3(...n.pos)), new THREE.Vector3());
  return sum.divideScalar(list.length).multiplyScalar(0.15);
});

function isActive(id) {
  const set = activeSets[store.activeCase];
  return !set || set.has(id);
}

// Eases a 0..1 glow towards its target; returns false once it has settled so
// callers can skip material updates on idle frames.
function stepGlow(ref, on, delta) {
  const target = on ? 1 : 0;
  if (Math.abs(ref.current - target) < 0.002) {
    if (ref.current === target) return false;
    ref.current = target;
    return true;
  }
  ref.current = damp(ref.current, target, 5, delta);
  return true;
}

function Node({ node }) {
  const mesh = useRef();
  const edges = useRef();
  const label = useRef();
  const glow = useRef(0);
  const color = useMemo(() => new THREE.Color(), []);
  const size = node.main ? [2.3, 0.9, 0.42] : [1.62, 0.62, 0.3];

  useFrame((state, delta) => {
    if (!stepGlow(glow, isActive(node.id), delta)) return;
    const g = glow.current;
    mesh.current.material.emissiveIntensity = g * 0.32;
    edges.current.material.color.copy(color.copy(DIM_EDGE).lerp(RED, g));
    label.current.color = color.copy(LABEL_OFF).lerp(LABEL_ON, g).getHex();
    const s = 1 + g * 0.06;
    mesh.current.parent.scale.setScalar(s);
  });

  return (
    <group position={node.pos}>
      <mesh ref={mesh}>
        <boxGeometry args={size} />
        <meshStandardMaterial color="#1a1313" emissive="#ff2a30" emissiveIntensity={0} roughness={0.6} metalness={0.3} />
        <Edges ref={edges} color="#4d3a3b" />
      </mesh>
      <Text
        ref={label}
        font={FONT}
        fontSize={node.main ? 0.2 : 0.155}
        anchorX="center"
        anchorY="middle"
        position={[0, 0, size[2] / 2 + 0.01]}
        color="#8d7f7f"
      >
        {node.label}
      </Text>
    </group>
  );
}

function Link({ from, to, seed }) {
  const line = useRef();
  const packets = useRef([]);
  const glow = useRef(0);
  const a = nodeById[from].pos;
  const b = nodeById[to].pos;
  const curve = useMemo(() => {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const mid = start.clone().lerp(end, 0.5);
    mid.z += 0.9;
    return new THREE.QuadraticBezierCurve3(start, mid, end);
  }, [a, b]);
  const points = useMemo(() => curve.getPoints(40), [curve]);
  const phase = useRef(seed * 0.37);

  useFrame((state, delta) => {
    const changed = stepGlow(glow, isActive(from) && isActive(to), delta);
    const g = glow.current;
    if (changed) {
      const mat = line.current.material;
      mat.color.copy(DIM_LINE).lerp(RED, g);
      mat.opacity = 0.45 + g * 0.55;
      mat.linewidth = 1 + g * 1.4;
    }
    phase.current += delta * (0.18 + g * 0.35);
    packets.current.forEach((p, i) => {
      curve.getPoint((phase.current + i * 0.5) % 1, p.position);
      if (changed) {
        p.scale.setScalar(0.6 + g * 0.9);
        p.material.color.copy(DIM_EDGE).lerp(RED, g);
      }
    });
  });

  return (
    <group>
      <Line ref={line} points={points} color="#6a5354" lineWidth={1} transparent opacity={0.45} />
      {[0, 1].map((i) => (
        <mesh key={i} ref={(el) => (packets.current[i] = el)} scale={0.6}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshBasicMaterial color="#4d3a3b" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function SystemScene() {
  const group = useRef();
  const look = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    const cam = state.camera;
    // Fit the graph (about 10 x 6.4 units) whatever the view's shape.
    const k = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const dist = Math.max(10.2 / (k * cam.aspect), 6.6 / k);
    cam.position.z = damp(cam.position.z, dist, 3, delta);

    // Drift the camera towards the nodes the current case study is about.
    const target = focusPoints[store.activeCase] ?? focusPoints[0];
    look.current.set(damp(look.current.x, target.x, 2, delta), damp(look.current.y, target.y, 2, delta), 0);
    cam.position.x = damp(cam.position.x, look.current.x + store.pointer.x * 0.6, 2, delta);
    cam.position.y = damp(cam.position.y, look.current.y + store.pointer.y * 0.4, 2, delta);
    cam.lookAt(look.current);

    const t = state.clock.elapsedTime;
    group.current.rotation.y = Math.sin(t * 0.2) * 0.12;
    group.current.rotation.x = Math.cos(t * 0.17) * 0.05;
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 12]} fov={FOV} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 4, 6]} intensity={1.6} />
      <pointLight position={[0, 0, 2.5]} color="#ff3d42" intensity={10} distance={7} />
      <group ref={group}>
        {systemEdges.map(([from, to], i) => (
          <Link key={`${from}-${to}`} from={from} to={to} seed={i} />
        ))}
        {systemNodes.map((n) => (
          <Node key={n.id} node={n} />
        ))}
      </group>
    </>
  );
}

// The parent section re-renders whenever the active case changes; the scene
// reads that from the store instead, so skip those re-renders.
export default memo(SystemScene);
