import mongoose from "mongoose";

const historiqueSchema = new mongoose.Schema({
  _id: false,
  statut: {
    type: String,
    enum: ["a_prendre_en_charge", "affectee", "en_cours", "terminee"],
    default: "a_prendre_en_charge",
  },

  acteur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  date: {
    type: Date,
    default: Date.now,
  },
});

const Historique = mongoose.model("Historique", historiqueSchema);

export default Historique;
