import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import NotificationContext from "./NotificationContext";
import { useAuth } from "./useAuth";
import {
  getNotifications,
  markNotificationRead,
} from "../services/notification.service";

const socketUrl = (import.meta.env.VITE_API_URL || "http://localhost:3000/api")
  .replace(/\/api\/?$/, "");

const emptyValue = {
  notifications: [],
  unreadCount: 0,
  error: "",
  markAsRead: async () => {},
};

function AuthenticatedNotificationSession({ children, userId }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toasts, setToasts] = useState([]);
  const [error, setError] = useState("");
  const seenNotificationIds = useRef(new Set());

  useEffect(() => {
    let active = true;
    let hasConnected = false;
    const toastTimers = new Set();
    const socket = io(socketUrl, { withCredentials: true });

    async function refreshNotifications() {
      try {
        const response = await getNotifications();
        if (!active) return;
        const data = response.data || {};
        const savedNotifications = data.notifications || [];
        savedNotifications.forEach((item) => seenNotificationIds.current.add(item._id));
        setNotifications(savedNotifications);
        setUnreadCount(data.unreadCount || 0);
        setError("");
      } catch (loadError) {
        if (active) {
          setError(loadError.response?.data?.message || "Impossible de charger les notifications.");
        }
      }
    }

    function onConnect() {
      setError("");
      if (hasConnected) refreshNotifications();
      hasConnected = true;
    }

    function onNotification(notification) {
      if (seenNotificationIds.current.has(notification._id)) return;
      seenNotificationIds.current.add(notification._id);
      setNotifications((current) => [notification, ...current].slice(0, 30));
      if (!notification.readAt) setUnreadCount((count) => count + 1);

      const toast = {
        id: notification._id || `${Date.now()}-${Math.random()}`,
        message: notification.message,
      };
      setToasts((current) => [...current, toast].slice(-4));
      const timer = window.setTimeout(() => {
        setToasts((current) => current.filter((item) => item.id !== toast.id));
        toastTimers.delete(timer);
      }, 6000);
      toastTimers.add(timer);
    }

    function onConnectError() {
      if (active) {
        setError("Connexion temps réel indisponible. Une reconnexion sera tentée automatiquement.");
      }
    }

    socket.on("connect", onConnect);
    socket.on("notification:new", onNotification);
    socket.on("connect_error", onConnectError);
    refreshNotifications();

    return () => {
      active = false;
      socket.off("connect", onConnect);
      socket.off("notification:new", onNotification);
      socket.off("connect_error", onConnectError);
      socket.disconnect();
      toastTimers.forEach((timer) => window.clearTimeout(timer));
      toastTimers.clear();
    };
  }, [userId]);

  async function markAsRead(notificationId) {
    const existing = notifications.find((item) => item._id === notificationId);
    if (!existing || existing.readAt) return;

    try {
      const response = await markNotificationRead(notificationId);
      const updated = response.data;
      setNotifications((current) =>
        current.map((item) => item._id === notificationId ? updated : item),
      );
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (readError) {
      setError(readError.response?.data?.message || "Impossible de marquer la notification comme lue.");
    }
  }

  const value = { notifications, unreadCount, markAsRead, error };

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <div className="fixed right-4 top-4 z-[1200] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="rounded-xl border border-brand-100 bg-white px-4 py-3 text-sm font-semibold text-ink-950 shadow-xl">
            {toast.message}
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

export function NotificationProvider({ children }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user?._id) {
    return (
      <NotificationContext.Provider value={emptyValue}>
        {children}
      </NotificationContext.Provider>
    );
  }

  return (
    <AuthenticatedNotificationSession key={user._id} userId={user._id}>
      {children}
    </AuthenticatedNotificationSession>
  );
}
