import {
  getNotificationsService,
  markNotificationReadService,
} from "../services/notification.service.js";

export async function listNotifications(req, res, next) {
  try {
    const result = await getNotificationsService(
      req.user.userId,
      req.validated.query.limit,
    );
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function markNotificationRead(req, res, next) {
  try {
    const notification = await markNotificationReadService(
      req.validated.params.id,
      req.user.userId,
    );
    return res.status(200).json({ success: true, data: notification });
  } catch (error) {
    next(error);
  }
}
