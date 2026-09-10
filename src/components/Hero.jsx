import HeroBackground3D from "./HeroBackground3D";
import { fadeUp, ease } from "../motion/patterns";
import { m as Motion, useReducedMotion } from "framer-motion";
import portrait from "../assets/connor-sytha.jpg";
import Button from "./Button";
export default function Hero() {
  const reduced = useReducedMotion();
  const reveal = (delay, y = 18) => ({
    initial: reduced ? false : { ...fadeUp.hidden, y },
    animate: fadeUp.visible,
    transition: {
      duration: reduced ? 0 : 0.65,
      delay: reduced ? 0 : delay,
      ease,
    },
  });
  return (
    <section id="hero" className="hero container" aria-labelledby="hero-title">
      <HeroBackground3D />
      <div className="hero-copy">
        <Motion.p className="eyebrow" {...reveal(0)}>
          Hello, I’m
        </Motion.p>
        <h1 id="hero-title" className="hero-title">
          <span className="heading-mask">
            <Motion.span {...reveal(0.06, 48)}>Connor</Motion.span>
          </span>
          <span className="heading-mask">
            <Motion.span {...reveal(0.12, 48)}>
              Sytha<span className="accent">.</span>
            </Motion.span>
          </span>
        </h1>
        <Motion.p className="hero-intro" {...reveal(0.18)}>
          I work across technology and day-to-day operations—from supporting
          networks and people to helping a family business improve its website
          and systems.
        </Motion.p>
        <Motion.div className="hero-actions" {...reveal(0.24)}>
          <Button to="/#projects">View My Work</Button>
          <Button to="/#about" variant="secondary" arrow={false}>
            About Me
          </Button>
        </Motion.div>
      </div>
      <Motion.div className="portrait" {...reveal(0.28, 22)}>
        <img
          src={portrait}
          alt="Connor Sytha smiling in a navy suit"
          width="800"
          height="1200"
          fetchPriority="high"
        />
      </Motion.div>
    </section>
  );
}
