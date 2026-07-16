import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useRef } from "react";
import { useMouseTracking } from "../../hooks/useMouseTracking";

function MediRobot({ state = "idle" }) {
  const group = useRef();
  const { scene } = useGLTF("/medi.glb");
  const mouse = useMouseTracking();

useFrame((clockState) => {
  const t = clockState.clock.elapsedTime;
  if (!group.current) return;

  let targetY = -0.15;
  let targetRotY = 0;
  let targetRotX = 0;

  switch (state) {
    case "idle":
      targetY += Math.sin(t * 1.4) * 0.04;
      targetRotY = Math.sin(t * 0.8) * 0.08;
      break;

    case "listening":
      targetY += Math.sin(t * 2.8) * 0.02;
      targetRotX = -0.10; // lean forward
      targetRotY = mouse.x * 0.25;
      break;

    case "thinking":
      targetY += Math.sin(t * 0.8) * 0.015;
      targetRotY = Math.sin(t * 2) * 0.18;
      targetRotX = 0.08; // look up slightly
      break;

    case "speaking":
      targetY += Math.sin(t * 4) * 0.03;
      targetRotY = mouse.x * 0.18;
      targetRotX = Math.sin(t * 3) * 0.03;
      break;

    default:
      break;
  }

  // Smooth transitions
  group.current.position.y += (targetY - group.current.position.y) * 0.08;
  group.current.rotation.y += (targetRotY - group.current.rotation.y) * 0.08;
  group.current.rotation.x += (targetRotX - group.current.rotation.x) * 0.08;

  // Welcome wiggle (first 4 seconds)
  group.current.rotation.z =
    t < 4 ? Math.sin(t * 10) * 0.08 : 0;
});

  return (
    <group ref={group} position={[0, -0.15, 0]} scale={1.25}>
      <primitive object={scene} />
    </group>
  );
}

export default MediRobot;