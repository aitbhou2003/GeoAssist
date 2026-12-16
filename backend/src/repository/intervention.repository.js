import Intervention from "../models/intervention.model.js";
import mongoose from "mongoose";
import {
  NEARBY_PRIORITY_BONUS_KM,
  PRIORITY_RANK,
} from "../config/interventionPriority.js";

export async function existsInterventionBySite(siteId) {
  return await Intervention.exists({ site: siteId });
}

export async function existsInterventionByEquipment(equipmentId) {
  return await Intervention.exists({ equipement: equipmentId });
}

export async function createIntervention(interventionData) {
  const intervention = await Intervention.create(interventionData);

  return intervention;
}

export async function findInterventions(filters) {
  return await Intervention.find(filters)
    .populate("site", "nom adresse")
    .populate("equipement", "nom reference numeroSerie categorie etat dateFinGarantie")
    .populate("secteur", "code libelle actif")
    .populate("client", "nom email")
    .populate("technicien", "nom email")
    .sort({ createdAt: -1 });
}

export async function findNearbyInterventions(location, rayon, priorite) {
  const query = { statut: "a_prendre_en_charge" };
  if (priorite) query.priorite = priorite;

  return await Intervention.aggregate([
    {
      $geoNear: {
        near: location,
        distanceField: "distance",
        maxDistance: rayon * 1000,
        spherical: true,
        query,
      },
    },
    {
      $addFields: {
        priorityAdjustedDistance: {
          $subtract: [
            { $divide: ["$distance", 1000] },
            {
              $multiply: [
                {
                  $switch: {
                    branches: Object.entries(PRIORITY_RANK).map(([value, rank]) => ({
                      case: { $eq: ["$priorite", value] },
                      then: rank,
                    })),
                    default: PRIORITY_RANK.normal,
                  },
                },
                NEARBY_PRIORITY_BONUS_KM,
              ],
            },
          ],
        },
      },
    },
    { $sort: { priorityAdjustedDistance: 1, distance: 1 } },
    {
      $lookup: {
        from: "sites",
        localField: "site",
        foreignField: "_id",
        as: "site",
      },
    },
    {
      $unwind: "$site",
    },
    {
      $lookup: {
        from: "secteurs",
        localField: "secteur",
        foreignField: "_id",
        as: "secteur",
      },
    },
    {
      $unwind: "$secteur",
    },
    { $limit: 5 },
    {
      $project: {
        titre: 1,
        description: 1,
        priorite: 1,
        statut: 1,
        location: 1,
        distance: { $round: [{ $divide: ["$distance", 1000] }, 2] },
        createdAt: 1,

        "site._id": 1,
        "site.nom": 1,
        "site.adresse": 1,

        "secteur._id": 1,
        "secteur.code": 1,
        "secteur.libelle": 1,
      },
    },
  ]);
}

export async function updateInterventionPriority(
  interventionId,
  clientId,
  priorite,
  deadlines,
) {
  return await Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      client: clientId,
      statut: "a_prendre_en_charge",
      technicien: null,
    },
    {
      $set: {
        priorite,
        ...deadlines,
        responseSlaNotifiedAt: null,
        resolutionSlaNotifiedAt: null,
      },
    },
    { new: true, runValidators: true },
  )
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle actif")
    .populate("client", "nom email")
    .populate("technicien", "nom email");
}

export async function hasActiveIntervention(technicienId) {
  return await Intervention.exists({
    technicien: technicienId,
    statut: {
      $in: ["affectee", "en_cours"],
    },
  });
}

export async function claimIntervention(interventionId, technicienId) {
  const acceptedAt = new Date();
  return await Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      statut: "a_prendre_en_charge",
      technicien: null,
    },
    {
      $set: {
        technicien: technicienId,
        statut: "affectee",
        dateAcceptation: acceptedAt,
      },
      $push: {
        historique: {
          statut: "affectee",
          acteur: technicienId,
          date: acceptedAt,
        },
      },
    },
    {
      new: true,
      runValidators: true,
    },
  )
    .populate("site", "nom adresse")
    .populate("client", "nom email")
    .populate("secteur", "code libelle")
    .populate("technicien", "nom email");
}

export async function findInterventionById(interventionId) {
  return await Intervention.findById(interventionId);
}

export async function updateInterventionStatus(
  interventionId,
  technicienId,
  currentStatus,
  newStatus,
) {
  const updateData = {
    statut: newStatus,
  };

  if (newStatus === "terminee") {
    updateData.dateCloture = new Date();
  }

  return await Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      technicien: technicienId,
      statut: currentStatus,
    },
    {
      $set: updateData,
      $push: {
        historique: {
          statut: newStatus,
          acteur: technicienId,
          date: new Date(),
        },
      },
    },
    {
      new: true,
      runValidators: true,
    },
  )
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle")
    .populate("technicien", "nom email");
}

export async function addNoteToIntervention(
  interventionId,
  userId,
  userRole,
  text,
) {
  const ownerFilter =
    userRole === "client" ? { client: userId } : { technicien: userId };

  return await Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      ...ownerFilter,
      statut: { $in: ["a_prendre_en_charge","affectee", "en_cours"] },
    },
    {
      $push: {
        notes: {
          text,
          auteur: userId,
        },
      },
    },
    {
      new: true,
      runValidators: true,
    },
  )
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle")
    .populate("technicien", "nom email")
    .populate("notes.auteur", "nom email");
}

export async function findInterventionHistory(
  interventionId,
  userId,
  userRole,
) {
  const filters = {
    _id: interventionId,
  };

  if (userRole === "client") {
    filters.client = userId;
  } else if (userRole === "technicien") {
    filters.technicien = userId;
  }

  return await Intervention.findOne(filters)
    .select(
      "titre statut priorite client technicien site equipement secteur historique notes dateCloture createdAt responseDeadline resolutionDeadline dateAcceptation",
    )
    .populate("client", "nom email")
    .populate("technicien", "nom email")
    .populate("site", "nom adresse")
    .populate("equipement", "nom reference numeroSerie categorie description etat dateFinGarantie")
    .populate("secteur", "code libelle")
    .populate("historique.acteur", "nom email")
    .populate("notes.auteur", "nom email");
}


export async function isOpenInterventionWithinRadius(
  interventionId,
  location,
  rayon,
) {
  const [match] = await Intervention.aggregate([
    {
      $geoNear: {
        near: location,
        distanceField: "distance",
        maxDistance: rayon * 1000,
        spherical: true,
        query: {
          _id: new mongoose.Types.ObjectId(interventionId),
          statut: "a_prendre_en_charge",
          technicien: null,
        },
      },
    },
    { $limit: 1 },
    { $project: { _id: 1 } },
  ]);

  return Boolean(match);
}
