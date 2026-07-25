/**
 * Notification Architecture for Experts / Builders in Hi COWORKER
 * Handles mock notifications for approval, rejection, and review requests.
 */

export type NotificationType = "aprobacion" | "rechazo" | "solicitud_revision";

export interface ExpertNotification {
  id: string;
  builderId?: string;
  userEmail: string;
  tipo: NotificationType;
  titulo: string;
  mensaje: string;
  fecha: string;
  leida: boolean;
  metadata?: {
    score?: number;
    clasificacion?: string;
    actionUrl?: string;
  };
}

const STORAGE_NOTIFICATIONS_KEY = "hicoworker_expert_notifications_v1";

/**
 * Retrieves all stored notifications for a given user email or all users if email is empty.
 */
export function getNotificationsForUser(userEmail?: string): ExpertNotification[] {
  try {
    const raw = localStorage.getItem(STORAGE_NOTIFICATIONS_KEY);
    if (!raw) return [];
    const list: ExpertNotification[] = JSON.parse(raw);
    if (!userEmail) return list;
    return list.filter(
      (n) => n.userEmail.toLowerCase() === userEmail.toLowerCase() || n.userEmail === "all",
    );
  } catch (err) {
    console.error("[Notifications] Error loading notifications:", err);
    return [];
  }
}

/**
 * Creates and dispatches a new notification for a candidate.
 */
export function createExpertNotification(
  params: Omit<ExpertNotification, "id" | "fecha" | "leida">,
): ExpertNotification {
  const newNotif: ExpertNotification = {
    ...params,
    id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    fecha: new Date().toISOString(),
    leida: false,
  };

  try {
    const currentList = getNotificationsForUser();
    const updated = [newNotif, ...currentList];
    localStorage.setItem(STORAGE_NOTIFICATIONS_KEY, JSON.stringify(updated));
    console.log(
      `[Notification Engine] Created notification '${params.tipo}' for ${params.userEmail}:`,
      params.titulo,
    );
  } catch (err) {
    console.error("[Notifications] Error saving notification:", err);
  }

  return newNotif;
}

/**
 * Marks a notification as read.
 */
export function markNotificationAsRead(id: string): void {
  try {
    const list = getNotificationsForUser();
    const updated = list.map((n) => (n.id === id ? { ...n, leida: true } : n));
    localStorage.setItem(STORAGE_NOTIFICATIONS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("[Notifications] Error marking notification as read:", err);
  }
}

/**
 * Dispatches automated onboarding result notification based on classification.
 */
export function dispatchOnboardingNotification(
  userEmail: string,
  status:
    | "aprobado_preliminarmente"
    | "pendiente_revision"
    | "rechazado_automaticamente"
    | "aprobado"
    | "rechazado",
  score: number,
  candidateName: string,
): ExpertNotification {
  if (status === "aprobado_preliminarmente" || status === "aprobado") {
    return createExpertNotification({
      userEmail,
      tipo: "aprobacion",
      titulo: "🎉 ¡Aprobación de Perfil de Experto!",
      mensaje: `Hola ${candidateName}, felicitaciones. Tu evaluación inicial (${score}/100 pts) ha sido aceptada preliminarmente. Ya puedes acceder a la comunidad de expertos y explorar proyectos.`,
      metadata: { score, clasificacion: status, actionUrl: "/builder/dashboard" },
    });
  }

  if (status === "rechazado_automaticamente" || status === "rechazado") {
    return createExpertNotification({
      userEmail,
      tipo: "rechazo",
      titulo: "Resultado de Postulación — Hi COWORKER",
      mensaje: `Hola ${candidateName}, agradecemos tu postulación. En esta oportunidad el puntaje (${score}/100) no alcanzó el umbral mínimo. Te animamos a fortalecer tus habilidades y volver a postular.`,
      metadata: { score, clasificacion: status },
    });
  }

  return createExpertNotification({
    userEmail,
    tipo: "solicitud_revision",
    titulo: "Postulación Recibida — En Revisión Administrativa",
    mensaje: `Hola ${candidateName}, tu perfil (${score}/100 pts) ha sido derivado a revisión manual por un administrador. Te notificaremos pronto el resultado definitivo.`,
    metadata: { score, clasificacion: status, actionUrl: "/builder/dashboard" },
  });
}
