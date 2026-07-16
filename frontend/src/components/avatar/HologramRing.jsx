import { useFrame } from "@react-three/fiber";
import { useRef } from "react";

function HologramRing({ state = "idle" }) {
  const ring = useRef();

  useFrame((clockState) => {
    if (!ring.current) return;

    const t = clockState.clock.elapsedTime;

    let pulse = 1;

    switch (state) {
      case "idle":
        pulse = 1 + Math.sin(t * 1.5) * 0.03;
        break;

      case "listening":
        pulse = 1 + Math.sin(t * 5) * 0.05;
        break;

      case "thinking":
        pulse = 1 + Math.sin(t * 2) * 0.04;
        break;

      case "speaking":
        pulse = 1 + Math.sin(t * 8) * 0.07;
        break;

      default:
        break;
    }

    ring.current.scale.set(pulse, pulse, pulse);

    ring.current.rotation.z += 0.003;
  });

  return (
    <mesh
      ref={ring}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -1.55, 0]}
    >
      <ringGeometry args={[0.9, 1.1, 64]} />

      <meshBasicMaterial
        color="#00e5ff"
        transparent
        opacity={0.5}
      />
    </mesh>
  );
}

export default HologramRing;