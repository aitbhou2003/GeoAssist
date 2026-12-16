import {
  claimResolutionSlaNotification,
  claimResponseSlaNotification,
  findClientSlaRecords,
  findInterventionsMissingSla,
  findOverdueResolutionCandidates,
  findOverdueResponseCandidates,
  releaseResolutionSlaNotification,
  releaseResponseSlaNotification,
  updateSlaDeadlines,
} from "../repository/sla.repository.js";
import { calculateSlaDeadlines, withInterventionSla } from "../config/slaPolicy.js";
import { notifyUser } from "./notification.service.js";

export async function getClientSlaSummaryService(clientId, now = new Date()) {
  const records = await findClientSlaRecords(clientId);
  const withSla = records.map((record) => withInterventionSla(record, now));
  const open = withSla.filter((item) => item.statut !== "terminee");
  const responseMeasured = withSla.filter((item) => item.sla.responseTimeMs !== null);
  const resolutionMeasured = withSla.filter((item) => item.sla.resolutionTimeMs !== null);
  const average = (values) => values.length
    ? values.reduce((total, item) => total + item, 0) / values.length
    : null;

  return {
    total: withSla.length,
    open: open.length,
    overdue: withSla.filter((item) => item.sla.isOverdue).length,
    currentlyOverdue: open.filter((item) => item.sla.isOverdue).length,
    averageResponseMinutes: average(responseMeasured.map((item) => item.sla.responseTimeMs / 60_000)),
    averageResolutionHours: average(resolutionMeasured.map((item) => item.sla.resolutionTimeMs / 3_600_000)),
    responseComplianceRate: responseMeasured.length
      ? responseMeasured.filter((item) => item.sla.responseStatus === "within").length / responseMeasured.length
      : null,
    resolutionComplianceRate: resolutionMeasured.length
      ? resolutionMeasured.filter((item) => item.sla.resolutionStatus === "within").length / resolutionMeasured.length
      : null,
  };
}

export async function backfillInterventionSlaDeadlines() {
  const cursor = findInterventionsMissingSla();
  let updated = 0;

  for await (const intervention of cursor) {
    const deadlines = calculateSlaDeadlines(
      intervention.priorite || "normal",
      intervention.createdAt || new Date(),
    );
    const acceptedAt =
      intervention.dateAcceptation ||
      intervention.historique?.find((entry) => entry.statut === "affectee")?.date;
    await updateSlaDeadlines(intervention._id, {
      ...deadlines,
      ...(acceptedAt ? { dateAcceptation: acceptedAt } : {}),
    });
    updated += 1;
  }

  return updated;
}

export async function runOverdueSlaCheck(now = new Date()) {
  const [responseCandidates, resolutionCandidates] = await Promise.all([
    findOverdueResponseCandidates(now),
    findOverdueResolutionCandidates(now),
  ]);
  let notified = 0;

  for (const candidate of responseCandidates) {
    const claimed = await claimResponseSlaNotification(candidate._id, now);
    if (!claimed) continue;
    const notification = await notifyUser(claimed.client, {
      type: "response_sla_overdue",
      message: `Le délai de réponse est dépassé pour « ${claimed.titre} »`,
      intervention: claimed._id,
    });
    if (!notification) {
      await releaseResponseSlaNotification(claimed._id, now);
      continue;
    }
    notified += 1;
  }

  for (const candidate of resolutionCandidates) {
    const claimed = await claimResolutionSlaNotification(candidate._id, now);
    if (!claimed) continue;
    const notification = await notifyUser(claimed.client, {
      type: "resolution_sla_overdue",
      message: `Le délai de résolution est dépassé pour « ${claimed.titre} »`,
      intervention: claimed._id,
    });
    if (!notification) {
      await releaseResolutionSlaNotification(claimed._id, now);
      continue;
    }
    notified += 1;
  }

  return notified;
}
