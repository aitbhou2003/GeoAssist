const labels = {
  pending: "SLA en cours",
  within: "SLA respecté",
  overdue: "SLA dépassé",
};

const styles = {
  pending: "border-sky-200 bg-sky-50 text-sky-800",
  within: "border-emerald-200 bg-emerald-50 text-emerald-800",
  overdue: "border-rose-200 bg-rose-50 text-rose-800",
};

export default function SlaBadge({ value = "pending" }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold ${styles[value] || styles.pending}`}>
      {labels[value] || labels.pending}
    </span>
  );
}
