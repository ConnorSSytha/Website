import { Link } from "react-router";
import { StudyPlayer } from "../components/DanceVision";
import { danceVisionSource } from "../data/portfolio";
import "../styles/secondary.css";

export default function DanceVisionProject() {
  return (
    <article
      className="secondary-page dance-project"
      aria-labelledby="dance-project-title"
    >
      <Link className="text-link study-back" to="/#projects">
        All projects
      </Link>
      <header className="study-intro">
        <div className="study-title-block">
          <p className="study-label">Computer vision · Choreography</p>
          <h1 id="dance-project-title">Dance Vision</h1>
          <p className="study-lede">
            I built a way to put a practice take beside a reference video, line
            up the same move and loop the eight counts that need another try.
          </p>
          <a className="text-link study-action" href={danceVisionSource}>
            View source on GitHub
          </a>
        </div>
        <StudyPlayer />
      </header>
      <div className="study-body">
        <aside className="study-index">
          <p className="study-label">Built with</p>
          <ul className="study-stack">
            <li>Python &amp; FastAPI</li>
            <li>MediaPipe &amp; OpenCV</li>
            <li>FFmpeg &amp; SQLite</li>
            <li>React &amp; TypeScript</li>
          </ul>
        </aside>
        <div className="study-chapters">
          <section>
            <h2>Finding the same move.</h2>
            <p>
              Pausing two clips at the same timestamp only works if both dancers
              started together and kept the same pace. I used dynamic time
              warping to match poses by the direction of the arms and legs. That
              gives a dancer a side-by-side replay even when one take runs a
              little faster.
            </p>
            <p>
              Timing needs a separate check. When the recordings share music,
              the app looks for the same beat. When the match is uncertain, the
              dancer can mark a beat in both clips before reviewing timing
              differences.
            </p>
          </section>
          <section>
            <h2>Keeping track of one dancer.</h2>
            <p>
              In the sample above, two dancers cross paths. Switch to Footage
              and step through the clip to see where their joint tracks overlap.
              This is a recording of a tracking test from the project.
            </p>
            <p>
              In a rehearsal with several people, you draw a box around the
              dancer you want to follow. If an arm disappears behind someone
              else or the tracker loses the dancer, the app leaves that
              measurement out. Only joints it can see clearly in both takes
              contribute to the feedback.
            </p>
          </section>
          <section>
            <h2>From a recording to a replay.</h2>
            <p>
              Phone videos can arrive sideways or with uneven frame timing.
              FFmpeg makes a working copy with consistent timestamps and the
              correct rotation. I keep the original recording, trim points and
              analysis on the dancer’s computer. The standard pose model runs on
              the CPU.
            </p>
            <p>
              Once the clips are aligned, one playhead controls both videos. The
              dancer can slow down a phrase, loop an eight-count and record
              another take to check what changed.
            </p>
          </section>
          <Link className="text-link study-return" to="/#projects">
            Back to projects
          </Link>
        </div>
      </div>
    </article>
  );
}
