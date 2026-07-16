import { useEffect, useMemo } from "react";

export function useMouseTracking() {
  const mouse = useMemo(() => ({ x: 0, y: 0 }), []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouse]);

  return mouse;
}