import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

const TRAIL = 7;

function TrailGlow({ mx, my, index }) {
  const stiffness = 320 - index * 34;
  const x = useSpring(mx, { stiffness, damping: 24, mass: 0.85 });
  const y = useSpring(my, { stiffness, damping: 24, mass: 0.85 });
  const scale = 1 - (index / TRAIL) * 0.55;
  const opacity = (1 - index / TRAIL) * 0.5;
  return (
    <motion.div
      aria-hidden
      className="cursor-trail hidden md:block"
      style={{ translateX: x, translateY: y, scale, opacity }}
    />
  );
}

export default function CustomCursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 600, damping: 45, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 600, damping: 45, mass: 0.5 });
  const [variant, setVariant] = useState("default");

  useEffect(() => {
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const over = (e) => {
      const t = e.target.closest("a, button, [data-cursor]");
      setVariant(t ? "hover" : "default");
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseover", over);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
    };
  }, [x, y]);

  return (
    <>
      {Array.from({ length: TRAIL }).map((_, i) => (
        <TrailGlow key={i} mx={x} my={y} index={i} />
      ))}
      <motion.div
        data-testid="custom-cursor"
        className="cursor-dot hidden md:block"
        style={{ translateX: sx, translateY: sy }}
        animate={{
          scale: variant === "hover" ? 3.4 : 1,
          opacity: variant === "hover" ? 0.85 : 1,
        }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      />
    </>
  );
}
