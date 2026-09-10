import { useLayoutEffect, useRef, useState } from "react";
import { m as Motion, useReducedMotion } from "framer-motion";
import { lineDraw, nodeReveal, viewport } from "../motion/patterns";
const inputs = ["Website", "Brand", "Marketing"];
const outputs = [
  ["Team", "Employee accounts"],
  ["Support", "Shared mailboxes"],
  ["Operations", "Daily workflows"],
];
export default function SystemsDiagram() {
  const root = useRef(null);
  const reduced = useReducedMotion();
  const [geometry, setGeometry] = useState(null);
  useLayoutEffect(() => {
    const element = root.current;
    let frame;
    const measure = () => {
      const box = element.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const width = element.clientWidth,
        height = element.clientHeight;
      const point = (name) => {
        const r = element
          .querySelector(`[data-node="${name}"]`)
          .getBoundingClientRect();
        return {
          x: ((r.left - box.left) * width) / box.width,
          y: ((r.top - box.top) * height) / box.height,
          w: (r.width * width) / box.width,
          h: (r.height * height) / box.height,
        };
      };
      const hub = point("hub"),
        top = inputs.map(point),
        bottom = outputs.map(([name]) => point(name));
      const cx = hub.x + hub.w / 2;
      const mobile =
        getComputedStyle(element)
          .getPropertyValue("--diagram-stacked")
          .trim() === "1";
      let paths;
      if (mobile) {
        const inputBus = width - 8,
          outputBus = 8;
        const junction = hub.y + hub.h + 18;
        paths = top.map(
          (n) =>
            `M${n.x + n.w} ${n.y + n.h / 2} H${inputBus} V${hub.y + hub.h / 2} H${hub.x + hub.w}`,
        );
        paths.push(`M${cx} ${hub.y + hub.h} V${junction} H${outputBus}`);
        paths.push(
          ...bottom.map(
            (n) => `M${outputBus} ${junction} V${n.y + n.h / 2} H${n.x}`,
          ),
        );
      } else {
        const joinTop = (Math.max(...top.map((n) => n.y + n.h)) + hub.y) / 2;
        const junction =
          (hub.y + hub.h + Math.min(...bottom.map((n) => n.y))) / 2;
        paths = top.map(
          (n) => `M${n.x + n.w / 2} ${n.y + n.h} V${joinTop} H${cx} V${hub.y}`,
        );
        paths.push(`M${cx} ${hub.y + hub.h} V${junction}`);
        paths.push(
          ...bottom.map((n) => `M${cx} ${junction} H${n.x + n.w / 2} V${n.y}`),
        );
      }
      setGeometry({ width, height, paths });
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    element
      .querySelectorAll("[data-node]")
      .forEach((node) => observer.observe(node));
    measure();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <Motion.div
      ref={root}
      className="systems-diagram"
      initial={reduced ? false : "hidden"}
      whileInView="visible"
      viewport={viewport}
      role="img"
      aria-label="Website, Brand and Marketing connect to Butter Paws Microsoft 365. Microsoft 365 branches to Team employee accounts, Support shared mailboxes, and Operations daily workflows."
    >
      {geometry && (
        <svg
          className="system-connectors"
          width={geometry.width}
          height={geometry.height}
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          aria-hidden="true"
        >
          {geometry.paths.map((d, i) => (
            <Motion.path
              key={i}
              data-connection={i}
              d={d}
              variants={reduced ? undefined : lineDraw}
              custom={i}
            />
          ))}
        </svg>
      )}
      {inputs.map((name, i) => (
        <Motion.div
          data-node={name}
          className={`system-node system-input input-${i}`}
          key={name}
          variants={reduced ? undefined : nodeReveal}
          custom={i}
          aria-hidden="true"
        >
          {name}
        </Motion.div>
      ))}
      <Motion.div
        data-node="hub"
        className="system-hub"
        variants={reduced ? undefined : nodeReveal}
        custom={3}
        aria-hidden="true"
      >
        <span>Butter Paws</span>
        <strong>Microsoft 365</strong>
        <small>Company email & shared communication</small>
      </Motion.div>
      {outputs.map(([name, detail], i) => (
        <Motion.div
          data-node={name}
          className={`system-node system-output output-${i}`}
          key={name}
          variants={reduced ? undefined : nodeReveal}
          custom={i + 4}
          aria-hidden="true"
        >
          <strong>{name}</strong>
          <span>{detail}</span>
        </Motion.div>
      ))}
    </Motion.div>
  );
}
