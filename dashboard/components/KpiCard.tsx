type Props = {
  label: string;
  value: string | number;
  hint?: string;
};

export default function KpiCard({ label, value, hint }: Props) {
  return (
    <div className="bg-surface border border-line rounded-xl2 shadow-card p-4">
      <div className="text-xs text-ink-muted">{label}</div>
      <div className="mt-2 text-[24px] font-semibold leading-none tracking-tight text-ink">
        {value}
      </div>
      {hint && <div className="mt-1.5 text-2xs text-ink-subtle">{hint}</div>}
    </div>
  );
}
