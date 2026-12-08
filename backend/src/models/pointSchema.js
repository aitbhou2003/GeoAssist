import mongoose from "mongoose";

export const pointSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      required: true,
    },

    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: function (value) {
          return (
            Array.isArray(value) &&
            Number.isFinite(value[0]) &&
            Number.isFinite(value[1]) &&
            value.length === 2 &&
            value[0] >= -180 &&
            value[0] <= 180 &&
            value[1] >= -90 &&
            value[1] <= 90
          );
        },

        message: "Coordonnees geographiques non valides",
      },
    },
  },
  {
    _id: false,
  },
);
