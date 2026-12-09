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