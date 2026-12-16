import SlaBadge from "./SlaBadge";

function formatDuration(milliseconds) {
  if (milliseconds === null || milliseconds === undefined) return "Non mesuré";
  const minutes = Math.floor(milliseconds / 60_000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const remainingMinutes = minutes % 60;
  if (days) return `${days} j ${hours} h`;
  if (hours) return `${hours} h ${remainingMinutes} min`;
  return `${remainingMinutes} min`;
}

function deadlineText(date) {
  return date ? new Date(date).toLocaleString() : "Non disponible";
}

function slaStep(title, status, deadline, duration, remaining) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 text-sm font-bold text-ink-950">{title}</h3>
        <SlaBadge value={status} />
      </div>
      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex justify-between gap-3"><dt className="text-slate-500">Échéance</dt><dd className="text-right font-medium text-ink-950">{deadlineText(deadline)}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-slate-500">Durée mesurée</dt><dd className="font-medium text-ink-950">{formatDuration(duration)}</dd></div>
        {status === "pending" && <div className="flex justify-between gap-3"><dt className="text-slate-500">Temps restant à la dernière actualisation</dt><dd className="font-medium text-ink-950">{formatDuration(remaining)}</dd></div>}
      </dl>
    </div>
  );
}

export default function SlaPanel({ sla }) {
  if (!sla) return null;

  return (
    <section className="ui-card mb-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div><p className="eyebrow">Engagement de service</p><h2 className="section-title">Délais SLA</h2></div>
        <SlaBadge value={sla.status} />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {slaStep("Délai de réponse", sla.responseStatus, sla.responseDeadline, sla.responseTimeMs, sla.responseRemainingMs)}
        {slaStep("Délai de résolution", sla.resolutionStatus, sla.resolutionDeadline, sla.resolutionTimeMs, sla.resolutionRemainingMs)}
      </div>
      <p className="mb-0 mt-4 text-xs text-slate-500">Les durées et l’état SLA sont calculés par le serveur. Le temps restant est celui du dernier chargement.</p>
    </section>
  );
}
