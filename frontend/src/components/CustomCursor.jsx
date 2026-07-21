import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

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
  );
}
