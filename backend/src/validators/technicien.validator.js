import Joi from "joi";

const locationSchema = Joi.object({
  type: Joi.string().valid("Point").required(),
  coordinates: Joi.array()
    .ordered(
      Joi.number().min(-180).max(180).required(),
      Joi.number().min(-90).max(90).required(),
    )
    .length(2)
    .required(),
}).unknown(false);

export const updateTechnicienLocationSchema = Joi.object({
  location: locationSchema,
  disponible: Joi.boolean(),
})
  .min(1)
  .unknown(false);


export const updateTechnicienDisponibiliteSchema = Joi.object({
  disponible: Joi.boolean().required(),
}).unknown(false);