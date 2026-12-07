"use client";

import { forwardRef, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";

/**
 * Fully procedural corner assembly — no external models to license or download:
 * tire + split-spoke wheel, drilled rotor, caliper, knuckle, control arm and coilover.
 * Wheel axis = Z (faces the camera). 1 unit ≈ 14 inches.
 */

export const TIRE_R = 1.0;

const mats = {
  rubber: new THREE.MeshStandardMaterial({ color: "#141414", roughness: 0.92, metalness: 0 }),
  tread: new THREE.MeshStandardMaterial({ color: "#0f0f0f", roughness: 1 }),
  rimDark: new THREE.MeshStandardMaterial({ color: "#1d1d21", roughness: 0.28, metalness: 1 }),
  polished: new THREE.MeshStandardMaterial({ color: "#e4e4ea", roughness: 0.06, metalness: 1 }),
  rotor: new THREE.MeshStandardMaterial({ color: "#8d8d93", roughness: 0.32, metalness: 1 }),
  steelDark: new THREE.MeshStandardMaterial({ color: "#202024", roughness: 0.55, metalness: 0.8 }),
  chrome: new THREE.MeshStandardMaterial({ color: "#cfcfd6", roughness: 0.1, metalness: 1 }),
  hole: new THREE.MeshStandardMaterial({ color: "#050505", roughness: 1 }),
};

export const caliperMat = new THREE.MeshPhysicalMaterial({
  color: "#c4161c",
  roughness: 0.25,
  metalness: 0.2,
  clearcoat: 1,
  clearcoatRoughness: 0.08,
  emissive: new THREE.Color("#ff2a1f"),
  emissiveIntensity: 0,
});
export const springMat = new THREE.MeshStandardMaterial({
  color: "#ffd000",
  roughness: 0.3,
  metalness: 0.4,
  emissive: new THREE.Color("#ffd000"),
  emissiveIntensity: 0,
});
export const fenderMat = new THREE.MeshPhysicalMaterial({
  color: "#c4161c",
  roughness: 0.18,
  metalness: 0.6,
  clearcoat: 1,
  clearcoatRoughness: 0.05,
});

/* ----------------------------- Tire ----------------------------- */

function Tire({ lite }: { lite: boolean }) {
  const geo = useMemo(() => {
    const p = [
      [0.72, -0.31], [0.9, -0.31], [0.965, -0.295], [0.995, -0.25], [1.0, -0.18],
      [1.0, 0.18], [0.995, 0.25], [0.965, 0.295], [0.9, 0.31], [0.72, 0.31],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.LatheGeometry(p, lite ? 64 : 112);
    g.rotateX(Math.PI / 2);
    return g;
  }, [lite]);

  const blocks = lite ? 44 : 72;
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    for (let i = 0; i < blocks; i++) {
      const a = (i / blocks) * Math.PI * 2;
      for (let row = 0; row < 2; row++) {
        const z = row === 0 ? -0.13 : 0.13;
        const off = row === 0 ? 0 : Math.PI / blocks; // staggered tread pattern
        m.position.set(Math.cos(a + off) * 1.005, Math.sin(a + off) * 1.005, z);
        m.rotation.set(0, 0, a + off + (row === 0 ? 0.25 : -0.25));
        m.updateMatrix();
        ref.current!.setMatrixAt(i * 2 + row, m.matrix);
      }
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [blocks]);

  return (
    <group>
      <mesh geometry={geo} material={mats.rubber} castShadow />
      <instancedMesh ref={ref} args={[undefined, undefined, blocks * 2]} material={mats.tread} castShadow>
        <boxGeometry args={[0.045, 0.095, 0.2]} />
      </instancedMesh>
    </group>
  );
}

/* ----------------------------- Wheel ----------------------------- */

function Rim({ lite }: { lite: boolean }) {
  const seg = lite ? 48 : 96;
  const spokes = 7;
  return (
    <group>
      {/* barrel */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.rimDark}>
        <cylinderGeometry args={[0.71, 0.71, 0.6, seg, 1, true]} />
      </mesh>
      {/* polished lips (WELD-style) */}
      <mesh position={[0, 0, 0.3]} material={mats.polished}>
        <torusGeometry args={[0.715, 0.03, 16, seg]} />
      </mesh>
      <mesh position={[0, 0, 0.26]} material={mats.polished}>
        <ringGeometry args={[0.6, 0.715, seg]} />
      </mesh>
      <mesh position={[0, 0, -0.3]} material={mats.rimDark}>
        <torusGeometry args={[0.715, 0.025, 12, seg]} />
      </mesh>
      {/* split spokes */}
      {Array.from({ length: spokes }).map((_, i) => {
        const a = (i / spokes) * Math.PI * 2;
        return [-0.075, 0.075].map((d) => (
          <group key={`${i}${d}`} rotation={[0, 0, a + d]}>
            <mesh position={[0.4, 0, 0.18]} rotation={[0, -0.18, 0]} material={mats.rimDark} castShadow>
              <boxGeometry args={[0.5, 0.055, 0.07]} />
            </mesh>
          </group>
        ));
      })}
      {/* hub, cap, lugs */}
      <mesh position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]} material={mats.rimDark}>
        <cylinderGeometry args={[0.18, 0.2, 0.12, 40]} />
      </mesh>
      <mesh position={[0, 0, 0.23]} rotation={[Math.PI / 2, 0, 0]} material={mats.polished}>
        <cylinderGeometry args={[0.075, 0.075, 0.04, 32]} />
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.235]} rotation={[Math.PI / 2, 0, 0]} material={mats.chrome}>
            <cylinderGeometry args={[0.022, 0.022, 0.05, 6]} />
          </mesh>
        );
      })}
    </group>
  );
}

export const Wheel = forwardRef<THREE.Group, { lite: boolean }>(function Wheel({ lite }, ref) {
  return (
    <group ref={ref}>
      <Tire lite={lite} />
      <Rim lite={lite} />
    </group>
  );
});

/* ----------------------------- Brakes ----------------------------- */

export function BrakeAssembly({ lite }: { lite: boolean }) {
  const holes = useRef<THREE.InstancedMesh>(null);
  const count = lite ? 36 : 60;
  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const ring = i % 3;
      const a = (i / count) * Math.PI * 2 + ring * 0.07;
      const r = 0.38 + ring * 0.075;
      m.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.04);
      m.rotation.set(Math.PI / 2, 0, 0);
      m.updateMatrix();
      holes.current!.setMatrixAt(i, m.matrix);
    }
    holes.current!.instanceMatrix.needsUpdate = true;
  }, [count]);

  return (
    <group>
      {/* rotor */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.rotor} castShadow receiveShadow>
        <cylinderGeometry args={[0.6, 0.6, 0.075, lite ? 48 : 96]} />
      </mesh>
      <instancedMesh ref={holes} args={[undefined, undefined, count]} material={mats.hole}>
        <cylinderGeometry args={[0.016, 0.016, 0.01, 10]} />
      </instancedMesh>
      {/* hat */}
      <mesh position={[0, 0, 0.07]} rotation={[Math.PI / 2, 0, 0]} material={mats.steelDark}>
        <cylinderGeometry args={[0.26, 0.28, 0.1, 40]} />
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.17]} rotation={[Math.PI / 2, 0, 0]} material={mats.chrome}>
            <cylinderGeometry args={[0.014, 0.014, 0.16, 8]} />
          </mesh>
        );
      })}
      {/* 6-piston style caliper wrapped over the rotor */}
      <group position={[0.36, 0.42, 0]} rotation={[0, 0, -0.7]}>
        <RoundedBox args={[0.24, 0.66, 0.28]} radius={0.06} smoothness={lite ? 2 : 4} material={caliperMat} castShadow />
        <RoundedBox args={[0.08, 0.5, 0.3]} radius={0.02} position={[0.13, 0, 0]} material={mats.steelDark} />
      </group>
    </group>
  );
}

/* --------------------------- Suspension --------------------------- */

export function Suspension({ lite }: { lite: boolean }) {
  const springGeo = useMemo(() => {
    // sample a helix and run a smooth curve through it (THREE.Curve's constructor is protected in the types)
    const turns = 7;
    const steps = turns * 24;
    const pts = Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      const a = t * Math.PI * 2 * turns;
      return new THREE.Vector3(Math.cos(a) * 0.19, t * 1.15, Math.sin(a) * 0.19);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), lite ? 160 : 320, 0.03, lite ? 6 : 10, false);
  }, [lite]);

  return (
    <group>
      {/* knuckle + hub */}
      <mesh position={[0, 0, -0.16]} rotation={[Math.PI / 2, 0, 0]} material={mats.steelDark}>
        <cylinderGeometry args={[0.2, 0.24, 0.2, 32]} />
      </mesh>
      <mesh position={[-0.12, 0.25, -0.3]} rotation={[0, 0, 0.15]} material={mats.steelDark}>
        <boxGeometry args={[0.18, 0.75, 0.14]} />
      </mesh>
      {/* lower control arm */}
      <mesh position={[-1.05, -0.28, -0.35]} rotation={[0, 0, 0.04]} material={mats.steelDark} castShadow>
        <boxGeometry args={[1.9, 0.1, 0.22]} />
      </mesh>
      {/* coilover */}
      <group position={[-0.62, -0.18, -0.55]} rotation={[0, 0, -0.12]}>
        <mesh position={[0, 0.7, 0]} material={mats.steelDark}>
          <cylinderGeometry args={[0.075, 0.075, 1.3, 24]} />
        </mesh>
        <mesh position={[0, 1.55, 0]} material={mats.chrome}>
          <cylinderGeometry args={[0.03, 0.03, 0.5, 16]} />
        </mesh>
        <mesh position={[0, 0.25, 0]} geometry={springGeo} material={springMat} castShadow />
        <mesh position={[0, 0.22, 0]} material={mats.rimDark}>
          <cylinderGeometry args={[0.24, 0.24, 0.05, 32]} />
        </mesh>
        <mesh position={[0, 1.43, 0]} material={mats.rimDark}>
          <cylinderGeometry args={[0.24, 0.24, 0.05, 32]} />
        </mesh>
        <mesh position={[0, 1.82, 0]} material={mats.steelDark}>
          <cylinderGeometry args={[0.28, 0.28, 0.07, 32]} />
        </mesh>
      </group>
    </group>
  );
}

/** Red fender lip — the "vehicle" in the studio shot. */
export function Fender({ lite }: { lite: boolean }) {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-3.6, -0.15);
    s.lineTo(-1.32, -0.15);
    s.absarc(0, -0.15, 1.32, Math.PI, 0, true);
    s.lineTo(2.6, -0.15);
    s.lineTo(2.6, 0.95);
    s.quadraticCurveTo(2.4, 1.75, 1.2, 1.8);
    s.lineTo(-3.6, 1.8);
    s.lineTo(-3.6, -0.15);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: lite ? 2 : 4, curveSegments: lite ? 24 : 48 });
    return g;
  }, [lite]);
  return <mesh geometry={geo} material={fenderMat} position={[0, 0, -0.95]} castShadow receiveShadow />;
}
