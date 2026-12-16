import { Router } from "express";
import { authorizeRoles, verifyToken } from "../middlewares/verify.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  notificationIdSchema,
  notificationsQuerySchema,
} from "../validators/notification.validation.js";
import {
  listNotifications,
  markNotificationRead,
} from "../controllers/notification.controller.js";

const router = Router();
const authenticated = [verifyToken, authorizeRoles("client", "technicien")];

router.get("/", ...authenticated, validate({ query: notificationsQuerySchema }), listNotifications);
router.patch(
  "/:id/read",
  ...authenticated,
  validate({ params: notificationIdSchema }),
  markNotificationRead,
);

export default router;
