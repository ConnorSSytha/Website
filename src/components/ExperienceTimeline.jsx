import { useRef } from "react";
import { m as Motion, useReducedMotion, useScroll } from "framer-motion";
import { experience } from "../data/portfolio";
import ExperienceItem from "./ExperienceItem";
export default function ExperienceTimeline() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 70%"],
  });
  return (
    <div className="experience-timeline" ref={ref}>
      <div className="timeline-track" aria-hidden="true">
        <Motion.div style={{ scaleY: reduced ? 1 : scrollYProgress }} />
      </div>
      {experience.map((item) => (
        <ExperienceItem key={item.company} item={item} />
      ))}
    </div>
  );
}
