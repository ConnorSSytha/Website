import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { ROUTINE } from "./choreography";
import { createInkDance } from "./inkDance";
import { socialLinks } from "../data/portfolio";
import "./Footer.css";

const [email, ...elsewhere] = socialLinks;

function Letters({ text }) {
  return [...text].map((letter, index) => (
    <span className="lift" key={index}>
      {letter}
    </span>
  ));
}

// The big letters bounce on the dancers' beat. Each one lands as the
// dancers dip, a moment after the letter before it, and rocks from side to
// side. Between dancers the letters rest. Without the water there are no
// dancers, so the letters keep the routine's tempo on their own.
function useLetterGroove(hostRef, titleRef, danceRef) {
  useEffect(() => {
    const host = hostRef.current;
    const letters = [...titleRef.current.querySelectorAll(".lift")];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    let energy = 0;
    let last = 0;

    function render(now) {
      frame = requestAnimationFrame(render);
      const elapsed = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      const groove = danceRef.current?.groove();
      const beat = groove ? groove.beat : now / 1000 / ROUTINE.beat.period;
      const target = groove ? groove.energy : 1;
      energy += (target - energy) * Math.min(1, elapsed * 3);
      letters.forEach((letter, index) => {
        // Like a bouncing ball: in the air between beats, down on each one.
        const phase = beat - index * 0.06;
        const air = Math.abs(Math.sin(Math.PI * phase));
        const landing = (1 - air) ** 6;
        const lift = 0.09 * air * energy;
        const turn = 4 * Math.cos(Math.PI * phase) * energy;
        const squash = 0.08 * landing * energy;
        letter.style.transform =
          energy > 0.001
            ? `translateY(${(-lift).toFixed(3)}em) rotate(${turn.toFixed(2)}deg) scale(${(1 + squash / 2).toFixed(3)}, ${(1 - squash).toFixed(3)})`
            : "";
      });
    }

    function start() {
      if (frame || !visible || motion.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(render);
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function onMotionChange() {
      if (!motion.matches) {
        start();
        return;
      }
      stop();
      energy = 0;
      letters.forEach((letter) => {
        letter.style.transform = "";
      });
    }

    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    watcher.observe(host);
    motion.addEventListener("change", onMotionChange);
    return () => {
      stop();
      watcher.disconnect();
      motion.removeEventListener("change", onMotionChange);
    };
  }, [hostRef, titleRef, danceRef]);
}

export default function Footer() {
  const { pathname } = useLocation();
  const poolRef = useRef(null);
  const canvasRef = useRef(null);
  const titleRef = useRef(null);
  const reachRef = useRef(null);
  const danceRef = useRef(null);
  const [inked, setInked] = useState(false);
  const [stirred, setStirred] = useState(false);

  useEffect(() => {
    const dance = createInkDance(canvasRef.current, poolRef.current, {
      onStir: () => setStirred(true),
      floor: reachRef.current,
    });
    danceRef.current = dance;
    setInked(Boolean(dance));
    return () => {
      danceRef.current = null;
      dance?.destroy();
    };
  }, []);

  useLetterGroove(poolRef, titleRef, danceRef);

  return (
    <footer
      id="contact"
      ref={poolRef}
      className="contact-pool"
      aria-labelledby="contact-title"
    >
      <canvas ref={canvasRef} className="contact-ink" aria-hidden="true" />
      <div className="contact-over container">
        <div className="contact-top">
          <p className="kicker">Contact</p>
          {inked && (
            <p
              className={`kicker contact-hint ${stirred ? "is-done" : ""}`}
              aria-hidden="true"
            >
              <span className="hint-mouse">
                Move to stir the water. Click to add a dancer.
              </span>
              <span className="hint-touch">Tap to add a dancer.</span>
            </p>
          )}
        </div>
        <h2 id="contact-title" className="contact-title" ref={titleRef}>
          <span className="visually-hidden">Get in touch.</span>
          <span aria-hidden="true">
            <span className="title-line">
              <Letters text="Get" /> <Letters text="in" />
            </span>
            <span className="title-line">
              <Letters text="touch." />
            </span>
          </span>
        </h2>
        <div className="contact-reach" ref={reachRef}>
          <a className="contact-email" href={email.href}>
            {email.href.replace("mailto:", "")}
          </a>
          <ul className="contact-elsewhere">
            {elsewhere.map(({ label, href }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noreferrer">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="colophon">
          <p>© {new Date().getFullYear()} Connor Sytha</p>
          <Link to={pathname === "/" ? "/#hero" : pathname}>Back to top</Link>
        </div>
      </div>
    </footer>
  );
}
