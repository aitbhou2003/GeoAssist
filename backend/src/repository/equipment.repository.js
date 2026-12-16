import Equipment from "../models/equipment.model.js";

export async function createEquipment(equipmentData) {
  const equipment = await Equipment.create(equipmentData);
  return await equipment.populate("site", "nom adresse");
}

export async function findEquipmentsBySite(siteId) {
  return await Equipment.find({ site: siteId })
    .populate("site", "nom adresse")
    .sort({ createdAt: -1 });
}

export async function findEquipmentById(equipmentId) {
  return await Equipment.findById(equipmentId).populate("site", "nom adresse");
}

export async function findEquipmentByIdForSite(equipmentId, siteId) {
  return await Equipment.findOne({ _id: equipmentId, site: siteId }).select("_id");
}

export async function updateEquipment(equipmentId, changes) {
  return await Equipment.findByIdAndUpdate(
    equipmentId,
    { $set: changes },
    { new: true, runValidators: true },
  ).populate("site", "nom adresse");
}

export async function deleteEquipment(equipmentId) {
  return await Equipment.findByIdAndDelete(equipmentId);
}
