import Joi from "joi";

export const createInterventionSchema = Joi.object({
  titre: Joi.string().trim().min(3).required(),

  description: Joi.string().trim().min(5).required(),

  site: Joi.string().hex().length(24).required(),
}).unknown(false);


export const getInterventionsSchema = Joi.object({
  statut: Joi.string().valid(
    "a_prendre_en_charge",
    "affectee",
    "en_cours",
    "terminee"
  ),

  secteur: Joi.string()
    .hex()
    .length(24),
}).unknown(false);



export const getNearbyInterventionsSchema = Joi.object({
  rayon: Joi.number()
    .min(0.1)
    .max(50)
    .required(),
}).unknown(false);


export const interventionIdSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
}).unknown(false);


export const addNoteSchema = Joi.object({
  text: Joi.string()
    .trim()
    .min(1)
    .max(1000)
    .required(),
}).unknown(false);


export const acceptInterventionSchema = Joi.object({
  rayon: Joi.number().min(0.1).max(50).required(),
}).unknown(false);