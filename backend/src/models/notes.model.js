import mongoose from "mongoose";

export const notesSchema = new mongoose.Schema({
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
    required :true 
  },

  date: {
    type: Date,
    default: Date.now,
  },
},{
    _id : false
});

