import AnimatedSection from "./AnimatedSection";
export default function ExperienceItem({ item }) {
  return (
    <article className="experience-item">
      <span className="timeline-dot" aria-hidden="true" />
      <div className="experience-grid">
        <div className="organization-logo">
          <img
            src={item.logo}
            alt={item.alt}
            className={`company-logo ${item.logoClass || ""}`}
            width="72"
            height="72"
            loading="lazy"
          />
        </div>
        <AnimatedSection className="experience-content">
          <h3>{item.role}</h3>
          <p className="company-name">{item.company}</p>
          {item.location && (
            <p className="experience-location">{item.location}</p>
          )}
          {item.description && (
            <p className="experience-description">{item.description}</p>
          )}
          {item.responsibilities && (
            <ul className="experience-responsibilities">
              {item.responsibilities.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          )}
        </AnimatedSection>
      </div>
    </article>
  );
}
