import {
  fadeUp,
  slideInLeft,
  slideInRight,
  scaleReveal,
  viewport,
  ease,
} from "../motion/patterns";
import { m as Motion, useReducedMotion } from "framer-motion";
export default function AnimatedSection({
  children,
  className = "",
  direction = "up",
  delay = 0,
  scale = false,
  ...props
}) {
  const reduced = useReducedMotion();
  const pattern =
    direction === "left"
      ? slideInLeft
      : direction === "right"
        ? slideInRight
        : fadeUp;
  const variants = {
    hidden: {
      ...pattern.hidden,
      ...(scale ? { scale: scaleReveal.hidden.scale } : {}),
    },
    visible: { ...pattern.visible, scale: 1 },
  };
  return (
    <Motion.div
      className={`motion-reveal ${className}`}
      variants={variants}
      initial={reduced ? false : "hidden"}
      whileInView="visible"
      viewport={viewport}
      transition={{
        duration: reduced ? 0 : 0.65,
        delay: reduced ? 0 : delay,
        ease,
      }}
      {...props}
    >
      {children}
    </Motion.div>
  );
}
