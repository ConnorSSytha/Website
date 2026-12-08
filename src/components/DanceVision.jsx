import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { danceVisionSource } from "../data/portfolio";
import studyAtlas from "../assets/dance-vision/hiplet-study.webp";
import studyClip from "../assets/dance-vision/hiplet-clip.mp4";
import study from "../assets/dance-vision/hiplet-tracks.json";
import "./DanceVision.css";

const footage =
  "https://commons.wikimedia.org/wiki/File:Hiplet-_When_Ballet_Meets_Hip-Hop.webm";
const { samples, tracks } = study;
const frameRate = 30000 / 1001;
const lastFrame = tracks[0].length - 1;
const lastTime = samples.at(-1).time;
const startingTime = samples[12].time;
const limbs = [
  [5, 6, 12, 11, 5],
  [5, 7, 9],
  [6, 8, 10],
  [11, 13, 15, 17, 19, 15],
  [12, 14, 16, 18, 20, 16],
];

function Skeleton({ joints, color }) {
  // A missing landmark breaks the path, just as it does in the comparison tool.
  const paths = limbs.map((chain) =>
    chain
      .map((joint, index) => {
        const point = joints[joint];
        if (!point) return "";
        const command = index === 0 || !joints[chain[index - 1]] ? "M" : "L";
        return `${command}${point[0]},${point[1]}`;
      })
      .join(" "),
  );

  return (
    <g
      fill="none"
      stroke={color}
      strokeWidth="2.25"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {paths.map((path, index) => (
        <path key={index} d={path} />
      ))}
      {joints
        .slice(5, 17)
        .map(
          (point, index) =>
            point && (
              <circle
                key={index}
                cx={point[0]}
                cy={point[1]}
                r="3.6"
                fill={color}
                stroke="none"
              />
            ),
        )}
    </g>
  );
}

function Sequence({ time }) {
  const timestamp = Math.round(time * 1000) / 1000; // The exported sample times use milliseconds.
  const index = samples.findLastIndex((sample) => sample.time <= timestamp);
  // Three exposures advance together. Each carries its actual source time.
  const first = Math.max(0, Math.min(index - 4, samples.length - 9));
  const exposures = [first, first + 4, first + 8];
  if (!exposures.includes(index)) exposures[index < 4 ? 0 : 2] = index;

  return (
    <div className="dv-sequence" aria-hidden="true">
      {exposures.map((frame, slot) => (
        <div className="dv-exposure" data-current={frame === index} key={slot}>
          <svg viewBox="0 0 256 362" focusable="false" aria-hidden="true">
            <image
              href={studyAtlas}
              width="1536"
              height="1810"
              x={-(frame % 6) * 256}
              y={-Math.floor(frame / 6) * 362}
            />
            {frame === index && (
              <Skeleton joints={samples[frame].joints} color="#eeff72" />
            )}
          </svg>
          <span>{samples[frame].time.toFixed(2)} s</span>
        </div>
      ))}
    </div>
  );
}

export function StudyPlayer() {
  const stage = useRef(null);
  const video = useRef(null);
  const requestedTime = useRef(startingTime);
  const [view, setView] = useState("sequence");
  const [time, setTime] = useState(startingTime);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const frame = Math.min(Math.round(time * frameRate), lastFrame);

  useEffect(() => {
    const element = video.current;
    const pauseWhenHidden = () => {
      if (document.hidden) element.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) element.pause();
    });
    observer.observe(stage.current);
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", pauseWhenHidden);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const element = video.current;
    if (!element.requestVideoFrameCallback) return;
    let id;
    function update(_, metadata) {
      setTime(Math.min(metadata.mediaTime, lastTime));
      id = element.requestVideoFrameCallback(update);
    }
    id = element.requestVideoFrameCallback(update);
    return () => element.cancelVideoFrameCallback(id);
  }, [playing]);

  function seek(nextTime) {
    requestedTime.current = nextTime;
    const element = video.current;
    element.pause();
    if (element.readyState >= 1) element.currentTime = nextTime;
    setTime(nextTime);
  }

  async function togglePlayback() {
    const element = video.current;
    if (!element.paused) {
      element.pause();
      return;
    }
    if (frame === lastFrame) seek(0);
    try {
      await element.play();
    } catch (cause) {
      if (cause.name !== "AbortError") setError(true);
    }
  }

  return (
    <figure
      className="dv-study"
      aria-label="Interactive motion study from Dance Vision’s Hiplet test footage"
    >
      <div className="dv-instrument" ref={stage}>
        <div
          className="dv-view-switch"
          data-view={view}
          role="group"
          aria-label="Motion study view"
        >
          <button
            type="button"
            aria-pressed={view === "sequence"}
            onClick={() => setView("sequence")}
          >
            Sequence
          </button>
          <button
            type="button"
            aria-pressed={view === "footage"}
            onClick={() => setView("footage")}
          >
            Footage
          </button>
        </div>
        <div className="dv-screen" data-view={view}>
          <div className="dv-recording" aria-hidden={view !== "footage"}>
            <video
              ref={video}
              src={studyClip}
              muted
              playsInline
              preload="metadata"
              aria-label="Two dancers tracked in a Hiplet rehearsal"
              onLoadedMetadata={() => {
                video.current.currentTime = requestedTime.current;
              }}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onTimeUpdate={(event) => {
                const element = event.currentTarget;
                if (!element.paused && !element.requestVideoFrameCallback)
                  setTime(Math.min(element.currentTime, lastTime));
              }}
              onEnded={() => {
                setPlaying(false);
                setTime(lastTime);
              }}
              onError={() => setError(true)}
            />
            <svg viewBox="0 0 816 552" aria-hidden="true" focusable="false">
              <Skeleton joints={tracks[0][frame]} color="#8fe1ff" />
              <Skeleton joints={tracks[1][frame]} color="#eeff72" />
            </svg>
          </div>
          {view === "sequence" && <Sequence time={time} />}
        </div>
        <div className="dv-controls">
          <button
            className="dv-play"
            type="button"
            onClick={togglePlayback}
            disabled={error}
            aria-label={playing ? "Pause motion study" : "Play motion study"}
          >
            <span
              aria-hidden="true"
              className={playing ? "dv-pause-icon" : "dv-play-icon"}
            />
          </button>
          <input
            type="range"
            min="0"
            max={lastFrame}
            step="1"
            value={frame}
            aria-label="Motion study playhead"
            aria-valuetext={`${time.toFixed(2)} seconds`}
            style={{ "--played": `${(time / lastTime) * 100}%` }}
            onChange={(event) => seek(Number(event.target.value) / frameRate)}
          />
          <span className="dv-time" aria-hidden="true">
            {time.toFixed(2)} / {lastTime.toFixed(2)} s
          </span>
        </div>
      </div>
      {error && (
        <p className="dv-error" role="status">
          Playback is unavailable. Use the slider to explore the sequence.
        </p>
      )}
      <figcaption>
        Two dancers from <a href={footage}>VOA’s Hiplet rehearsal footage</a>
      </figcaption>
    </figure>
  );
}

export default function DanceVision() {
  return (
    <article
      className="dv-feature"
      id="dance-vision"
      aria-labelledby="dance-vision-title"
    >
      <div className="dv-copy">
        <span className="dv-category">Computer vision</span>
        <h3 id="dance-vision-title">Dance Vision</h3>
        <p>
          I built Dance Vision so dancers can put a practice take next to the
          choreography. It lines up the same move in both clips and lets you
          loop the counts you want to work on.
        </p>
        <details className="dv-notes">
          <summary>How it works</summary>
          <p>
            MediaPipe tracks joints in each video. I use dynamic time warping to
            match the movements when the dancers go at different speeds. If
            someone moves out of view, the comparison leaves a gap. Both videos
            stay on your computer.
          </p>
        </details>
        <div className="dv-links">
          <Link className="text-link" to="/projects/dance-vision">
            Project notes
          </Link>
          <a className="text-link" href={danceVisionSource}>
            GitHub
          </a>
        </div>
      </div>
      <StudyPlayer />
    </article>
  );
}
