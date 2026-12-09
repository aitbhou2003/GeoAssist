import Joi from "joi";

export const createSiteSchema = Joi.object({
  nom: Joi.string().trim().min(2).required(),

  secteur: Joi.string().hex().length(24).required(),

  adresse: Joi.string().trim().min(3).required(),

  location: Joi.object({
    type: Joi.string().valid("Point").required(),

    coordinates: Joi.array()
      .ordered(
        Joi.number().min(-180).max(180).required(),
        Joi.number().min(-90).max(90).required(),
      )
      .length(2)
      .required(),
  })
    .required()
    .unknown(false),
}).unknown(false);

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

export const updateSiteSchema = Joi.object({
  nom: Joi.string().trim().min(2),
  adresse: Joi.string().trim().min(3),
  secteur: Joi.string().hex().length(24),
  location: locationSchema,
})
  .min(1)
  .unknown(false);

export const siteIdSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});
