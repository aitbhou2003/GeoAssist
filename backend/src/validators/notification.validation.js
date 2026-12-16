import Joi from "joi";

export const notificationsQuerySchema = Joi.object({
  limit: Joi.number().integer().min(1).max(50).default(30),
}).unknown(false);

export const notificationIdSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
}).unknown(false);
