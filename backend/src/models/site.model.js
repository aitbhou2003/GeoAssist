import mongoose from "mongoose";
import { pointSchema } from "./pointSchema.js";

const siteSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Secteur",
      required: true,
    },
    adresse: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: pointSchema,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

siteSchema.index({
  location: "2dsphere",
});

const Site = mongoose.model("Site", siteSchema);

export default Site;
