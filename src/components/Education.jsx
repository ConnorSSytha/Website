import { m as Motion, useReducedMotion } from "framer-motion";
import { education } from "../data/portfolio";
import SectionHeading from "./SectionHeading";
import { fadeUp, stagger, viewport, ease } from "../motion/patterns";
export default function Education() {
  const reduced = useReducedMotion();
  return (
    <section
      id="education"
      className="section container education-section"
      aria-labelledby="education-title"
    >
      <SectionHeading number="03" label="Education" id="education-title">
        Education.
      </SectionHeading>
      <div className="education-layout">
        {/* A plain image outside the motion wrapper stays static at every scroll position. */}
        <img
          className="education-logo"
          src={education.logo}
          alt="University of California, Irvine logo"
          width="254"
          height="109"
          loading="lazy"
        />
        <Motion.div
          className="education-details"
          initial={reduced ? false : "hidden"}
          whileInView="visible"
          viewport={viewport}
          variants={stagger}
        >
          <Motion.h3
            variants={fadeUp}
            transition={{ duration: reduced ? 0 : 0.55, ease }}
          >
            {education.institution}
          </Motion.h3>
          {education.programs.map((program) => (
            <Motion.p
              key={program}
              variants={fadeUp}
              transition={{ duration: reduced ? 0 : 0.5, ease }}
            >
              {program}
            </Motion.p>
          ))}
        </Motion.div>
      </div>
    </section>
  );
}
