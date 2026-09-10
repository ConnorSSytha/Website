import { Link } from "react-router";
export default function Button({
  children,
  to,
  href,
  variant = "primary",
  arrow = true,
  className = "",
  ...props
}) {
  const classes = `button button--${variant} ${className}`;
  const content = (
    <>
      <span className="button-label">{children}</span>
      {arrow && (
        <span className="button-arrow" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M4 12h15m-6-6 6 6-6 6" />
          </svg>
        </span>
      )}
    </>
  );
  if (to)
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  if (href)
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    );
  return (
    <button type="button" className={classes} {...props}>
      {content}
    </button>
  );
}
