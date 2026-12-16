import mongoose from "mongoose";
import "dotenv/config";
import fs from "node:fs";

import User from "../models/user.model.js";
import Site from "../models/site.model.js";
import Secteur from "../models/secteur.model.js";
import Intervention from "../models/intervention.model.js";
import Equipment from "../models/equipment.model.js";
import Notification from "../models/notification.model.js";

import { hashPass } from "../utils/password.js";
import { calculateSlaDeadlines } from "../config/slaPolicy.js";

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
    const oldSites = await Site.find({ client: { $in: oldUserIds } }).select("_id");
    const oldSiteIds = oldSites.map((site) => site._id);
    const oldInterventions = await Intervention.find({
      $or: [
        { client: { $in: oldUserIds } },
        { technicien: { $in: oldUserIds } },
      ],
    }).select("_id");
    const oldInterventionIds = oldInterventions.map((intervention) => intervention._id);

    await Intervention.deleteMany({
      $or: [
        { client: { $in: oldUserIds } },
        { technicien: { $in: oldUserIds } },
      ],
    });

    await Notification.deleteMany({
      $or: [
        { recipient: { $in: oldUserIds } },
        { intervention: { $in: oldInterventionIds } },
      ],
    });
    await Equipment.deleteMany({ site: { $in: oldSiteIds } });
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

async function seedEquipment(sites) {
  const now = new Date();
  const equipmentData = [
    {
      site: 0,
      nom: "Tableau électrique principal",
      reference: "ELEC-LOG-01",
      numeroSerie: "GA-LOG-2401",
      categorie: "electricite",
      description: "Alimente l’éclairage et les équipements du centre logistique.",
      etat: "fonctionnel",
      installedYearsAgo: 3,
      warrantyYears: 1,
    },
    {
      site: 0,
      nom: "Pompe de transfert",
      reference: "PMP-LOG-01",
      numeroSerie: "GA-LOG-2402",
      categorie: "plomberie",
      description: "Pompe utilisée pour le transfert d’eau vers la réserve du site.",
      etat: "en_maintenance",
      installedYearsAgo: 2,
      warrantyYears: 2,
    },
    {
      site: 1,
      nom: "Pompe de distribution P-01",
      reference: "PMP-SBO-01",
      numeroSerie: "GA-SBO-2401",
      categorie: "plomberie",
      description: "Pompe principale de la station de distribution.",
      etat: "en_panne",
      installedYearsAgo: 4,
      warrantyYears: 1,
    },
    {
      site: 1,
      nom: "Armoire de commande de la station",
      reference: "ELEC-SBO-01",
      numeroSerie: "GA-SBO-2402",
      categorie: "electricite",
      description: "Commande et protège les équipements de pompage.",
      etat: "fonctionnel",
      installedYearsAgo: 2,
      warrantyYears: 2,
    },
    {
      site: 2,
      nom: "Pompe du réseau d’irrigation",
      reference: "PMP-BOU-01",
      numeroSerie: "GA-BOU-2401",
      categorie: "plomberie",
      description: "Pompe de distribution d’eau vers le réseau d’irrigation.",
      etat: "en_maintenance",
      installedYearsAgo: 3,
      warrantyYears: 1,
    },
    {
      site: 2,
      nom: "Groupe électrogène de secours",
      reference: "GEN-BOU-01",
      numeroSerie: "GA-BOU-2402",
      categorie: "electricite",
      description: "Groupe de secours pour les équipements de la coopérative agricole.",
      etat: "fonctionnel",
      installedYearsAgo: 5,
      warrantyYears: 1,
    },
    {
      site: 3,
      nom: "Tableau électrique de l’atelier",
      reference: "ELEC-SKH-01",
      numeroSerie: "GA-SKH-2401",
      categorie: "electricite",
      description: "Tableau qui alimente les postes de réparation de l’atelier.",
      etat: "en_panne",
      installedYearsAgo: 3,
      warrantyYears: 1,
    },
    {
      site: 3,
      nom: "Compresseur d’air",
      reference: "CMP-SKH-01",
      numeroSerie: "GA-SKH-2402",
      categorie: "autre",
      description: "Compresseur utilisé pour les opérations de maintenance.",
      etat: "fonctionnel",
      installedYearsAgo: 2,
      warrantyYears: 3,
    },
    {
      site: 4,
      nom: "Tableau électrique de la coopérative",
      reference: "ELEC-JAI-01",
      numeroSerie: "GA-JAI-2401",
      categorie: "electricite",
      description: "Tableau principal du bâtiment de la coopérative.",
      etat: "en_maintenance",
      installedYearsAgo: 4,
      warrantyYears: 1,
    },
    {
      site: 4,
      nom: "Pompe de forage",
      reference: "PMP-JAI-01",
      numeroSerie: "GA-JAI-2402",
      categorie: "plomberie",
      description: "Pompe d’alimentation du réseau d’eau de la coopérative.",
      etat: "fonctionnel",
      installedYearsAgo: 2,
      warrantyYears: 2,
    },
    {
      site: 5,
      nom: "Pompe de transfert du centre technique",
      reference: "PMP-LAM-01",
      numeroSerie: "GA-LAM-2401",
      categorie: "plomberie",
      description: "Pompe de transfert vers la cuve de stockage du centre.",
      etat: "en_maintenance",
      installedYearsAgo: 3,
      warrantyYears: 1,
    },
    {
      site: 5,
      nom: "Groupe électrogène du centre technique",
      reference: "GEN-LAM-01",
      numeroSerie: "GA-LAM-2402",
      categorie: "electricite",
      description: "Groupe de secours pour les équipements du centre technique.",
      etat: "en_panne",
      installedYearsAgo: 5,
      warrantyYears: 1,
    },
  ];

  const equipment = equipmentData.map((item) => {
    const installationDate = new Date(now);
    installationDate.setFullYear(installationDate.getFullYear() - item.installedYearsAgo);
    const warrantyDate = new Date(installationDate);
    warrantyDate.setFullYear(warrantyDate.getFullYear() + item.warrantyYears);

    return {
      nom: item.nom,
      reference: item.reference,
      numeroSerie: item.numeroSerie,
      categorie: item.categorie,
      description: item.description,
      etat: item.etat,
      site: sites[item.site]._id,
      dateInstallation: installationDate,
      dateFinGarantie: warrantyDate,
    };
  });

  const createdEquipment = await Equipment.create(equipment);
  console.log(`Équipements créés : ${createdEquipment.length}`);
  return createdEquipment;
}

async function configureSeedTechnicians(users, sites) {
  users.tech1.disponible = false;
  users.tech1.location = undefined;
  users.tech1.locationUpdatedAt = null;
  users.tech1.activeIntervention = null;
  await users.tech1.save();

  users.tech2.disponible = true;
  users.tech2.location = sites[4].location;
  users.tech2.locationUpdatedAt = new Date();
  users.tech2.activeIntervention = null;
  await users.tech2.save();
}

async function seedInterventions(users, sites, equipment) {
  const now = new Date();

  const configurations = [
    { statut: "a_prendre_en_charge", site: 0, equipment: 0, client: "client1", priorite: "critical", daysAgo: 0.06 },
    { statut: "a_prendre_en_charge", site: 1, equipment: 2, client: "client1", priorite: "high", daysAgo: 0.05 },
    { statut: "a_prendre_en_charge", site: 3, equipment: 6, client: "client2", priorite: "normal", daysAgo: 0.1 },
    { statut: "a_prendre_en_charge", site: 2, equipment: 4, client: "client1", priorite: "low", daysAgo: 0.2 },
    { statut: "a_prendre_en_charge", site: 5, equipment: 11, client: "client2", priorite: "critical", daysAgo: 0.05 },
    {
      statut: "affectee",
      site: 4,
      equipment: 8,
      client: "client2",
      tech: "tech1",
      priorite: "high",
      daysAgo: 6,
    },
    {
      statut: "en_cours",
      site: 0,
      equipment: 1,
      client: "client1",
      tech: "tech1",
      priorite: "critical",
      daysAgo: 7,
    },

    {
      statut: "terminee",
      site: 2,
      equipment: 4,
      client: "client1",
      tech: "tech2",
      priorite: "normal",
      daysAgo: 4,
      duration: 60,
    },
    {
      statut: "terminee",
      site: 4,
      equipment: 8,
      client: "client2",
      tech: "tech2",
      priorite: "high",
      daysAgo: 5,
      duration: 60,
    },

    {
      statut: "terminee",
      site: 0,
      equipment: 1,
      client: "client1",
      tech: "tech2",
      priorite: "normal",
      daysAgo: 6,
      duration: 45,
    },
    {
      statut: "terminee",
      site: 5,
      equipment: 11,
      client: "client2",
      tech: "tech2",
      priorite: "high",
      daysAgo: 7,
      duration: 60,
    },

    {
      statut: "terminee",
      site: 1,
      equipment: 2,
      client: "client1",
      tech: "tech1",
      priorite: "normal",
      daysAgo: 8,
      duration: 30,
    },
    {
      statut: "terminee",
      site: 3,
      equipment: 6,
      client: "client2",
      tech: "tech2",
      priorite: "normal",
      daysAgo: 9,
      duration: 90,
    },
    {
      statut: "terminee",
      site: 4,
      equipment: 8,
      client: "client2",
      tech: "tech1",
      priorite: "high",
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
      note: "Le raccord a été remplacé et la conduite a été testée sans nouvelle fuite.",
    },
    {
      titre: "Entretien du tableau électrique",
      description:
        "Un contrôle préventif du tableau électrique est demandé après plusieurs coupures courtes.",
      note: "Le tableau a été contrôlé et les connexions ont été resserrées.",
    },
    {
      titre: "Remise en service de la pompe de transfert",
      description:
        "La pompe de transfert s’arrête avant d’avoir rempli complètement la cuve de stockage.",
      note: "Le filtre a été nettoyé et le débit est stable après un cycle complet.",
    },
    {
      titre: "Recherche de panne sur le groupe de secours",
      description:
        "Le groupe de secours démarre, mais ne prend pas le relais lors d’une coupure simulée.",
      note: "Le commutateur de transfert a été réglé et testé pendant une coupure simulée.",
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
    const equipement = equipment[config.equipment];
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
      priorite: config.priorite,
      ...calculateSlaDeadlines(config.priorite, createdAt),
      client: client._id,
      site: site._id,
      equipement: equipement._id,
      secteur: site.secteur,
      technicien: technicien?._id || null,
      location: site.location,
      statut: config.statut,
      dateCloture,
      dateAcceptation: dateAffectation,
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
  return createdInterventions;
}

async function seedNotifications(users, interventions) {
  const now = new Date();
  const openIntervention = interventions.find(
    (intervention) => intervention.statut === "a_prendre_en_charge",
  );
  const assignedIntervention = interventions.find(
    (intervention) => intervention.statut === "affectee",
  );
  const activeIntervention = interventions.find(
    (intervention) => intervention.statut === "en_cours",
  );
  const completedIntervention = interventions.find(
    (intervention) => intervention.statut === "terminee",
  );

  const sampleNotifications = [
    {
      recipient: users.tech2._id,
      type: "new_intervention",
      message: `Nouvelle intervention ${openIntervention.priorite} : ${openIntervention.titre}`,
      intervention: openIntervention._id,
      createdAt: new Date(now.getTime() - 5 * 60 * 1000),
      readAt: null,
    },
    {
      recipient: assignedIntervention.client,
      type: "intervention_accepted",
      message: `Votre intervention « ${assignedIntervention.titre} » a été prise en charge`,
      intervention: assignedIntervention._id,
      createdAt: assignedIntervention.dateAcceptation,
      readAt: new Date(assignedIntervention.dateAcceptation.getTime() + 2 * 60 * 1000),
    },
    {
      recipient: activeIntervention.client,
      type: "intervention_started",
      message: `Le technicien a commencé « ${activeIntervention.titre} »`,
      intervention: activeIntervention._id,
      createdAt: activeIntervention.historique.find((entry) => entry.statut === "en_cours").date,
      readAt: new Date(activeIntervention.historique.find((entry) => entry.statut === "en_cours").date.getTime() + 2 * 60 * 1000),
    },
    {
      recipient: completedIntervention.client,
      type: "intervention_completed",
      message: `L’intervention « ${completedIntervention.titre} » est terminée`,
      intervention: completedIntervention._id,
      createdAt: completedIntervention.dateCloture,
      readAt: new Date(completedIntervention.dateCloture.getTime() + 2 * 60 * 1000),
    },
    {
      recipient: activeIntervention.client,
      type: "new_note",
      message: `Une note a été ajoutée à « ${activeIntervention.titre} »`,
      intervention: activeIntervention._id,
      createdAt: activeIntervention.updatedAt,
      readAt: new Date(activeIntervention.updatedAt.getTime() + 2 * 60 * 1000),
    },
  ];

  await Notification.create(sampleNotifications);
  console.log(`Notifications d’exemple créées : ${sampleNotifications.length}`);
}

async function runSeed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connecté");

    await seedSecteurs();

    await cleanSeedData();

    const users = await seedUsers();

    const sites = await seedSites(users);
    const equipment = await seedEquipment(sites);
    await configureSeedTechnicians(users, sites);

    const interventions = await seedInterventions(users, sites, equipment);
    await seedNotifications(users, interventions);

    console.log("--------------------------------");
    console.log("SEED TERMINÉ AVEC SUCCÈS");
    console.log("2 clients");
    console.log("2 techniciens");
    console.log("6 sites");
    console.log(`${equipment.length} équipements`);
    console.log(`${interventions.length} interventions avec priorité et échéances SLA`);
    console.log("1 technicien disponible avec position enregistrée");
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
