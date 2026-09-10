import { Link } from "react-router";
import AnimatedSection from "./AnimatedSection";
import Button from "./Button";
export default function ProjectShowcase({ project, index = 0 }) {
  const reverse = index % 2 === 1;
  return (
    <article
      className={`project-showcase ${reverse ? "is-reversed" : ""}`}
      aria-labelledby={`project-${project.slug}`}
    >
      <AnimatedSection
        className="project-visual"
        direction={reverse ? "right" : "left"}
        scale
      >
        <figure>
          <Link
            className="project-image-link"
            to={`/projects/${project.slug}`}
            aria-label={`View ${project.name} case study`}
          >
            <img
              src={project.image}
              alt={project.alt}
              width="1100"
              height="1100"
              loading="lazy"
            />
          </Link>
          <figcaption>{project.caption}</figcaption>
        </figure>
      </AnimatedSection>
      <AnimatedSection
        className="project-info"
        direction={reverse ? "left" : "right"}
        delay={0.08}
      >
        <p className="eyebrow">Project {String(index + 1).padStart(2, "0")}</p>
        <h3 id={`project-${project.slug}`}>{project.name}</h3>
        <p className="project-subtitle">{project.subtitle}</p>
        <p className="project-category">{project.category}</p>
        <p className="project-description">{project.description}</p>
        <Button to={`/projects/${project.slug}`} variant="text">
          {project.linkLabel}
        </Button>
      </AnimatedSection>
    </article>
  );
}
