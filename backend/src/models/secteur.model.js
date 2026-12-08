import mongoose from "mongoose";

const secteurShcema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    libelle: {
      type: String,
      trim: true,
      required: true,
    },

    actif: {
      type: Boolean,
      default: true,
    },
    geometry: {
      type: {
        type: String,
        enum: ["MultiPolygon"],
        required: true,
      },
      coordinates: {
        type: Array,
        required: true,
      },
    },
  },
  {
    timestamps: true,
  },
);

secteurShcema.index({ geometry: "2dsphere" });

const Secteur = mongoose.model("Secteur", secteurShcema);

export default Secteur;
