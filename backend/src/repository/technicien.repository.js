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

export async function findEligibleTechnicians() {
  return await User.find({
    role: "technicien",
    disponible: true,
    activeIntervention: null,
    location: { $exists: true },
  }).select("_id");
}


export async function reserveTechnicienForIntervention(
  technicienId,
  interventionId,
) {
  return await User.findOneAndUpdate(
    {
      _id: technicienId,
      role: "technicien",
      disponible: true,
      activeIntervention: null,
    },
    {
      $set: { activeIntervention: interventionId },
    },
    { new: true },
  );
}

export async function releaseTechnicienReservation(
  technicienId,
  interventionId,
) {
  return await User.updateOne(
    {
      _id: technicienId,
      activeIntervention: interventionId,
    },
    {
      $set: { activeIntervention: null },
    },
  );
}
