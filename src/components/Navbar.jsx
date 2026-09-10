import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
const items = [
  ["hero", "Home"],
  ["about", "About"],
  ["experience", "Experience"],
  ["education", "Education"],
  ["projects", "Projects"],
  ["contact", "Contact"],
];
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("hero");
  const location = useLocation();
  const nav = useRef(null);
  const toggle = useRef(null);
  useEffect(() => {
    if (location.pathname !== "/") return;
    const nodes = items
      .map(([id]) => document.getElementById(id))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length) setActive(visible[visible.length - 1].target.id);
      },
      { rootMargin: "-15% 0px -55% 0px", threshold: 0 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [location.pathname]);
  useEffect(() => {
    const onEscape = (event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const outside = (event) => {
      if (!nav.current?.contains(event.target)) setOpen(false);
    };
    const media = matchMedia("(max-width: 700px)");
    const resize = () => {
      setOpen(false);
      if (!media.matches && document.activeElement === toggle.current)
        nav.current.querySelector("a").focus();
    };
    document.addEventListener("keydown", onEscape);
    document.addEventListener("pointerdown", outside);
    media.addEventListener("change", resize);
    return () => {
      document.removeEventListener("keydown", onEscape);
      document.removeEventListener("pointerdown", outside);
      media.removeEventListener("change", resize);
    };
  }, [open]);
  const close = () => setOpen(false);
  return (
    <header className="site-header">
      <nav
        className="navbar container"
        ref={nav}
        aria-label="Main navigation"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close();
        }}
      >
        <Link to="/" className="nav-name" onClick={close}>
          Connor Sytha<span aria-hidden="true">.</span>
        </Link>
        <button
          ref={toggle}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="navigation-links"
          onClick={() => setOpen(!open)}
        >
          Menu{" "}
          <span
            className={open ? "menu-symbol open" : "menu-symbol"}
            aria-hidden="true"
          >
            +
          </span>
        </button>
        <ul
          id="navigation-links"
          className={`nav-links ${open ? "is-open" : ""}`}
        >
          {items.map(([id, label]) => (
            <li key={id}>
              <Link
                to={`/#${id}`}
                onClick={() => {
                  close();
                  setActive(id);
                }}
                aria-current={
                  (
                    location.pathname === "/"
                      ? active === id
                      : id === "projects"
                  )
                    ? "location"
                    : undefined
                }
              >
                {label}
                <span className="nav-underline" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
