import mongoose from "mongoose";

import Intervention from "../models/intervention.model.js";

export async function getSectorStatistics(clientId, filters) {
  const match = {
    client: new mongoose.Types.ObjectId(clientId),
  };

  if (filters.dateDebut || filters.dateFin) {
    match.createdAt = {};

    if (filters.dateDebut) {
      match.createdAt.$gte = new Date(filters.dateDebut);
    }

    if (filters.dateFin) {
      match.createdAt.$lte = new Date(filters.dateFin);
      dateFin.setUTCHours(23, 59, 59, 999);
      match.createdAt.$lte = dateFin;
    }
  }

  return await Intervention.aggregate([
    {
      $match: match,
    },
    {
      $group: {
        _id: "$secteur",
        total: { $sum: 1 },
        aPrendreEnCharge: {
          $sum: {
            $cond: [{ $eq: ["$statut", "a_prendre_en_charge"] }, 1, 0],
          },
        },
        affectees: {
          $sum: {
            $cond: [{ $eq: ["$statut", "affectee"] }, 1, 0],
          },
        },
        enCours: {
          $sum: {
            $cond: [{ $eq: ["$statut", "en_cours"] }, 1, 0],
          },
        },
        terminees: {
          $sum: {
            $cond: [{ $eq: ["$statut", "terminee"] }, 1, 0],
          },
        },
        averageDurationMinutes: {
          $avg: {
            $cond: [
              { $eq: ["$statut", "terminee"] },
              {
                $divide: [
                  {
                    $subtract: ["$dateCloture", "$createdAt"],
                  },
                  60000,
                ],
              },
              null,
            ],
          },
        },
      },
    },

    {
      $lookup: {
        from: "secteurs",
        localField: "_id",
        foreignField: "_id",
        as: "secteur",
      },
    },
    {
      $unwind: "$secteur",
    },
    {
      $project: {
        _id: 0,

        secteur: {
          _id: "$secteur._id",
          code: "$secteur.code",
          libelle: "$secteur.libelle",
        },

        total: 1,
        aPrendreEnCharge: 1,
        affectees: 1,
        enCours: 1,
        terminees: 1,

        averageDurationMinutes: {
          $round: ["$averageDurationMinutes", 2],
        },
      },
    },

    {
      $sort: {
        "secteur.libelle": 1,
      },
    },
  ]);
}
