import { useEffect, useState } from "react";

function AnimatedScore({ value }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let current = 0;

    const interval = setInterval(() => {
      current++;

      if (current >= value) {
        current = value;
        clearInterval(interval);
      }

      setCount(current);
    }, 20);

    return () => clearInterval(interval);
  }, [value]);

  return <>{count}%</>;
}

export default AnimatedScore;