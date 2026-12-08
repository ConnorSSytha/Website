import Hero from "../components/Hero";
import DanceVision from "../components/DanceVision";
import { education } from "../data/portfolio";
import portrait from "../assets/connor-sytha.webp";
import portraitPrint from "../assets/connor-sytha-print.webp";

function About() {
  return (
    <section id="about" className="about-section" aria-labelledby="about-title">
      <figure className="about-portrait">
        <img
          src={portrait}
          width="1400"
          height="2100"
          loading="lazy"
          decoding="async"
          alt="Connor Sytha smiling in a navy suit"
        />
        {/* The same photo as a one-colour print, like the one in the hero.
            It fades into the photo as the section scrolls in. */}
        <img
          className="portrait-print"
          src={portraitPrint}
          width="1400"
          height="2100"
          loading="lazy"
          decoding="async"
          alt=""
        />
      </figure>
      <div className="container about-grid">
        <div className="about-copy">
          <p className="kicker">About me</p>
          <h2 id="about-title">Hi, I’m Connor.</h2>
          <p>
            Outside of code, I like dancing, climbing and learning just about
            anything.
          </p>
          <div
            id="education"
            className="education-block"
            aria-label="Education"
          >
            <img
              src={education.logo}
              alt="UC Irvine"
              width="80"
              height="32"
              loading="lazy"
            />
            <div>
              <h3>{education.institution}</h3>
              {education.programs.map((program) => (
                <p key={program}>{program}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <section
        id="projects"
        className="work-section container"
        aria-labelledby="work-title"
      >
        <header className="work-heading">
          <h2 className="kicker" id="work-title">
            Selected work
          </h2>
        </header>
        <DanceVision />
      </section>
      <About />
    </>
  );
}
