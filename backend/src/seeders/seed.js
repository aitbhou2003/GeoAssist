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
      nom: "Abdellah Ait Bhou",
      email: "client1@geoassist.test",
      password: clientPassword,
      role: "client",
    },
    {
      nom: "Amina El Fassi",
      email: "client2@geoassist.test",
      password: clientPassword,
      role: "client",
    },
    {
      nom: "Youssef Amrani",
      email: "technicien1@geoassist.test",
      password: technicienPassword,
      role: "technicien",
      disponible: false,
    },
    {
      nom: "Salma Benjelloun",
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
      nom: "Centre logistique de Benguerir",
      adresse: "Centre-ville, Benguerir",
      client: users.client1,
    },
    {
      code: "074270117",
      nom: "Station de pompage de Sidi Bou Othmane",
      adresse: "Centre, Sidi Bou Othmane",
      client: users.client1,
    },
    {
      code: "074270705",
      nom: "Dépôt agricole de Bouchane",
      adresse: "Centre, Bouchane",
      client: users.client1,
    },
    {
      code: "074270723",
      nom: "Atelier de maintenance de Skhour Rehamna",
      adresse: "Centre, Skhour Rehamna",
      client: users.client2,
    },
    {
      code: "074270905",
      nom: "Coopérative agricole de Jaidate",
      adresse: "Centre, Jaidate",
      client: users.client2,
    },
    {
      code: "074270907",
      nom: "Centre technique de Lamharra",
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

  const interventionDetails = [
    {
      titre: "Panne d’éclairage à l’entrée du centre logistique",
      description:
        "Les projecteurs de l’entrée principale ne s’allument plus depuis hier soir.",
      note: "La panne concerne les projecteurs de l’entrée. L’accès au tableau électrique est libre.",
    },
    {
      titre: "Contrôle de la pompe de distribution",
      description:
        "La pompe démarre avec un débit faible et s’arrête après quelques minutes.",
      note: "Le problème est apparu après une baisse de pression dans le réseau.",
    },
    {
      titre: "Défaut électrique dans l’atelier de maintenance",
      description:
        "Un circuit de prises se coupe régulièrement dans la zone de réparation.",
      note: "Le défaut se produit lorsque plusieurs outils sont utilisés en même temps.",
    },
    {
      titre: "Inspection du réseau d’irrigation",
      description:
        "Une baisse de pression a été signalée sur la conduite qui dessert les parcelles.",
      note: "La baisse de pression est surtout visible le matin.",
    },
    {
      titre: "Vérification du groupe électrogène",
      description:
        "Le groupe de secours émet un bruit inhabituel lors de son démarrage.",
      note: "Le groupe fonctionne encore, mais doit être inspecté avant le prochain essai.",
    },
    {
      titre: "Remplacement du disjoncteur principal",
      description:
        "Le disjoncteur principal déclenche de manière répétée dans le bâtiment de la coopérative.",
      note: "Intervention prise en charge. Le technicien se rend sur le site avec un disjoncteur de remplacement.",
    },
    {
      titre: "Diagnostic de la pompe de relevage",
      description:
        "La pompe de relevage ne s’active plus automatiquement lorsque le niveau augmente.",
      note: "Le flotteur fonctionne. Le contrôle du contacteur et de l’alimentation est en cours.",
    },
    {
      titre: "Réparation d’une fuite sur la conduite d’eau",
      description:
        "Une fuite a été repérée près du raccord principal à l’entrée du dépôt agricole.",
      note: "La demande est prise en charge. Le matériel nécessaire à la réparation est en préparation.",
    },
    {
      titre: "Entretien du tableau électrique",
      description:
        "Un contrôle préventif du tableau électrique est demandé après plusieurs coupures courtes.",
      note: "Rendez-vous confirmé avec le responsable du site pour vérifier le tableau.",
    },
    {
      titre: "Remise en service de la pompe de transfert",
      description:
        "La pompe de transfert s’arrête avant d’avoir rempli complètement la cuve de stockage.",
      note: "Le filtre est nettoyé. Un essai de débit est en cours avant la remise en service.",
    },
    {
      titre: "Recherche de panne sur le groupe de secours",
      description:
        "Le groupe de secours démarre, mais ne prend pas le relais lors d’une coupure simulée.",
      note: "Le démarrage est normal. Le contrôle du commutateur de transfert est en cours.",
    },
    {
      titre: "Réglage de la pompe de distribution",
      description:
        "La pompe de distribution a été réglée après le signalement d’un débit irrégulier.",
      note: "Réglage terminé. Le débit a été vérifié pendant un cycle complet de fonctionnement.",
    },
    {
      titre: "Réparation du circuit d’éclairage de l’atelier",
      description:
        "Le circuit d’éclairage de la zone de réparation a été remis en état.",
      note: "Les luminaires ont été testés après réparation. L’éclairage fonctionne normalement.",
    },
    {
      titre: "Contrôle de sécurité du tableau électrique",
      description:
        "Les connexions et protections du tableau électrique ont été contrôlées.",
      note: "Contrôle terminé. Les protections ont été testées et le tableau est opérationnel.",
    },
  ];

  const interventions = configurations.map((config, index) => {
    const client = users[config.client];
    const technicien = config.tech ? users[config.tech] : null;
    const site = sites[config.site];
    const detail = interventionDetails[index];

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
      titre: detail.titre,
      description: detail.description,
      client: client._id,
      site: site._id,
      secteur: site.secteur,
      technicien: technicien?._id || null,
      location: site.location,
      statut: config.statut,
      dateCloture,
      historique,
      notes: [
        {
          text: detail.note,
          auteur: technicien?._id || client._id,
          date: updatedAt,
        },
      ],
      createdAt,
      updatedAt,
    };
  });

  const createdInterventions = await Intervention.create(interventions);

  console.log(`Interventions créées : ${createdInterventions.length}`);
  return createdInterventions.length;
}

async function runSeed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connecté");

    await seedSecteurs();

    await cleanSeedData();

    const users = await seedUsers();

    const sites = await seedSites(users);

    const interventionCount = await seedInterventions(users, sites);

    console.log("--------------------------------");
    console.log("SEED TERMINÉ AVEC SUCCÈS");
    console.log("2 clients");
    console.log("2 techniciens");
    console.log("6 sites");
    console.log(`${interventionCount} interventions`);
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
