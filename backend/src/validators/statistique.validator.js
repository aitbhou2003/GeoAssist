
import Joi from "joi";

export const getSectorStatisticsSchema = Joi.object({
  dateDebut: Joi.date().iso(),
  dateFin: Joi.date().iso(),
})
  .custom((value, helpers) => {
    if (
      value.dateDebut &&
      value.dateFin &&
      new Date(value.dateDebut) > new Date(value.dateFin)
    ) {
      return helpers.error("any.invalid");
    }

    return value;
  })
  .messages({
    "any.invalid": "La date de début doit être antérieure à la date de fin",
  })
  .unknown(false);
