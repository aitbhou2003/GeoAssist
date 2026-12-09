import User from "../models/user.model.js";

export async function updateTechnicienLocation(technicienId, data) {
  const updateData = { ...data };

  if (data.location) {
    updateData.locationUpdatedAt = new Date();
  }

  return await User.findOneAndUpdate(
    {
      _id: technicienId,
      role: "technicien",
    },
    {
      $set: updateData,
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("-password");
}