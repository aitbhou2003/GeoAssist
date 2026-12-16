import {
  countUnreadNotifications,
  createNotification,
  findNotificationForRecipient,
  findNotificationsForRecipient,
  markNotificationRead,
} from "../repository/notification.repository.js";
import { findEligibleTechnicians } from "../repository/technicien.repository.js";
import { emitPrivateNotification } from "../realtime/socket.js";
import AppError from "../utils/AppError.js";

async function persistAndEmit(recipient, notificationData) {
  let notification;
  try {
    notification = await createNotification({
      ...notificationData,
      recipient,
    });
  } catch (error) {
    console.error("Notification could not be persisted", {
      type: notificationData.type,
      message: error.message,
    });
    return null;
  }

  try {
    emitPrivateNotification(recipient, notification.toObject());
  } catch (error) {
    console.error("Persisted notification could not be emitted", {
      type: notificationData.type,
      message: error.message,
    });
  }
  return notification;
}

export async function notifyUser(recipient, notificationData) {
  if (!recipient) return null;
  return await persistAndEmit(recipient?._id || recipient, notificationData);
}

export async function notifyEligibleTechnicians(intervention) {
  try {
    const technicians = await findEligibleTechnicians();
    const notificationData = {
      type: "new_intervention",
      message: `Nouvelle intervention ${intervention.priorite || "normal"} : ${intervention.titre}`,
      intervention: intervention._id,
    };
    return await Promise.all(
      technicians.map((technician) =>
        persistAndEmit(technician._id, notificationData),
      ),
    );
  } catch (error) {
    console.error("Eligible technicians could not be notified", {
      message: error.message,
    });
    return [];
  }
}

export async function getNotificationsService(userId, limit = 30) {
  const [notifications, unreadCount] = await Promise.all([
    findNotificationsForRecipient(userId, limit),
    countUnreadNotifications(userId),
  ]);
  return { notifications, unreadCount };
}

export async function markNotificationReadService(notificationId, userId) {
  const updated = await markNotificationRead(notificationId, userId);
  if (updated) return updated;

  const existing = await findNotificationForRecipient(notificationId, userId);
  if (!existing) throw new AppError("Notification introuvable", 404);
  return existing;
}
