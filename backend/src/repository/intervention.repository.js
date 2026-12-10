import Intervention from "../models/intervention.model.js";

export async function existsInterventionBySite(siteId) {
  return await Intervention.exists({ site: siteId });
}

export async function createIntervention(interventionData) {
  const intervention = await Intervention.create(interventionData);

  return intervention;
}

export async function findInterventions(filters) {
  return await Intervention.find(filters)
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle actif")
    .populate("client", "nom email")
    .populate("technicien", "nom email")
    .sort({ createdAt: -1 });
}

export async function findNearbyInterventions(location, rayon) {
  return await Intervention.aggregate([
    {
      $geoNear: {
        near: location,
        distanceField: "distance",
        maxDistance: rayon * 1000,
        spherical: true,
        query: {
          statut: "a_prendre_en_charge",
        },
      },
    },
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
    {
      $limit: 5,
    },
    {
      $project: {
        titre: 1,
        description: 1,
        statut: 1,
        location: 1,
        distance: 1,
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
