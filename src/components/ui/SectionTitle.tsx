interface SectionTitleProps {
  eyebrow: string;
  title: string;
  copy?: string;
}

export default function SectionTitle({ eyebrow, title, copy }: SectionTitleProps) {
  return (
    <div className="mb-9 max-w-2xl">
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">
        {eyebrow}
      </p>
      <h2 className="font-display text-3xl font-semibold leading-tight text-stone-950 sm:text-4xl">
        {title}
      </h2>
      {copy && <p className="mt-3 text-stone-600">{copy}</p>}
    </div>
  );
}
