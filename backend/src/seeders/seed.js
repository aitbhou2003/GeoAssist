import mongoose from "mongoose";
import "dotenv/config";
import fs from "node:fs";

import User from "../models/user.model.js";
import Site from "../models/site.model.js";
import Secteur from "../models/secteur.model.js";
import Intervention from "../models/intervention.model.js";

import { hashPass } from "../utils/password.js";

const file = new URL("../data/communes-rehamna-clean.json", import.meta.url);

const geoJSON = JSON.parse(fs.readFileSync(file, "utf-8"));

function getRingCenter(ring) {
  let area = 0;
  let x = 0;
  let y = 0;

  for (let i = 0; i < ring.length - 1; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[i + 1];

    const cross = x1 * y2 - x2 * y1;

    area += cross;
    x += (x1 + x2) * cross;
    y += (y1 + y2) * cross;
  }

  area /= 2;

  if (Math.abs(area) < 1e-12) {
    const points = ring.slice(0, -1);

    return [
      points.reduce((sum, p) => sum + p[0], 0) / points.length,
      points.reduce((sum, p) => sum + p[1], 0) / points.length,
    ];
  }

  return [x / (6 * area), y / (6 * area)];
}

function getCommuneCenter(geometry) {
  if (geometry.type !== "MultiPolygon") {
    throw new Error("La géométrie doit être un MultiPolygon");
  }

  const polygons = geometry.coordinates;

  let largestRing = null;
  let largestArea = 0;

  for (const polygon of polygons) {
    const outerRing = polygon[0];

    const center = getRingCenter(outerRing);

    const area = Math.abs(
      outerRing.reduce((sum, point, index) => {
        if (index === outerRing.length - 1) return sum;

        const next = outerRing[index + 1];

        return sum + point[0] * next[1] - next[0] * point[1];
      }, 0),
    );

    if (area > largestArea) {
      largestArea = area;
      largestRing = outerRing;
    }
  }

  if (!largestRing) {
    throw new Error("Impossible de calculer le centre de la commune");
  }

  return getRingCenter(largestRing);
}

async function seedSecteurs() {
  if (
    geoJSON.type !== "FeatureCollection" ||
    !Array.isArray(geoJSON.features)
  ) {
    throw new Error("Fichier GeoJSON invalide");
  }

  const operations = geoJSON.features.map((feature) => {
    const { code, libelle, actif } = feature.properties;

    return {
      updateOne: {
        filter: { code },
        update: {
          $set: {
            code,
            libelle,
            actif,
            geometry: feature.geometry,
          },
        },
        upsert: true,
      },
    };
  });

  await Secteur.bulkWrite(operations);

  console.log(`Secteurs importés : ${operations.length}`);
}

async function cleanSeedData() {
  const seedEmails = [
    "client1@geoassist.test",
    "client2@geoassist.test",
    "technicien1@geoassist.test",
    "technicien2@geoassist.test",
  ];

  const oldUsers = await User.find({
    email: { $in: seedEmails },
  }).select("_id");

  const oldUserIds = oldUsers.map((user) => user._id);

  if (oldUserIds.length > 0) {
    await Intervention.deleteMany({
      client: { $in: oldUserIds },
    });

    await Site.deleteMany({
      client: { $in: oldUserIds },
    });
  }

  await User.deleteMany({
    email: { $in: seedEmails },
  });

  console.log("Anciennes données de test supprimées");
}

async function seedUsers() {
  const clientPassword = await hashPass("Client123!");
  const technicienPassword = await hashPass("Tech123!");

  const users = await User.create([
    {
      nom: "Client Rehamna 1",
      email: "client1@geoassist.test",
      password: clientPassword,
      role: "client",
    },
    {
      nom: "Client Rehamna 2",
      email: "client2@geoassist.test",
      password: clientPassword,
      role: "client",
    },
    {
      nom: "Technicien Rehamna 1",
      email: "technicien1@geoassist.test",
      password: technicienPassword,
      role: "technicien",
      disponible: false,
    },
    {
      nom: "Technicien Rehamna 2",
      email: "technicien2@geoassist.test",
      password: technicienPassword,
      role: "technicien",
      disponible: false,
    },
  ]);

  return {
    client1: users[0],
    client2: users[1],
    tech1: users[2],
    tech2: users[3],
  };
}

async function seedSites(users) {
  const communes = [
    {
      code: "074270101",
      nom: "Site Benguerir",
      adresse: "Centre-ville, Benguerir",
      client: users.client1,
    },
    {
      code: "074270117",
      nom: "Site Sidi Bou Othmane",
      adresse: "Centre, Sidi Bou Othmane",
      client: users.client1,
    },
    {
      code: "074270705",
      nom: "Site Bouchane",
      adresse: "Centre, Bouchane",
      client: users.client1,
    },
    {
      code: "074270723",
      nom: "Site Skhour Rehamna",
      adresse: "Centre, Skhour Rehamna",
      client: users.client2,
    },
    {
      code: "074270905",
      nom: "Site Jaidate",
      adresse: "Centre, Jaidate",
      client: users.client2,
    },
    {
      code: "074270907",
      nom: "Site Lamharra",
      adresse: "Centre, Lamharra",
      client: users.client2,
    },
  ];

  const sites = [];

  for (const commune of communes) {
    const secteur = await Secteur.findOne({
      code: commune.code,
      actif: true,
    });

    if (!secteur) {
      throw new Error(`Secteur introuvable ou inactif : ${commune.code}`);
    }

    const feature = geoJSON.features.find(
      (f) => f.properties.code === commune.code,
    );
    if (!feature) {
      throw new Error(`Feature GeoJSON introuvable : ${commune.code}`);
    }
    const coordinates = getCommuneCenter(secteur.geometry);

    sites.push({
      nom: commune.nom,
      client: commune.client._id,
      secteur: secteur._id,
      adresse: commune.adresse,
      location: {
        type: "Point",
        coordinates,
      },
    });
  }

  const createdSites = await Site.create(sites);

  console.log(`Sites créés : ${createdSites.length}`);

  return createdSites;
}

async function seedInterventions(users, sites) {
  const now = new Date();

  const configurations = [
    { statut: "a_prendre_en_charge", site: 0, client: "client1", daysAgo: 1 },
    { statut: "a_prendre_en_charge", site: 1, client: "client1", daysAgo: 2 },
    { statut: "a_prendre_en_charge", site: 3, client: "client2", daysAgo: 3 },
    { statut: "a_prendre_en_charge", site: 2, client: "client1", daysAgo: 4 },
    { statut: "a_prendre_en_charge", site: 5, client: "client2", daysAgo: 5 },
    {
      statut: "affectee",
      site: 4,
      client: "client2",
      tech: "tech2",
      daysAgo: 6,
    },
    {
      statut: "en_cours",
      site: 0,
      client: "client1",
      tech: "tech1",
      daysAgo: 7,
    },

    {
      statut: "affectee",
      site: 2,
      client: "client1",
      tech: "tech1",
      daysAgo: 4,
    },
    {
      statut: "affectee",
      site: 4,
      client: "client2",
      tech: "tech2",
      daysAgo: 5,
    },

    {
      statut: "en_cours",
      site: 0,
      client: "client1",
      tech: "tech1",
      daysAgo: 6,
    },
    {
      statut: "en_cours",
      site: 5,
      client: "client2",
      tech: "tech2",
      daysAgo: 7,
    },

    {
      statut: "terminee",
      site: 1,
      client: "client1",
      tech: "tech1",
      daysAgo: 8,
      duration: 30,
    },
    {
      statut: "terminee",
      site: 3,
      client: "client2",
      tech: "tech2",
      daysAgo: 9,
      duration: 90,
    },
    {
      statut: "terminee",
      site: 4,
      client: "client2",
      tech: "tech1",
      daysAgo: 10,
      duration: 30,
    },
  ];

  const interventions = configurations.map((config, index) => {
    const client = users[config.client];
    const technicien = config.tech ? users[config.tech] : null;
    const site = sites[config.site];

    const createdAt = new Date(
      now.getTime() - config.daysAgo * 24 * 60 * 60 * 1000,
    );

    const historique = [
      {
        statut: "a_prendre_en_charge",
        acteur: client._id,
        date: createdAt,
      },
    ];

    let dateAffectation = null;
    let dateDebut = null;
    let dateCloture = null;

    if (technicien) {
      dateAffectation = new Date(createdAt.getTime() + 10 * 60 * 1000);

      historique.push({
        statut: "affectee",
        acteur: technicien._id,
        date: dateAffectation,
      });
    }

    if (config.statut === "en_cours" || config.statut === "terminee") {
      dateDebut = new Date(dateAffectation.getTime() + 10 * 60 * 1000);

      historique.push({
        statut: "en_cours",
        acteur: technicien._id,
        date: dateDebut,
      });
    }

    if (config.statut === "terminee") {
      dateCloture = new Date(createdAt.getTime() + config.duration * 60 * 1000);

      historique.push({
        statut: "terminee",
        acteur: technicien._id,
        date: dateCloture,
      });
    }

    const updatedAt = historique[historique.length - 1].date;

    return {
      titre: `Intervention test ${index + 1}`,
      description: `Intervention de démonstration dans ${site.nom}`,
      client: client._id,
      site: site._id,
      secteur: site.secteur,
      technicien: technicien?._id || null,
      location: site.location,
      statut: config.statut,
      dateCloture,
      historique,
      createdAt,
      updatedAt,
    };
  });

  const createdInterventions = await Intervention.create(interventions);

  console.log(`Interventions créées : ${createdInterventions.length}`);
}

async function runSeed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connecté");

    await seedSecteurs();

    await cleanSeedData();

    const users = await seedUsers();

    const sites = await seedSites(users);

    await seedInterventions(users, sites);

    console.log("--------------------------------");
    console.log("SEED TERMINÉ AVEC SUCCÈS");
    console.log("2 clients");
    console.log("2 techniciens");
    console.log("6 sites");
    console.log("10 interventions");
    console.log("--------------------------------");
  } catch (error) {
    console.error("Erreur pendant le seed :", error);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

runSeed();
