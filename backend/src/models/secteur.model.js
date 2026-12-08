import mongoose from "mongoose";

const secteurShcema = new  mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase : true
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
  },
  {
    timestamps: true,
  },
);

const Secteur = mongoose.model("Secteur", secteurShcema);

export default Secteur;
