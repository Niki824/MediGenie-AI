import { Canvas } from "@react-three/fiber";
import MediRobot from "./MediRobot";
import HologramRing from "./HologramRing";
import FloatingParticles from "./FloatingParticles";

function Scene({ state = "idle" }) {
  return (
    <div style={{ width: "100%", height: "360px" }}>
      <Canvas camera={{ position: [0, 0.1, 4.2], fov: 38 }}>
        <ambientLight
          intensity={
            state === "speaking"
              ? 3
              : state === "listening"
              ? 2.8
              : 2.4
        }
        />

        <directionalLight
          position={[4, 4, 5]}
          intensity={
            state === "thinking"
              ? 2.5
              : 3
          }
        />

        <pointLight
          position={[0, 2, 3]}
          intensity={
            state === "speaking"
              ? 8
              : state === "listening"
              ? 6
              : 5
          }
          color={
            state === "thinking"
              ? "#7df9ff"
              : "#00e5ff"
          }
        />

        <HologramRing state={state} />
        <FloatingParticles />
        <MediRobot state={state} />
      </Canvas>
    </div>
  );
}

export default Scene;