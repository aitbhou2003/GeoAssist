import mongoose from "mongoose";
import { pointSchema } from "./pointSchema.js";
import { historiqueSchema } from "./historique.model.js";
import { notesSchema } from "./notes.model.js";

const interventionSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      trim: true,
      required: true,
    },
    description: {
      type: String,
      trim: true,
      required: true,
    },
    priorite: {
      type: String,
      enum: ["low", "normal", "high", "critical"],
      default: "normal",
      index: true,
    },
    responseDeadline: { type: Date, default: null },
    resolutionDeadline: { type: Date, default: null },
    dateAcceptation: { type: Date, default: null },
    responseSlaNotifiedAt: { type: Date, default: null },
    resolutionSlaNotifiedAt: { type: Date, default: null },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Site",
      required: true,
    },
    equipement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Equipment",
      default: null,
    },

    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Secteur",
      required: true,
    },
    technicien: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    location: {
      type: pointSchema,
      required: true,
    },

    statut: {
      type: String,
      enum: ["a_prendre_en_charge", "affectee", "en_cours", "terminee"],
      default: "a_prendre_en_charge",
    },

    dateCloture: {
      type: Date,
      default: null,
    },
    historique: [historiqueSchema],

    notes: [notesSchema],
  },

  {
    timestamps: true,
  },
);

interventionSchema.index({
  location: "2dsphere",
});
interventionSchema.index({ statut: 1, responseDeadline: 1, responseSlaNotifiedAt: 1 });
interventionSchema.index({ statut: 1, resolutionDeadline: 1, resolutionSlaNotifiedAt: 1 });
interventionSchema.index({ client: 1, statut: 1 });

const Intervention = mongoose.model("Intervention", interventionSchema);

export default Intervention;
