import { Link } from "react-router-dom";

const styles = {
  primary: "bg-primary text-white shadow-soft hover:bg-[#256d2a]",
  secondary: "border border-primary/25 bg-white text-primary hover:bg-primary/5 dark:bg-[#1E1E1E] dark:text-secondary",
  ghost: "text-ink hover:bg-black/5 dark:text-white dark:hover:bg-white/10"
};

export default function Button({ to, href, children, variant = "primary", className = "", icon: Icon, ...props }) {
  const classes = `focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold transition ${styles[variant]} ${className}`;
  const content = (
    <>
      {Icon ? <Icon className="h-4 w-4" aria-hidden="true" /> : null}
      <span>{children}</span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    );
  }

  return (
    <button className={classes} {...props}>
      {content}
    </button>
  );
}
