import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        "new_intervention",
        "intervention_accepted",
        "intervention_started",
        "intervention_completed",
        "new_note",
        "response_sla_overdue",
        "resolution_sla_overdue",
      ],
      required: true,
    },
    message: { type: String, required: true, trim: true, maxlength: 300 },
    intervention: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Intervention",
      default: null,
    },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
);

notificationSchema.index({ recipient: 1, readAt: 1, createdAt: -1 });

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;
