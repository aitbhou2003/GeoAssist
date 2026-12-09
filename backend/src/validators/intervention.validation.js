import Joi from "joi";

export const createInterventionSchema = Joi.object({
  titre: Joi.string().trim().min(3).required(),

  description: Joi.string().trim().min(5).required(),

  site: Joi.string().hex().length(24).required(),
}).unknown(false);
