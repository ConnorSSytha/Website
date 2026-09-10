import { m as Motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router";
import SectionHeading from "../components/SectionHeading";
import AnimatedSection from "../components/AnimatedSection";
import ProjectSection from "../components/ProjectSection";
import SystemsDiagram from "../components/SystemsDiagram";
import Button from "../components/Button";
import grooming from "../assets/butter-paws-grooming.jpg";
import care from "../assets/butter-paws-care.jpg";
export default function ButterPaws() {
  const reduced = useReducedMotion();
  return (
    <div className="butter-paws-page">
      <section className="case-hero container" aria-labelledby="case-title">
        <Link to="/#projects" className="back-link">
          <span aria-hidden="true">←</span> All projects
        </Link>
        <div className="case-hero-grid">
          <div>
            <p className="eyebrow">
              Butter Paws Pet Salon · Huntington Beach, CA
            </p>
            <h1 id="case-title" className="heading-mask">
              <Motion.span
                initial={reduced ? false : { y: "100%" }}
                animate={{ y: 0 }}
                transition={{
                  duration: reduced ? 0 : 0.7,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                Butter Paws<span>.</span>
              </Motion.span>
            </h1>
            <AnimatedSection>
              <p className="case-subtitle">
                Brand & Digital
                <br />
                Experience Redesign
              </p>
              <p className="case-category">
                Website · Brand · Operations · Digital Systems
              </p>
            </AnimatedSection>
          </div>
          <AnimatedSection className="case-hero-description" delay={0.1}>
            <p>
              A more connected digital experience for a family-run pet grooming
              salon—from the website customers visit to the systems the team
              uses every day.
            </p>
            <Button
              href="https://www.butterpawspetsalon.com/"
              target="_blank"
              rel="noopener noreferrer"
              variant="text"
            >
              Visit Butter Paws
            </Button>
          </AnimatedSection>
        </div>
        <AnimatedSection className="case-cover" scale delay={0.1}>
          <figure>
            <img
              src={grooming}
              alt="A freshly groomed poodle with a bow tie on Butter Paws’ yellow sofa"
              width="1100"
              height="1100"
              fetchPriority="high"
            />
            <figcaption>
              Grooming imagery published by Butter Paws Pet Salon.{" "}
              <a
                href="https://www.butterpawspetsalon.com/pet-grooming"
                target="_blank"
                rel="noopener noreferrer"
              >
                Source ↗
              </a>
            </figcaption>
          </figure>
        </AnimatedSection>
      </section>
      <div className="container case-body">
        <section className="case-overview" aria-labelledby="overview-title">
          <SectionHeading number="01" label="Overview" id="overview-title">
            More than a website.
          </SectionHeading>
          <div>
            <AnimatedSection>
              <p>
                Butter Paws is a family-run pet grooming salon in Huntington
                Beach. I worked on its digital presence, website structure and
                brand presentation, along with the business systems and
                marketing infrastructure supporting the team.
              </p>
            </AnimatedSection>
            <dl className="project-metadata">
              <div>
                <dt>My role</dt>
                <dd>
                  Digital Strategy
                  <br />
                  Web Design
                  <br />
                  Business Operations
                </dd>
              </div>
              <div>
                <dt>Tools & areas</dt>
                <dd>
                  UX/UI · Microsoft 365
                  <br />
                  Brand Strategy · Digital Marketing
                  <br />
                  Communication & Operations
                </dd>
              </div>
            </dl>
          </div>
        </section>
        <ProjectSection
          id="challenge"
          number="02"
          label="The challenge"
          title="Make the experience feel connected."
          visual={
            <div className="challenge-list">
              {[
                "Digital presentation",
                "Site organization",
                "Brand consistency",
                "Customer communication",
                "Internal systems",
                "Room to grow",
              ].map((label, index) => (
                <div key={label}>
                  <span>0{index + 1}</span>
                  {label}
                </div>
              ))}
            </div>
          }
        >
          <p>
            The business needed a digital presence that matched the quality and
            personality of the salon. Inconsistent presentation and scattered
            information made a cohesive experience the priority.
          </p>
          <p>
            The work also extended to customer-facing communication and internal
            digital systems, so the business could stay organized as it grew.
          </p>
        </ProjectSection>
        <ProjectSection
          id="website"
          number="03"
          label="Website redesign"
          title="Help customers find what they need."
          reverse
          visual={
            <figure className="care-figure">
              <img
                src={care}
                alt="Yorkshire terrier with grooming tools, as published on the Butter Paws grooming page"
                width="354"
                height="354"
                loading="lazy"
              />
              <figcaption>
                Service imagery from the{" "}
                <a
                  href="https://www.butterpawspetsalon.com/pet-grooming"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Butter Paws grooming page ↗
                </a>
              </figcaption>
            </figure>
          }
        >
          <p>
            I worked on navigation, visual hierarchy and readability, bringing
            service information and calls to action into a clearer structure.
            Mobile usability and consistent branding guided the layout
            decisions.
          </p>
          <p>
            The public website presents services including full-service
            grooming, nail and paw care, coat conditioning and cat grooming.
            Organizing that range clearly helps customers understand the salon’s
            offering.
          </p>
          <ul className="case-list">
            <li>Clear navigation and service hierarchy</li>
            <li>Readable content and consistent calls to action</li>
            <li>Usable mobile layouts and accessible interactions</li>
          </ul>
          <p className="case-note">
            Accessibility decisions were conscious of WCAG 2.2 principles; no
            formal certification is claimed.
          </p>
        </ProjectSection>
        <section
          id="brand"
          className="brand-section"
          aria-labelledby="brand-title"
        >
          <div className="brand-sticky">
            <p className="eyebrow">04 / Brand direction</p>
            <h2 id="brand-title">
              A family business.
              <br />A personal story.
            </h2>
            <div className="brand-colors" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </div>
          <div className="brand-copy">
            <AnimatedSection>
              <h3>Inspired by Butter.</h3>
              <p>
                The brand began with the family’s dog, Butter. That story puts a
                simple idea at the center of the business: pets are family.
              </p>
            </AnimatedSection>
            <AnimatedSection>
              <h3>Warm, clear and approachable.</h3>
              <p>
                I worked to make the digital presentation reflect the salon’s
                welcoming personality, with consistent messaging and a
                professional feel. Cream and warm yellow accents here reference
                the salon’s published imagery.
              </p>
            </AnimatedSection>
            <AnimatedSection>
              <h3>Care in every interaction.</h3>
              <p>
                From service descriptions to business communications, the aim
                was a trustworthy experience that feels like the same business
                at every step.
              </p>
            </AnimatedSection>
          </div>
        </section>
        <ProjectSection
          id="systems"
          number="05"
          label="Business systems"
          title="Company email and communication."
          visual={<SystemsDiagram />}
        >
          <p>
            I helped organize Microsoft 365, the business domain and
            professional company email. Named employee accounts and shared
            mailboxes gave the team a clearer structure for communication.
          </p>
          <p>
            Support, operational messages and daily workflows could be organized
            around their purpose, creating a more manageable foundation for the
            business.
          </p>
        </ProjectSection>
        <ProjectSection
          id="marketing"
          number="06"
          label="Marketing & digital presence"
          title="A consistent presence beyond the website."
          reverse
          visual={
            <div className="marketing-channels">
              {[
                ["Instagram", "Content planning & positioning"],
                ["LinkedIn", "Company presence & descriptions"],
                ["Search", "Digital discovery & SEO"],
              ].map(([name, description]) => (
                <div key={name}>
                  <span>{name}</span>
                  <p>{description}</p>
                  <span aria-hidden="true">↗</span>
                </div>
              ))}
            </div>
          }
        >
          <p>
            Instagram planning, the LinkedIn company presence and company
            descriptions brought the brand’s messaging into focus across
            platforms.
          </p>
          <p>
            Digital discovery and general SEO considerations supported the same
            goal: make the business easier to understand and find, while keeping
            its voice consistent.
          </p>
        </ProjectSection>
        <section className="case-outcome" aria-labelledby="outcome-title">
          <SectionHeading label="Outcome" id="outcome-title">
            A more unified digital presence.
          </SectionHeading>
          <AnimatedSection>
            <p>
              The project connected the Butter Paws brand, website, business
              systems, marketing and operations into a more cohesive experience
              for customers and the team.
            </p>
            <Button to="/#projects">Back to Projects</Button>
          </AnimatedSection>
        </section>
      </div>
    </div>
  );
}
