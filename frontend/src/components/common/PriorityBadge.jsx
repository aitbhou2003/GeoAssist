const labels = {
  low: "Faible",
  normal: "Normale",
  high: "Élevée",
  critical: "Critique",
};

const styles = {
  low: "border-slate-200 bg-slate-50 text-slate-700",
  normal: "border-sky-200 bg-sky-50 text-sky-800",
  high: "border-amber-200 bg-amber-50 text-amber-800",
  critical: "border-rose-200 bg-rose-50 text-rose-800",
};

export default function PriorityBadge({ value = "normal" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold ${styles[value] || styles.normal}`}
    >
      Priorité {labels[value] || labels.normal}
    </span>
  );
}
