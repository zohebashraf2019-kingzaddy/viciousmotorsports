"use client";

import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshReflectorMaterial, Sparkles } from "@react-three/drei";
import { BrakeAssembly, Fender, Suspension, TIRE_R, Wheel, caliperMat, springMat } from "./WheelAssembly";

/* ---------- easing helpers ---------- */
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* Camera keyframes: [progress, position, target] */
const KEYS: [number, [number, number, number], [number, number, number]][] = [
  [0.0, [3.2, 0.7, 9.5], [0, 0, 0]],
  [0.14, [1.4, 0.3, 5.4], [0, 0.05, 0]],
  [0.3, [-2.2, 0.2, 4.6], [-0.5, 1.2, -0.4]],
  [0.46, [0.9, 1.7, 2.7], [0.05, 1.3, 0]],
  [0.6, [4.6, 2.0, 3.4], [2.6, 1.3, 1.4]],
  [0.76, [0.0, 0.3, 4.8], [0, 0.15, 0]],
  [0.9, [3.6, 1.4, 9.0], [0, 0.1, 0]],
  [1.0, [3.8, 1.6, 10.5], [0, 0.2, 0]],
];

function sampleKeys(p: number, pos: THREE.Vector3, tgt: THREE.Vector3) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
  const [p0, a0, t0] = KEYS[i];
  const [p1, a1, t1] = KEYS[i + 1];
  const t = ss(p0, p1, p);
  pos.set(lerp(a0[0], a1[0], t), lerp(a0[1], a1[1], t), lerp(a0[2], a1[2], t));
  tgt.set(lerp(t0[0], t1[0], t), lerp(t0[1], t1[1], t), lerp(t0[2], t1[2], t));
}

function Rig({ progress, lite }: { progress: MutableRefObject<number>; lite: boolean }) {
  const chassis = useRef<THREE.Group>(null);
  const wheelMount = useRef<THREE.Group>(null);
  const wheel = useRef<THREE.Group>(null);
  const liftArm = useRef<THREE.Group>(null);
  const lasers = useRef<THREE.Group>(null);
  const laserMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffd000", transparent: true, opacity: 0, toneMapped: false }), []);
  const targetMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0b0b0b", transparent: true, opacity: 0 }), []);
  const dotMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0 }), []);
  const camPos = useMemo(() => new THREE.Vector3(), []);
  const camTgt = useMemo(() => new THREE.Vector3(), []);
  const smoothTgt = useRef(new THREE.Vector3());
  const smooth = useRef(0);
  const extraSpin = useRef(0);
  const { camera } = useThree();

  useFrame((state, dt) => {
    // damp toward scroll progress for a silky, still-reversible feel
    smooth.current = THREE.MathUtils.damp(smooth.current, progress.current, 6, dt);
    const p = smooth.current;

    // 01 roll in
    const rollX = lerp(7, 0, ss(0, 0.14, p));
    // 02 lift up / 06 lower
    const lift = ss(0.16, 0.28, p) * (1 - ss(0.84, 0.95, p)) * 1.3;
    // 03 wheel off: out along z, then aside along x
    const off = ss(0.32, 0.39, p) * (1 - ss(0.66, 0.72, p));
    const aside = ss(0.39, 0.47, p) * (1 - ss(0.62, 0.68, p));
    // 04 turn wheel to show tread
    const turn = ss(0.5, 0.58, p) * (1 - ss(0.6, 0.66, p));
    // 05 camber correction
    const align = ss(0.7, 0.74, p) * (1 - ss(0.82, 0.86, p));
    const camber = lerp(-0.14, 0, ss(0.74, 0.81, p)) * ss(0.68, 0.72, p) * (1 - ss(0.82, 0.86, p));

    if (chassis.current) chassis.current.position.set(0, lift, 0);
    if (liftArm.current) liftArm.current.position.y = lift;

    if (wheelMount.current) {
      wheelMount.current.position.set(rollX + aside * 2.6, 0, off * 1.5);
      wheelMount.current.rotation.set(camber, -turn * 1.05, 0);
    }
    if (wheel.current) {
      const tiresWeight = ss(0.48, 0.52, p) * (1 - ss(0.64, 0.68, p));
      extraSpin.current += dt * 0.9 * tiresWeight;
      // moving toward -x rolls counter-clockwise (seen from +z): angle = distance / radius
      wheel.current.rotation.z = (7 - rollX) / TIRE_R + extraSpin.current;
    }

    // highlights
    const brakeGlow = ss(0.4, 0.46, p) * (1 - ss(0.5, 0.56, p));
    caliperMat.emissiveIntensity = brakeGlow * (0.55 + Math.sin(state.clock.elapsedTime * 3) * 0.15);
    springMat.emissiveIntensity = ss(0.2, 0.27, p) * (1 - ss(0.31, 0.36, p)) * 0.7;

    laserMat.opacity = align * (0.75 + Math.sin(state.clock.elapsedTime * 8) * 0.1);
    targetMat.opacity = align;
    dotMat.opacity = align;
    if (lasers.current) lasers.current.visible = align > 0.01;

    // camera
    sampleKeys(p, camPos, camTgt);
    const mx = state.pointer.x * 0.25;
    const my = state.pointer.y * 0.12;
    camera.position.set(camPos.x + mx, camPos.y + my, camPos.z);
    smoothTgt.current.lerp(camTgt, 0.12);
    camera.lookAt(smoothTgt.current);
  });

  return (
    <>
      {/* yellow two-post lift */}
      <group position={[-3.3, 0, -1.2]}>
        <mesh position={[0, 1.4, 0]} castShadow>
          <boxGeometry args={[0.38, 4.8, 0.38]} />
          <meshStandardMaterial color="#e0b400" roughness={0.55} metalness={0.3} />
        </mesh>
        <group ref={liftArm}>
          <mesh position={[1.25, -0.48, 0.55]} rotation={[0, -0.35, 0]} castShadow>
            <boxGeometry args={[2.6, 0.12, 0.26]} />
            <meshStandardMaterial color="#ffd000" roughness={0.5} metalness={0.3} />
          </mesh>
        </group>
      </group>

      <group ref={chassis}>
        <Fender lite={lite} />
        <Suspension lite={lite} />
        <BrakeAssembly lite={lite} />
        <group ref={wheelMount}>
          <Wheel ref={wheel} lite={lite} />
          {/* alignment head + target, appears in chapter 05 */}
          <group ref={lasers} visible={false}>
            <mesh position={[0, 0, 0.42]} material={targetMat}>
              <planeGeometry args={[0.62, 0.62]} />
            </mesh>
            {Array.from({ length: 16 }).map((_, i) => (
              <mesh key={i} position={[-0.21 + (i % 4) * 0.14, -0.21 + Math.floor(i / 4) * 0.14, 0.425]} material={dotMat}>
                <circleGeometry args={[0.035, 16]} />
              </mesh>
            ))}
            <mesh position={[3.2, 0.0, 0.42]} material={laserMat}>
              <boxGeometry args={[6, 0.006, 0.006]} />
            </mesh>
            <mesh position={[0, 0, 0.42]} rotation={[0, 0, Math.PI / 2]} material={laserMat}>
              <boxGeometry args={[2.6, 0.006, 0.006]} />
            </mesh>
          </group>
        </group>
      </group>
    </>
  );
}

function Floor({ lite }: { lite: boolean }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -TIRE_R - 0.002, 0]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      {lite ? (
        <meshStandardMaterial color="#0c0c0c" roughness={0.55} metalness={0.2} />
      ) : (
        <MeshReflectorMaterial
          blur={[400, 120]}
          resolution={512}
          mixBlur={1}
          mixStrength={18}
          roughness={0.85}
          depthScale={1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0b0b0b"
          metalness={0.6}
          mirror={0}
        />
      )}
    </mesh>
  );
}

export default function GarageScene({ progress }: { progress: MutableRefObject<number> }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [lite, setLite] = useState(false);

  useEffect(() => {
    const cores = navigator.hardwareConcurrency || 4;
    setLite(window.innerWidth < 768 || cores <= 4);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        shadows={!lite}
        dpr={lite ? [1, 1.4] : [1, 1.8]}
        frameloop={visible ? "always" : "never"}
        camera={{ fov: 32, position: [3.2, 0.7, 9.5], near: 0.1, far: 60 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          window.dispatchEvent(new Event("vms:scene-ready"));
        }}
      >
        <color attach="background" args={["#080808"]} />
        <fog attach="fog" args={["#080808", 9, 24]} />

        <ambientLight intensity={0.12} />
        <spotLight position={[1.5, 7, 4]} angle={0.42} penumbra={0.8} intensity={140} color="#ffd9a0" castShadow shadow-mapSize={[1024, 1024]} />
        <pointLight position={[-4, 1.5, 2]} intensity={22} color="#c4161c" />
        <pointLight position={[5, 0.5, 3]} intensity={14} color="#ffd000" />

        <Environment resolution={lite ? 64 : 256}>
          <Lightformer form="rect" intensity={3} position={[0, 5, -2]} scale={[10, 1.2, 1]} color="#fff3d6" />
          <Lightformer form="rect" intensity={1.6} position={[-6, 1, 1]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color="#ffffff" />
          <Lightformer form="rect" intensity={1.2} position={[6, 1, 1]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} color="#ffd000" />
          <Lightformer form="ring" intensity={2} position={[0, 2, 6]} scale={3} color="#ffffff" />
        </Environment>

        <Rig progress={progress} lite={lite} />
        <Floor lite={lite} />
        <Sparkles count={lite ? 25 : 60} scale={[12, 5, 8]} position={[0, 1.5, 0]} size={2} speed={0.25} color="#ffd000" opacity={0.35} />
      </Canvas>
    </div>
  );
}
