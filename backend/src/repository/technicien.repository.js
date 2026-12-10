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


export async function findTechnicienLocationById(technicienId) {
  return await User.findOne({
    _id: technicienId,
    role: "technicien",
  }).select("location disponible");
}


export async function findTechnicienById(technicienId) {
  return await User.findOne({
    _id: technicienId,
    role: "technicien",
  }).select("nom email disponible");
}

