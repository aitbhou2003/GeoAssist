import Joi from "joi";

export const getSecteursSchema = Joi.object({
  actif: Joi.boolean().optional(),
});

