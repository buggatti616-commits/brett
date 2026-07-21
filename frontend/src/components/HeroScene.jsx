import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

function Particles({ count = 1100 }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 4 + Math.random() * 8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      p[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      p[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      p[i * 3 + 2] = r * Math.cos(phi);
    }
    return p;
  }, [count]);

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.015;
    ref.current.rotation.x += delta * 0.006;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.022}
        color="#ffffff"
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function FloatingObjects() {
  const group = useRef();
  useFrame((state) => {
    if (!group.current) return;
    const px = state.pointer.x;
    const py = state.pointer.y;
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, px * 0.5, 0.04);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -py * 0.4, 0.04);
  });

  const metal = { color: "#9aa0aa", metalness: 0.65, roughness: 0.2, emissive: "#070707" };

  return (
    <group ref={group}>
      <Float speed={1.6} rotationIntensity={1.1} floatIntensity={1.8}>
        <mesh position={[-3, 0.6, -1]}>
          <icosahedronGeometry args={[1.15, 0]} />
          <meshStandardMaterial {...metal} />
        </mesh>
      </Float>
      <Float speed={2.1} rotationIntensity={1.4} floatIntensity={2.2}>
        <mesh position={[3, -0.4, 0]}>
          <dodecahedronGeometry args={[0.9, 0]} />
          <meshStandardMaterial {...metal} />
        </mesh>
      </Float>
      <Float speed={1.3} rotationIntensity={1.6} floatIntensity={1.5}>
        <mesh position={[1.4, 1.6, -2]}>
          <torusGeometry args={[0.7, 0.24, 24, 80]} />
          <meshStandardMaterial {...metal} metalness={0.85} roughness={0.15} />
        </mesh>
      </Float>
      <Float speed={1.9} rotationIntensity={1.2} floatIntensity={2}>
        <mesh position={[-1.6, -1.6, -1]}>
          <octahedronGeometry args={[0.7, 0]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.4} roughness={0.1} wireframe />
        </mesh>
      </Float>
    </group>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      dpr={[1, 1.6]}
      camera={{ position: [0, 0, 6.5], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 5]} intensity={3} />
      <pointLight position={[-7, -3, 3]} intensity={45} color="#5b8bff" distance={24} />
      <pointLight position={[7, 4, -3]} intensity={30} color="#ffffff" distance={24} />
      <FloatingObjects />
      <Particles />
    </Canvas>
  );
}
