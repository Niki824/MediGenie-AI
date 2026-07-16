import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function FloatingParticles() {
  const points = useRef();

  const particles = useMemo(() => {
    const positions = [];

    for (let i = 0; i < 80; i++) {
      positions.push(
        (Math.random() - 0.5) * 3,
        Math.random() * 3 - 1.4,
        (Math.random() - 0.5) * 2
      );
    }

    return new Float32Array(positions);
  }, []);

  useFrame((state) => {
    if (!points.current) return;

    const t = state.clock.elapsedTime;
    points.current.rotation.y = t * 0.08;
    points.current.position.y = Math.sin(t * 0.8) * 0.05;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.length / 3}
          array={particles}
          itemSize={3}
        />
      </bufferGeometry>

      <pointsMaterial
        size={0.025}
        color="#00e5ff"
        transparent
        opacity={0.7}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default FloatingParticles;