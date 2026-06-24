export default function Card({ children, className = "" }) {
  return (
    <article className={`rounded-lg border border-black/5 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-soft dark:border-white/10 dark:bg-[#1E1E1E] ${className}`}>
      {children}
    </article>
  );
}
