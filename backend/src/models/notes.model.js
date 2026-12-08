import mongoose from "mongoose";

const notesSchema = new mongoose.Schema({
  text: {
    type: String,
    trim: true,
    minLength: 1,
    maxLength: 1000,
    required  : true 
  },
  auteur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },

  date: {
    type: Date,
    default: Date.now,
  },
});

const Notes = mongoose.model("Notes", notesSchema);

export default Notes;
