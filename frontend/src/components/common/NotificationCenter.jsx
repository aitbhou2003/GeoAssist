import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { useNotifications } from "../../context/useNotifications";

function notificationDate(date) {
  return date ? new Date(date).toLocaleString() : "À l'instant";
}

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { notifications, unreadCount, markAsRead, error } = useNotifications();
  const navigate = useNavigate();

  async function openNotification(notification) {
    await markAsRead(notification._id);
    setOpen(false);
    const interventionId = notification.intervention?._id || notification.intervention;
    if (user?.role === "technicien" && notification.type === "new_intervention") {
      navigate("/technicien");
    } else if (interventionId) {
      const prefix = user?.role === "technicien" ? "/technicien" : "/client";
      navigate(`${prefix}/interventions/${interventionId}`);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        className="ui-button ui-button-quiet relative min-h-11 px-3"
        aria-label={`Notifications, ${unreadCount} non lue${unreadCount === 1 ? "" : "s"}`}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true">♧</span>
        <span className="hidden sm:inline">Notifications</span>
        {unreadCount > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">{unreadCount > 99 ? "99+" : unreadCount}</span>}
      </button>

      {open && (
        <section className="absolute right-0 z-[1100] mt-2 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h2 className="m-0 text-sm font-bold text-ink-950">Notifications</h2>
            <span className="text-xs font-semibold text-slate-500">{unreadCount} non lue{unreadCount === 1 ? "" : "s"}</span>
          </header>
          {error && <p className="m-0 border-b border-amber-100 bg-amber-50 px-4 py-2 text-xs text-amber-900" role="status">{error}</p>}
          {notifications.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500">Aucune notification pour le moment.</p>
          ) : (
            <ul className="max-h-[min(65vh,30rem)] overflow-y-auto p-2">
              {notifications.map((notification) => (
                <li key={notification._id}>
                  <button
                    type="button"
                    className={`w-full rounded-xl px-3 py-3 text-left transition hover:bg-slate-50 ${notification.readAt ? "" : "bg-brand-50/70"}`}
                    onClick={() => openNotification(notification)}
                  >
                    <span className="flex items-start gap-3">
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${notification.readAt ? "bg-slate-300" : "bg-brand-600"}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-ink-950">{notification.message}</span>
                        <span className="mt-1 block text-xs text-slate-500">{notificationDate(notification.createdAt)}</span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
