import { Link } from "react-router";
import { socialLinks } from "../data/portfolio";
export default function Footer() {
  return (
    <footer className="footer container">
      <p>© {new Date().getFullYear()} Connor Sean Sytha</p>
      <div>
        {socialLinks.map((link) => (
          <a
            key={link.label}
            href={link.href}
            {...(link.href.startsWith("https")
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            {link.label} <span aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
      <Link to="/#hero">
        Back to home <span aria-hidden="true">↑</span>
      </Link>
    </footer>
  );
}
