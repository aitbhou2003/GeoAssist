import mongoose from "mongoose";
import { pointSchema } from "./pointSchema.js";

const userSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
      minLength: 6,
      select: false,
    },

    role: {
      type: String,
      required: true,
      enum: ["client", "technicien"],
    },
    location: {
      type: pointSchema,
      default: undefined,
    },
    disponible: {
      type: Boolean,
      default: false,
    },
    locationUpdatedAt: {
      type: Date,
      default: null,
    },
    activeIntervention: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Intervention",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.index({
  location: "2dsphere",
});

const User = mongoose.model("User", userSchema);

export default User;
