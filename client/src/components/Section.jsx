export default function Section({ eyebrow, title, children, className = "" }) {
  return (
    <section className={`py-16 sm:py-20 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        {eyebrow ? <p className="text-sm font-extrabold uppercase tracking-[0.22em] text-primary dark:text-secondary">{eyebrow}</p> : null}
        {title ? <h2 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2> : null}
        <div className={title ? "mt-8" : ""}>{children}</div>
      </div>
    </section>
  );
}
