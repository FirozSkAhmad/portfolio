import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Float, Grid, Lightformer, Line, PerspectiveCamera, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { store, damp } from "../lib/store";

const RED = "#ff3d42";

// FuelGenie: a bowser looping a delivery route between pumps and customers.
const ROUTE = [
  [-3.2, 0, -0.6],
  [-1.8, 0, 1.2],
  [0, 0, 0.5],
  [1.4, 0, 1.5],
  [3.0, 0, 0.4],
  [2.4, 0, -1.4],
  [0.4, 0, -1.0],
  [-1.4, 0, -1.8],
];
const PUMPS = [0, 5];
const CUSTOMERS = [1, 3, 6];

function Pump({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[0.2, 0.44, 0.16]} />
        <meshStandardMaterial color="#e9e1de" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.47, 0]}>
        <boxGeometry args={[0.22, 0.06, 0.18]} />
        <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

function Customer({ position, offset }) {
  const ring = useRef();
  useFrame((state) => {
    const k = (state.clock.elapsedTime * 0.6 + offset) % 1;
    ring.current.scale.setScalar(1 + k * 3.2);
    ring.current.material.opacity = (1 - k) * 0.8;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.18, 24]} />
        <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={0.8} />
      </mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.01, 0]}>
        <ringGeometry args={[0.13, 0.16, 40]} />
        <meshBasicMaterial color={RED} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

function Bowser() {
  return (
    <group>
      <mesh position={[0, 0.13, 0.24]}>
        <boxGeometry args={[0.22, 0.2, 0.16]} />
        <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={0.25} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.14, -0.06]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.11, 0.11, 0.42, 24]} />
        <meshStandardMaterial color="#d9d1ce" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function RouteScene({ index }) {
  const group = useRef();
  const truck = useRef();
  const glow = useRef();
  const progress = useRef(0);
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(ROUTE.map((p) => new THREE.Vector3(...p)), true, "catmullrom", 0.5),
    []
  );
  const points = useMemo(() => curve.getSpacedPoints(240), [curve]);

  useFrame((state, delta) => {
    const hovered = store.hoverProject === index;
    progress.current = (progress.current + delta * (hovered ? 0.085 : 0.04)) % 1;
    const p = curve.getPointAt(progress.current);
    truck.current.position.copy(p);
    // Steer by the route's direction in the scene's own space (lookAt works in
    // world space, which breaks while the parent group rotates). The cab is +z.
    const dir = curve.getTangentAt(progress.current);
    truck.current.rotation.set(0, Math.atan2(dir.x, dir.z), 0);
    glow.current.position.set(p.x, 0.6, p.z);
    const t = state.clock.elapsedTime;
    group.current.rotation.y = damp(group.current.rotation.y, Math.sin(t * 0.15) * 0.3 + (hovered ? 0.35 : 0), 2, delta);
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 5.4, 6.2]} fov={34} onUpdate={(c) => c.lookAt(0, -0.2, 0)} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 6, 4]} intensity={2} />
      <group ref={group}>
        <Grid
          args={[16, 16]}
          position={[0, -0.01, 0]}
          cellSize={0.5}
          cellThickness={0.6}
          cellColor="#3a1517"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#7a1a1f"
          fadeDistance={12}
          fadeStrength={2}
          infiniteGrid
        />
        <Line points={points} color={RED} lineWidth={7} transparent opacity={0.15} />
        <Line points={points} color={RED} lineWidth={2} />
        {PUMPS.map((i) => (
          <Pump key={i} position={ROUTE[i]} />
        ))}
        {CUSTOMERS.map((i, k) => (
          <Customer key={i} position={ROUTE[i]} offset={k * 0.33} />
        ))}
        <group ref={truck}>
          <Bowser />
        </group>
        <pointLight ref={glow} color={RED} intensity={6} distance={3} />
      </group>
    </>
  );
}

// DressCode: a hanger with a barcode price tag over a belt of outgoing parcels.
function Hanger() {
  const geometry = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * 1.15 - (i / 14) * Math.PI * 1.45;
      pts.push(new THREE.Vector3(Math.cos(a) * 0.22, 1.25 + Math.sin(a) * 0.22, 0));
    }
    pts.push(
      new THREE.Vector3(0, 0.88, 0),
      new THREE.Vector3(-1.35, 0.05, 0),
      new THREE.Vector3(-1.3, -0.08, 0),
      new THREE.Vector3(1.3, -0.08, 0),
      new THREE.Vector3(1.35, 0.05, 0),
      new THREE.Vector3(0.02, 0.88, 0)
    );
    const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.1);
    return new THREE.TubeGeometry(curve, 220, 0.045, 12, false);
  }, []);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color="#d8d0ce" metalness={0.85} roughness={0.22} />
    </mesh>
  );
}

const BARS = [0.02, 0.01, 0.03, 0.01, 0.015, 0.025, 0.01, 0.02, 0.01, 0.03, 0.015, 0.01];

function PriceTag() {
  const tag = useRef();
  useFrame((state) => {
    tag.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.3) * 0.12;
  });
  let x = -0.15;
  return (
    <group position={[0.75, -0.1, 0]}>
      <mesh position={[0, -0.16, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 0.32, 6]} />
        <meshBasicMaterial color="#9a8e8e" />
      </mesh>
      <group ref={tag} position={[0, -0.32, 0]}>
        <RoundedBox args={[0.42, 0.62, 0.02]} radius={0.02} smoothness={2} position={[0, -0.31, 0]}>
          <meshStandardMaterial color="#efe7e3" roughness={0.6} />
        </RoundedBox>
        <mesh position={[0, -0.08, 0.012]}>
          <planeGeometry args={[0.42, 0.14]} />
          <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={0.35} />
        </mesh>
        {BARS.map((w, i) => {
          const cx = x + w / 2;
          x += w + 0.008;
          return (
            <mesh key={i} position={[cx, -0.42, 0.012]}>
              <planeGeometry args={[w, 0.16]} />
              <meshBasicMaterial color="#1a1313" />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

const PARCELS = 6;
const BELT = 8;

export function ParcelScene({ index }) {
  const parcels = useRef([]);
  const offset = useRef(0);
  const group = useRef();

  useFrame((state, delta) => {
    const hovered = store.hoverProject === index;
    offset.current += delta * (hovered ? 1.3 : 0.55);
    parcels.current.forEach((m, i) => {
      const x = ((offset.current + (i * BELT) / PARCELS) % BELT) - BELT / 2;
      m.position.x = x;
      m.scale.setScalar(1 - THREE.MathUtils.smoothstep(Math.abs(x), BELT / 2 - 0.8, BELT / 2));
    });
    group.current.rotation.y = damp(group.current.rotation.y, -0.25 + store.pointer.x * 0.15, 2, delta);
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0.6, 6.4]} fov={34} onUpdate={(c) => c.lookAt(0, -0.1, 0)} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <pointLight position={[-2.5, 0.5, 2]} color={RED} intensity={14} distance={8} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={3} position={[2, 3, 4]} scale={[5, 2, 1]} />
        <Lightformer form="ring" intensity={3} position={[-3, 0, -2]} scale={3} color={RED} />
      </Environment>
      <group ref={group}>
        <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.4}>
          <group position={[0, 0.3, 0]} scale={0.9}>
            <Hanger />
            <PriceTag />
          </group>
        </Float>
        <mesh position={[0, -1.42, 0.5]}>
          <boxGeometry args={[BELT, 0.08, 0.9]} />
          <meshStandardMaterial color="#1c1515" roughness={0.7} />
        </mesh>
        {Array.from({ length: PARCELS }, (_, i) => (
          <group key={i} ref={(el) => (parcels.current[i] = el)} position={[0, -1.18, 0.5]}>
            <mesh>
              <boxGeometry args={[0.56, 0.4, 0.5]} />
              <meshStandardMaterial color="#3a2e2b" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.202, 0]}>
              <boxGeometry args={[0.12, 0.005, 0.51]} />
              <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={0.3} />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}

// MAC (clinic & franchise management): a head-office clinic under a floating
// medical cross, linked to the branch clinics it manages.
const BRANCHES = Array.from({ length: 5 }, (_, i) => {
  const a = (i / 5) * Math.PI * 2 + 0.3;
  return [Math.cos(a) * 2.6, 0, Math.sin(a) * 1.7];
});

function MedicalCross() {
  const material = <meshPhysicalMaterial color="#d21f26" roughness={0.2} clearcoat={1} clearcoatRoughness={0.1} />;
  return (
    <group>
      <RoundedBox args={[0.9, 0.3, 0.3]} radius={0.06} smoothness={4}>
        {material}
      </RoundedBox>
      <RoundedBox args={[0.3, 0.9, 0.3]} radius={0.06} smoothness={4}>
        {material}
      </RoundedBox>
    </group>
  );
}

function RoofCross({ y, size }) {
  return (
    <group position={[0, y, 0]} rotation-x={-Math.PI / 2}>
      <mesh>
        <boxGeometry args={[size, size * 0.3, 0.02]} />
        <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={0.5} />
      </mesh>
      <mesh>
        <boxGeometry args={[size * 0.3, size, 0.02]} />
        <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function Clinic({ position, offset }) {
  const ring = useRef();
  useFrame((state) => {
    const k = (state.clock.elapsedTime * 0.5 + offset) % 1;
    ring.current.scale.setScalar(1 + k * 1.1);
    ring.current.material.opacity = (1 - k) * 0.7;
  });
  return (
    <group position={position}>
      <RoundedBox args={[0.62, 0.42, 0.62]} radius={0.05} smoothness={3} position={[0, 0.21, 0]}>
        <meshStandardMaterial color="#e9e1de" roughness={0.45} />
      </RoundedBox>
      <RoofCross y={0.425} size={0.3} />
      <mesh position={[0, 0.12, 0.311]}>
        <planeGeometry args={[0.14, 0.22]} />
        <meshStandardMaterial color="#2a2020" />
      </mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.01, 0]}>
        <ringGeometry args={[0.44, 0.47, 48]} />
        <meshBasicMaterial color={RED} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

function Link({ to, offset, index }) {
  const packet = useRef();
  const phase = useRef(offset);
  const curve = useMemo(() => {
    const start = new THREE.Vector3(0, 0.05, 0);
    const end = new THREE.Vector3(to[0], 0.05, to[2]);
    const mid = start.clone().lerp(end, 0.5);
    mid.y = 0.7;
    return new THREE.QuadraticBezierCurve3(start, mid, end);
  }, [to]);
  const points = useMemo(() => curve.getPoints(32), [curve]);
  useFrame((_, delta) => {
    phase.current = (phase.current + delta * (store.hoverProject === index ? 0.9 : 0.4)) % 1;
    packet.current.position.copy(curve.getPoint(phase.current));
  });
  return (
    <group>
      <Line points={points} color={RED} lineWidth={1.4} transparent opacity={0.55} />
      <mesh ref={packet}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshBasicMaterial color="#ff8a8d" toneMapped={false} />
      </mesh>
    </group>
  );
}

export function ClinicScene({ index }) {
  const group = useRef();
  const cross = useRef();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const hovered = store.hoverProject === index;
    group.current.rotation.y = damp(group.current.rotation.y, Math.sin(t * 0.15) * 0.3 + (hovered ? 0.35 : 0), 2, delta);
    cross.current.rotation.y += delta * (hovered ? 1.2 : 0.5);
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 5, 7.6]} fov={34} onUpdate={(c) => c.lookAt(0, 0.35, 0)} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 6, 4]} intensity={2} />
      <pointLight position={[0, 2.4, 1.2]} color={RED} intensity={8} distance={5} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={3} position={[2, 3, 4]} scale={[5, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-4, 1, 2]} scale={[2, 4, 1]} color="#ff9a9a" />
      </Environment>
      <group ref={group}>
        <Grid
          args={[16, 16]}
          position={[0, -0.01, 0]}
          cellSize={0.5}
          cellThickness={0.6}
          cellColor="#3a1517"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#7a1a1f"
          fadeDistance={12}
          fadeStrength={2}
          infiniteGrid
        />
        {BRANCHES.map((pos, i) => (
          <Link key={i} to={pos} offset={i * 0.2} index={index} />
        ))}
        {BRANCHES.map((pos, i) => (
          <Clinic key={i} position={pos} offset={i * 0.27} />
        ))}
        <RoundedBox args={[1.05, 0.72, 1.05]} radius={0.06} smoothness={3} position={[0, 0.36, 0]}>
          <meshStandardMaterial color="#f1ebe8" roughness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1.07, 0.08, 1.07]} />
          <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={0.4} />
        </mesh>
        <Float speed={1.6} rotationIntensity={0.2} floatIntensity={0.5}>
          <group ref={cross} position={[0, 1.55, 0]}>
            <MedicalCross />
          </group>
        </Float>
      </group>
    </>
  );
}
