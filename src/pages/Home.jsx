import Education from "../components/Education";
import Hero from "../components/Hero";
import SectionHeading from "../components/SectionHeading";
import AnimatedSection from "../components/AnimatedSection";
import ExperienceTimeline from "../components/ExperienceTimeline";
import ProjectShowcase from "../components/ProjectShowcase";
import Button from "../components/Button";
import { projects, technologies, socialLinks } from "../data/portfolio";
export default function Home() {
  return (
    <>
      <Hero />
      <section
        id="about"
        className="section container about-section"
        aria-labelledby="about-title"
      >
        <SectionHeading number="01" label="About" id="about-title">
          A little about me.
        </SectionHeading>
        <div className="about-grid">
          <AnimatedSection>
            <p className="about-lead">
              I’m interested in how things work—and how to make them work better
              for the people using them.
            </p>
          </AnimatedSection>
          <AnimatedSection direction="right">
            <p>
              My experience includes research IT support, datacenter operations
              and software quality assurance. I enjoy working with network
              equipment, troubleshooting connectivity issues and learning how
              larger systems are designed and maintained.
            </p>
            <p>
              I’m especially interested in routing and switching, network
              architecture, virtualization and systems administration. Alongside
              that work, I’ve helped Butter Paws bring its website, business
              communications and digital presence together.
            </p>
            <div className="technology-block">
              <h3>Tools & technologies</h3>
              <div className="technology-list">
                {technologies.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>
      <section
        id="experience"
        className="section container"
        aria-labelledby="experience-title"
      >
        <div className="section-heading-row">
          <SectionHeading number="02" label="Experience" id="experience-title">
            Where I’ve worked.
          </SectionHeading>
        </div>
        <ExperienceTimeline />
      </section>
      <Education />
      <section
        id="projects"
        className="section container projects-section"
        aria-labelledby="projects-title"
      >
        <SectionHeading number="04" label="Selected work" id="projects-title">
          Projects.
        </SectionHeading>
        {projects.map((project, index) => (
          <ProjectShowcase key={project.slug} project={project} index={index} />
        ))}
      </section>
      <section
        id="contact"
        className="section container contact-section"
        aria-labelledby="contact-title"
      >
        <SectionHeading number="05" label="Contact" id="contact-title">
          Let’s talk.
        </SectionHeading>
        <div className="contact-grid">
          <AnimatedSection>
            <p>
              Open to roles, internships and conversations about technology,
              operations or a project you’re working on.
            </p>
            <Button
              href="mailto:Csythaa@gmail.com"
              variant="text"
              className="email-button"
            >
              Csythaa@gmail.com
            </Button>
          </AnimatedSection>
          <AnimatedSection className="contact-links" direction="right">
            {socialLinks
              .filter((link) => link.label !== "Email")
              .map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.label}
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
          </AnimatedSection>
        </div>
      </section>
    </>
  );
}
