import Joi from "joi";

const categories = ["electricite", "plomberie", "climatisation", "informatique", "autre"];
const states = ["fonctionnel", "en_panne", "en_maintenance"];
const objectId = Joi.string().hex().length(24);

const optionalEquipmentFields = {
  reference: Joi.string().trim().max(100).allow(""),
  numeroSerie: Joi.string().trim().max(100).allow(""),
  description: Joi.string().trim().max(2000).allow(""),
  dateInstallation: Joi.date().iso().allow(null),
  dateFinGarantie: Joi.date().iso().allow(null),
};

export const createEquipmentSchema = Joi.object({
  nom: Joi.string().trim().min(2).max(120).required(),
  ...optionalEquipmentFields,
  categorie: Joi.string().valid(...categories).required(),
  site: objectId.required(),
  etat: Joi.string().valid(...states).default("fonctionnel"),
}).unknown(false);

export const updateEquipmentSchema = Joi.object({
  nom: Joi.string().trim().min(2).max(120),
  ...optionalEquipmentFields,
  categorie: Joi.string().valid(...categories),
  site: objectId,
  etat: Joi.string().valid(...states),
})
  .min(1)
  .unknown(false);

export const equipmentIdSchema = Joi.object({
  id: objectId.required(),
}).unknown(false);

export const equipmentSiteQuerySchema = Joi.object({
  site: objectId.required(),
}).unknown(false);
