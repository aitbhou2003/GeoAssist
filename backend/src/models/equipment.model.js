import mongoose from "mongoose";

const equipmentSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    reference: { type: String, trim: true, default: "" },
    numeroSerie: { type: String, trim: true, default: "" },
    categorie: {
      type: String,
      enum: ["electricite", "plomberie", "climatisation", "informatique", "autre"],
      required: true,
    },
    description: { type: String, trim: true, default: "" },
    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Site",
      required: true,
    },
    dateInstallation: { type: Date, default: null },
    dateFinGarantie: { type: Date, default: null },
    etat: {
      type: String,
      enum: ["fonctionnel", "en_panne", "en_maintenance"],
      default: "fonctionnel",
      required: true,
    },
  },
  { timestamps: true },
);

equipmentSchema.index({ site: 1, createdAt: -1 });

const Equipment = mongoose.model("Equipment", equipmentSchema);

export default Equipment;
