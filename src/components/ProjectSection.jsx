import AnimatedSection from "./AnimatedSection";
import SectionHeading from "./SectionHeading";
export default function ProjectSection({
  id,
  number,
  label,
  title,
  children,
  visual,
  reverse = false,
}) {
  return (
    <section
      id={id}
      className={`case-section ${reverse ? "is-reversed" : ""}`}
      aria-labelledby={`${id}-title`}
    >
      <div className="case-section-copy">
        <SectionHeading number={number} label={label} id={`${id}-title`}>
          {title}
        </SectionHeading>
        <AnimatedSection direction={reverse ? "left" : "right"}>
          {children}
        </AnimatedSection>
      </div>
      {visual && (
        <AnimatedSection
          className="case-section-visual"
          direction={reverse ? "right" : "left"}
          scale
        >
          {visual}
        </AnimatedSection>
      )}
    </section>
  );
}
