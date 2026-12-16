import Intervention from "../models/intervention.model.js";

export async function findClientSlaRecords(clientId) {
  return await Intervention.find({ client: clientId })
    .select("createdAt priorite statut responseDeadline resolutionDeadline dateAcceptation historique dateCloture")
    .lean();
}

export function findInterventionsMissingSla() {
  return Intervention.find({
    $or: [
      { responseDeadline: null },
      { resolutionDeadline: null },
      { dateAcceptation: null, statut: { $ne: "a_prendre_en_charge" } },
    ],
  }).select("createdAt priorite statut historique responseDeadline resolutionDeadline dateAcceptation");
}

export async function updateSlaDeadlines(interventionId, deadlines) {
  return await Intervention.updateOne(
    { _id: interventionId },
    { $set: deadlines },
  );
}

export async function findOverdueResponseCandidates(now) {
  return await Intervention.find({
    statut: { $in: ["a_prendre_en_charge", "affectee", "en_cours", "terminee"] },
    responseDeadline: { $lte: now },
    responseSlaNotifiedAt: null,
    $or: [
      { dateAcceptation: null },
      { $expr: { $gt: ["$dateAcceptation", "$responseDeadline"] } },
    ],
  }).select("_id client titre");
}

export async function claimResponseSlaNotification(interventionId, now) {
  return await Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      statut: { $in: ["a_prendre_en_charge", "affectee", "en_cours", "terminee"] },
      responseDeadline: { $lte: now },
      responseSlaNotifiedAt: null,
      $or: [
        { dateAcceptation: null },
        { $expr: { $gt: ["$dateAcceptation", "$responseDeadline"] } },
      ],
    },
    { $set: { responseSlaNotifiedAt: now } },
    { new: true },
  ).select("_id client titre");
}

export async function releaseResponseSlaNotification(interventionId, now) {
  return await Intervention.updateOne(
    { _id: interventionId, responseSlaNotifiedAt: now },
    { $set: { responseSlaNotifiedAt: null } },
  );
}

export async function findOverdueResolutionCandidates(now) {
  return await Intervention.find({
    resolutionSlaNotifiedAt: null,
    $or: [
      {
        statut: { $in: ["a_prendre_en_charge", "affectee", "en_cours"] },
        resolutionDeadline: { $lte: now },
      },
      {
        statut: "terminee",
        $expr: { $gt: ["$dateCloture", "$resolutionDeadline"] },
      },
    ],
  }).select("_id client titre");
}

export async function claimResolutionSlaNotification(interventionId, now) {
  return await Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      resolutionSlaNotifiedAt: null,
      $or: [
        {
          statut: { $in: ["a_prendre_en_charge", "affectee", "en_cours"] },
          resolutionDeadline: { $lte: now },
        },
        {
          statut: "terminee",
          $expr: { $gt: ["$dateCloture", "$resolutionDeadline"] },
        },
      ],
    },
    { $set: { resolutionSlaNotifiedAt: now } },
    { new: true },
  ).select("_id client titre");
}

export async function releaseResolutionSlaNotification(interventionId, now) {
  return await Intervention.updateOne(
    { _id: interventionId, resolutionSlaNotifiedAt: now },
    { $set: { resolutionSlaNotifiedAt: null } },
  );
}
