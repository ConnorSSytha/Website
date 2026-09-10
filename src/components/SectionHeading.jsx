import { textReveal, ease, viewport } from "../motion/patterns";
import { m as Motion, useReducedMotion } from "framer-motion";
export default function SectionHeading({
  number,
  label,
  children,
  id,
  as: Tag = "h2",
  className = "",
}) {
  const reduced = useReducedMotion();
  // Observe the stationary wrapper: a fully masked child cannot intersect the viewport.
  return (
    <Motion.div
      className={`section-heading ${className}`}
      initial={reduced ? false : "hidden"}
      whileInView="visible"
      viewport={viewport}
    >
      {label && (
        <p className="eyebrow">
          {number && <span>{number} / </span>}
          {label}
        </p>
      )}
      <Tag id={id} className="heading-mask">
        <Motion.span
          variants={textReveal}
          transition={{ duration: reduced ? 0 : 0.7, ease }}
        >
          {children}
        </Motion.span>
      </Tag>
    </Motion.div>
  );
}
