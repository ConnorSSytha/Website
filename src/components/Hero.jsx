import { useState } from "react";
import { Link } from "react-router";
import movementStudy from "../assets/movement-study.webp";

// These hand-plotted marks trace the print, independently of the project demo.
const joints = [
  [877, 224],
  [907, 317],
  [811, 343],
  [614, 344],
  [441, 321],
  [982, 293],
  [1034, 148],
  [1098, 48],
  [954, 601],
  [1160, 427],
  [1046, 719],
  [923, 785],
  [774, 961],
];
const limbs = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [1, 5],
  [5, 6],
  [6, 7],
  [1, 8],
  [8, 9],
  [9, 10],
  [8, 11],
  [11, 12],
];

function MovementPrint() {
  const [tracing, setTracing] = useState(false);
  function moveLens(event) {
    if (event.pointerType !== "mouse" || tracing) return;
    const art = event.currentTarget;
    const rect = art.getBoundingClientRect();
    art.style.setProperty("--lens-x", `${event.clientX - rect.left}px`);
    art.style.setProperty("--lens-y", `${event.clientY - rect.top}px`);
  }

  return (
    <figure className={`movement-print ${tracing ? "is-traced" : ""}`}>
      <div className="print-plate">
        <div className="print-grid" aria-hidden="true" />
        <div className="print-art" onPointerMove={moveLens}>
          <img
            src={movementStudy}
            width="1254"
            height="1254"
            alt="A cobalt-blue print of a dancer moving from a crouch into a leap in three overlapping exposures."
            fetchPriority="high"
          />
          <svg
            className="print-trace"
            viewBox="0 0 1254 1254"
            aria-hidden="true"
          >
            <rect className="trace-paper" width="1254" height="1254" />
            <g className="trace-limbs">
              {limbs.map(([a, b]) => (
                <line
                  key={a + "-" + b}
                  x1={joints[a][0]}
                  y1={joints[a][1]}
                  x2={joints[b][0]}
                  y2={joints[b][1]}
                />
              ))}
            </g>
            {joints.map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="10" />
            ))}
          </svg>
        </div>
        <i className="register register-tl" aria-hidden="true" />
        <i className="register register-tr" aria-hidden="true" />
        <i className="register register-bl" aria-hidden="true" />
        <i className="register register-br" aria-hidden="true" />
      </div>
      <figcaption>
        <span>
          <i>Fig. 01</i>
          <span className="caption-rule" aria-hidden="true" />
          Movement study
        </span>
        <button
          className="trace-toggle"
          type="button"
          aria-label="Show full illustrated pose trace"
          aria-pressed={tracing}
          onClick={() => setTracing(!tracing)}
        >
          <span className="trace-switch" aria-hidden="true" />
          Trace
        </button>
      </figcaption>
    </figure>
  );
}

export default function Hero() {
  return (
    <section id="hero" className="hero container" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="kicker hero-kicker">
          <span className="ink-mark" aria-hidden="true" />
          Software &amp; computer vision
        </p>
        <h1 id="hero-title" className="hero-title" aria-label="Connor Sytha">
          <span>Connor</span>
          <span>
            Sytha<span className="title-dot">.</span>
          </span>
        </h1>
        <p className="hero-intro">
          I’m a UC Irvine student who builds software. Lately, I’ve been working
          on{" "}
          <Link className="inline-project" to="/projects/dance-vision">
            Dance Vision
          </Link>
          , a way to review choreography one movement at a time.
        </p>
        <div className="hero-actions">
          <Link className="text-link" to="/#projects">
            Explore my work
          </Link>
          <Link className="text-link" to="/#about">
            About me
          </Link>
        </div>
      </div>
      <MovementPrint />
    </section>
  );
}
