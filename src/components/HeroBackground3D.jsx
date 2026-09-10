import { useEffect, useRef } from "react";
// Small, projected 3D wireframe: no WebGL, textures, libraries or per-frame React state.
export default function HeroBackground3D() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current,
      hero = canvas.closest("section");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia("(max-width: 700px)");
    let frame = 0,
      width = 0,
      height = 0,
      visible = true,
      time = 0,
      last = 0;
    let pointer = { x: 0, y: 0 },
      smooth = { x: 0, y: 0 };
    const rings = Array.from({ length: 7 }, (_, i) =>
      Array.from({ length: 65 }, (_, j) => {
        const a = (j / 64) * Math.PI * 2,
          tilt = (i / 7) * Math.PI;
        return [
          Math.cos(a),
          Math.sin(a) * Math.cos(tilt),
          Math.sin(a) * Math.sin(tilt),
        ];
      }),
    );
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const radius = Math.min(width * 0.28, height * 0.5),
        cx = width * 0.68 + smooth.x,
        cy = height * 0.49 + smooth.y;
      const rotation = time * 0.000045 + 0.4,
        c = Math.cos(rotation),
        s = Math.sin(rotation);
      ctx.lineWidth = 0.8;
      rings.forEach((ring, i) => {
        ctx.beginPath();
        ring.forEach(([x, y, z], j) => {
          const rx = x * c + z * s,
            rz = z * c - x * s;
          const perspective = 3 / (3 - rz * 0.28);
          const px = cx + rx * radius * perspective,
            py = cy + y * radius * 0.85 * perspective;
          if (!j) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = `rgba(40,91,153,${mobile.matches ? 0.07 : 0.105 + i * 0.003})`;
        ctx.stroke();
      });
    };
    const tick = (stamp) => {
      frame = 0;
      if (!visible || document.hidden || reduced.matches || mobile.matches)
        return;
      if (!last || stamp - last >= 32) {
        time += last ? Math.min(stamp - last, 50) : 0;
        last = stamp;
        smooth.x += (pointer.x - smooth.x) * 0.04;
        smooth.y += (pointer.y - smooth.y) * 0.04;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (reduced.matches || mobile.matches) {
        smooth = { x: 0, y: 0 };
        time = 0;
      }
      draw();
      if (visible && !document.hidden && !reduced.matches && !mobile.matches)
        frame = requestAnimationFrame(tick);
    };
    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sync();
    };
    const move = (event) => {
      if (mobile.matches || reduced.matches || event.pointerType === "touch")
        return;
      const r = hero.getBoundingClientRect();
      pointer = {
        x: ((event.clientX - r.left) / r.width - 0.5) * 12,
        y: ((event.clientY - r.top) / r.height - 0.5) * 8,
      };
    };
    const leave = () => {
      pointer = { x: 0, y: 0 };
    };
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    viewObserver.observe(hero);
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    mobile.addEventListener("change", sync);
    resize();
    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      viewObserver.disconnect();
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      mobile.removeEventListener("change", sync);
    };
  }, []);
  return (
    <canvas ref={canvasRef} className="hero-background-3d" aria-hidden="true" />
  );
}
