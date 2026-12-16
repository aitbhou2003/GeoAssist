import Notification from "../models/notification.model.js";

export async function createNotification(notificationData) {
  return await Notification.create(notificationData);
}

export async function findNotificationsForRecipient(recipient, limit = 30) {
  return await Notification.find({ recipient })
    .populate("intervention", "titre statut")
    .sort({ createdAt: -1 })
    .limit(limit);
}

export async function countUnreadNotifications(recipient) {
  return await Notification.countDocuments({ recipient, readAt: null });
}

export async function markNotificationRead(notificationId, recipient) {
  return await Notification.findOneAndUpdate(
    { _id: notificationId, recipient, readAt: null },
    { $set: { readAt: new Date() } },
    { new: true },
  );
}

export async function findNotificationForRecipient(notificationId, recipient) {
  return await Notification.findOne({ _id: notificationId, recipient });
}
