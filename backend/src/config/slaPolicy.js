function configuredMinutes(name, fallback) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function configuredInterval() {
  const value = Number(process.env.SLA_CHECK_INTERVAL_MS);
  return Number.isFinite(value) && value >= 10_000 ? value : 60_000;
}

export const SLA_POLICY = Object.freeze({
  critical: {
    responseMinutes: configuredMinutes("SLA_CRITICAL_RESPONSE_MINUTES", 30),
    resolutionMinutes: configuredMinutes("SLA_CRITICAL_RESOLUTION_MINUTES", 120),
  },
  high: {
    responseMinutes: configuredMinutes("SLA_HIGH_RESPONSE_MINUTES", 120),
    resolutionMinutes: configuredMinutes("SLA_HIGH_RESOLUTION_MINUTES", 480),
  },
  normal: {
    responseMinutes: configuredMinutes("SLA_NORMAL_RESPONSE_MINUTES", 1440),
    resolutionMinutes: configuredMinutes("SLA_NORMAL_RESOLUTION_MINUTES", 2880),
  },
  low: {
    responseMinutes: configuredMinutes("SLA_LOW_RESPONSE_MINUTES", 2880),
    resolutionMinutes: configuredMinutes("SLA_LOW_RESOLUTION_MINUTES", 5760),
  },
});

export const SLA_CHECK_INTERVAL_MS = configuredInterval();

export function calculateSlaDeadlines(priorite = "normal", startDate = new Date()) {
  const policy = SLA_POLICY[priorite] || SLA_POLICY.normal;
  const start = new Date(startDate);

  return {
    responseDeadline: new Date(start.getTime() + policy.responseMinutes * 60_000),
    resolutionDeadline: new Date(start.getTime() + policy.resolutionMinutes * 60_000),
  };
}

function statusAt(deadline, completedAt, now, isOpen) {
  if (completedAt) return completedAt <= deadline ? "within" : "overdue";
  if (isOpen && now >= deadline) return "overdue";
  return "pending";
}

export function getInterventionSla(intervention, now = new Date()) {
  const start = new Date(intervention.createdAt || now);
  const priority = intervention.priorite || "normal";
  const defaults = calculateSlaDeadlines(priority, start);
  const responseDeadline = intervention.responseDeadline
    ? new Date(intervention.responseDeadline)
    : defaults.responseDeadline;
  const resolutionDeadline = intervention.resolutionDeadline
    ? new Date(intervention.resolutionDeadline)
    : defaults.resolutionDeadline;
  const acceptedEntry = intervention.historique?.find(
    (entry) => entry.statut === "affectee" && entry.date,
  );
  const acceptedAt = intervention.dateAcceptation
    ? new Date(intervention.dateAcceptation)
    : acceptedEntry
      ? new Date(acceptedEntry.date)
      : null;
  const completedAt = intervention.dateCloture
    ? new Date(intervention.dateCloture)
    : null;
  const isOpen = intervention.statut !== "terminee";
  const responseStatus = statusAt(
    responseDeadline,
    acceptedAt,
    now,
    isOpen && intervention.statut === "a_prendre_en_charge",
  );
  const resolutionStatus = statusAt(
    resolutionDeadline,
    completedAt,
    now,
    isOpen,
  );
  const status =
    responseStatus === "overdue" || resolutionStatus === "overdue"
      ? "overdue"
      : responseStatus === "within" && resolutionStatus === "within"
        ? "within"
        : "pending";

  return {
    responseDeadline,
    resolutionDeadline,
    responseStatus,
    resolutionStatus,
    status,
    isOverdue: status === "overdue",
    responseRemainingMs: responseStatus === "pending"
      ? Math.max(0, responseDeadline.getTime() - now.getTime())
      : 0,
    resolutionRemainingMs: resolutionStatus === "pending"
      ? Math.max(0, resolutionDeadline.getTime() - now.getTime())
      : 0,
    responseTimeMs: acceptedAt ? Math.max(0, acceptedAt.getTime() - start.getTime()) : null,
    resolutionTimeMs: completedAt ? Math.max(0, completedAt.getTime() - start.getTime()) : null,
  };
}

export function withInterventionSla(intervention, now = new Date()) {
  const plain = typeof intervention?.toObject === "function"
    ? intervention.toObject()
    : { ...intervention };
  const sla = getInterventionSla(plain, now);
  return {
    ...plain,
    responseDeadline: plain.responseDeadline || sla.responseDeadline,
    resolutionDeadline: plain.resolutionDeadline || sla.resolutionDeadline,
    sla,
  };
}
