import { useState, useEffect, useCallback } from "react";
import {
  Bell,
  CheckCircle2,
  XCircle,
  Clock,
  Check,
  X,
  Sparkles,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import {
  getNotificationsForUser,
  markNotificationAsRead,
  type ExpertNotification,
} from "@/lib/notifications";

interface NotificationsPopoverProps {
  userEmail: string;
}

export function NotificationsPopover({ userEmail }: NotificationsPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<ExpertNotification[]>([]);

  const loadNotifications = useCallback(() => {
    if (!userEmail) return;
    const list = getNotificationsForUser(userEmail);
    setNotifications(list);
  }, [userEmail]);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 5000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  const unreadCount = notifications.filter((n) => !n.leida).length;

  const handleMarkAsRead = (id: string) => {
    markNotificationAsRead(id);
    loadNotifications();
  };

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative inline-flex items-center justify-center p-2 rounded-full border border-border/80 bg-card hover:bg-muted text-foreground transition-all cursor-pointer"
        title="Notificaciones de Experto"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-extrabold text-white animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

          <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-border bg-card p-4 shadow-xl z-50 animate-in fade-in zoom-in-95 duration-150 space-y-3">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" />
                <h3 className="font-bold text-sm tracking-tight">Notificaciones de Experto</h3>
              </div>
              <span className="text-[10px] font-semibold text-muted-foreground px-2 py-0.5 rounded-full bg-muted">
                {unreadCount} sin leer
              </span>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
              {notifications.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <Bell className="h-6 w-6 text-muted-foreground mx-auto opacity-50" />
                  <p className="text-xs text-muted-foreground">
                    No tienes notificaciones registradas
                  </p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-3 rounded-xl border text-xs space-y-1.5 transition-all ${
                      notif.leida
                        ? "border-border/40 bg-card text-muted-foreground"
                        : "border-primary/30 bg-primary/5 text-foreground font-medium"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-bold text-foreground">
                        {notif.tipo === "aprobacion" && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        )}
                        {notif.tipo === "rechazo" && (
                          <XCircle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                        )}
                        {notif.tipo === "solicitud_revision" && (
                          <Clock className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                        )}
                        <span>{notif.titulo}</span>
                      </div>
                      {!notif.leida && (
                        <button
                          onClick={() => handleMarkAsRead(notif.id)}
                          className="text-[10px] text-primary hover:underline font-semibold cursor-pointer shrink-0"
                          title="Marcar como leída"
                        >
                          Marcar leída
                        </button>
                      )}
                    </div>

                    <p className="text-[11px] leading-relaxed">{notif.mensaje}</p>

                    <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t border-border/40">
                      <span>
                        {new Date(notif.fecha).toLocaleDateString("es-ES", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {notif.metadata?.score !== undefined && (
                        <span className="font-bold text-primary">
                          Score: {notif.metadata.score}/100
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-1 border-t border-border/60 text-center">
              <span className="text-[10px] text-muted-foreground">
                Arquitectura de notificaciones en tiempo real — Hi COWORKER
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
