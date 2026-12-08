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

const Intervention = mongoose.model("Intervention", interventionSchema);

export default Intervention;
