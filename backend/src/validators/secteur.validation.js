import Joi from "joi";

export const getSecteursSchema = Joi.object({
  actif: Joi.boolean().optional(),
});

console.log("comiit in this project on french");
