import {
  createEquipmentService,
  deleteEquipmentService,
  getEquipmentService,
  getEquipmentsBySiteService,
  updateEquipmentService,
} from "../services/equipment.service.js";

export async function listEquipments(req, res, next) {
  try {
    const data = await getEquipmentsBySiteService(
      req.validated.query.site,
      req.user.userId,
    );
    return res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getEquipment(req, res, next) {
  try {
    const data = await getEquipmentService(req.validated.params.id, req.user.userId);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function storeEquipment(req, res, next) {
  try {
    const data = await createEquipmentService(req.validated.body, req.user.userId);
    return res.status(201).json({ success: true, message: "Équipement créé", data });
  } catch (error) {
    next(error);
  }
}

export async function editEquipment(req, res, next) {
  try {
    const data = await updateEquipmentService(
      req.validated.params.id,
      req.validated.body,
      req.user.userId,
    );
    return res.status(200).json({ success: true, message: "Équipement modifié", data });
  } catch (error) {
    next(error);
  }
}

export async function removeEquipment(req, res, next) {
  try {
    await deleteEquipmentService(req.validated.params.id, req.user.userId);
    return res.status(200).json({ success: true, message: "Équipement supprimé" });
  } catch (error) {
    next(error);
  }
}
