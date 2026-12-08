import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";

const items = [
  ["projects", "Work"],
  ["about", "About"],
  ["contact", "Contact"],
];

export default function Navbar() {
  const [active, setActive] = useState("");
  const { pathname } = useLocation();

  useEffect(() => {
    const sections = ["hero", ...items.map(([id]) => id)]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const pageSection = pathname.startsWith("/projects/") ? "projects" : "";
    let frame;
    const updateActive = () => {
      const bottom = document.documentElement.scrollHeight - window.innerHeight;
      const atEnd = bottom > 0 && window.scrollY >= bottom - 2;
      const readingLine = Math.min(window.innerHeight * 0.25, 200);
      const current = sections.findLast(
        (section) => section.getBoundingClientRect().top <= readingLine,
      );
      setActive(atEnd ? "contact" : current?.id || pageSection);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateActive);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  return (
    <header className="site-header">
      <nav className="navbar container" aria-label="Main navigation">
        <Link className="wordmark" to="/#hero" aria-label="Connor Sytha, home">
          <span className="monogram" aria-hidden="true">
            cs<span>.</span>
          </span>
          <span className="wordmark-name">Connor Sytha</span>
        </Link>
        <ul className="nav-items">
          {items.map(([id, label]) => (
            <li key={id}>
              <Link
                to={`/#${id}`}
                aria-current={active === id ? "location" : undefined}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
