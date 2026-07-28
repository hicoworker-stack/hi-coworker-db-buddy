import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { expertAssistantFn } from "@/lib/server-fns";
import type { AssignedProject } from "@/lib/marketplace";
import {
  BrainCircuit,
  Cpu,
  Sparkles,
  Send,
  RefreshCw,
  Bot,
  User,
  AlertCircle,
  Briefcase,
  Code2,
  Wand2,
  Zap,
  Terminal,
  ShieldAlert,
} from "lucide-react";

interface ExpertAIAssistantProps {
  userEmail: string;
  assignedProjects: AssignedProject[];
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

const STORAGE_KEY_PREFIX = "hicoworker_expert_ai_chat_v1_";
const MAX_MVP_QUERIES = 5;

const QUICK_PROMPTS = [
  "¿Qué herramientas de IA (Lovable, Cursor, Bolt) me recomiendas para este proyecto?",
  "¿Cómo estructuro la arquitectura entre React, Supabase y n8n?",
  "¿Qué pasos debo seguir para integrar Gemini API con RAG y embeddings?",
  "¿Cuáles son las buenas prácticas para desplegar en Vercel y Cloudflare?",
];

export function ExpertAIAssistant({ userEmail, assignedProjects }: ExpertAIAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [remainingQueries, setRemainingQueries] = useState<number>(MAX_MVP_QUERIES);
  const [inputMessage, setInputMessage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    assignedProjects[0]?.id || "none",
  );

  const chatBottomRef = useRef<HTMLDivElement | null>(null);
  const storageKey = `${STORAGE_KEY_PREFIX}${userEmail.replace(/[^a-zA-Z0-9]/g, "_")}`;

  // Restore chat history & query count from localStorage & Supabase
  useEffect(() => {
    try {
      const storedData = localStorage.getItem(storageKey);
      if (storedData) {
        const parsed = JSON.parse(storedData);
        if (typeof parsed.remainingQueries === "number") {
          setRemainingQueries(parsed.remainingQueries);
        }
        if (Array.isArray(parsed.messages) && parsed.messages.length > 0) {
          setMessages(parsed.messages);
          return;
        }
      }
    } catch (e) {
      console.warn("[ExpertAIAssistant] Error loading chat history:", e);
    }

    // Default initial welcome message if no history
    const initialWelcome: ChatMessage = {
      id: "welcome-msg",
      role: "assistant",
      content: `### 🤖 ¡Hola! Soy tu Mentor Técnico de IA

Estoy especializado exclusivamente en asistirte durante el **desarrollo técnico, arquitectura e integración de herramientas** para tus proyectos de la plataforma.

**Temas en los que te puedo guiar:**
- **Frontend con IA**: Lovable, Bolt.new, v0, Magic Patterns, Figma AI, React, Next.js.
- **Backend & IDEs**: Cursor, Windsurf, Claude Code, Roo Code, Node.js, Python.
- **Bases de Datos**: Supabase, PostgreSQL, Neon, Turso, Vector DBs.
- **Automatización & IA**: n8n, Make, Gemini API, RAG, Webhooks.
- **Deploy & DevOps**: Vercel, Cloudflare, Supabase.

¿En qué aspecto técnico o arquitectura de tu proyecto deseas trabajar hoy?`,
      timestamp: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages([initialWelcome]);
  }, [storageKey]);

  // Persist chat state to localStorage
  useEffect(() => {
    if (messages.length > 0) {
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({
            remainingQueries,
            messages,
          }),
        );
      } catch (e) {
        console.error("[ExpertAIAssistant] Error saving state:", e);
      }
    }
  }, [messages, remainingQueries, storageKey]);

  // Auto scroll to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const activeProject =
    assignedProjects.find((p) => p.id === selectedProjectId) || assignedProjects[0] || null;

  const handleSendMessage = async (customText?: string) => {
    const textToSend = (customText || inputMessage).trim();
    if (!textToSend || loading || remainingQueries <= 0) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputMessage("");
    setLoading(true);

    const nextRemaining = Math.max(0, remainingQueries - 1);

    try {
      const historyFormatted = newMessages
        .filter((m) => m.id !== "welcome-msg")
        .map((m) => ({
          role: m.role === "user" ? ("user" as const) : ("model" as const),
          content: m.content,
        }));

      const res = await expertAssistantFn({
        data: {
          userMessage: textToSend,
          projectContext: activeProject
            ? {
                titulo: activeProject.titulo,
                empresa: activeProject.empresaNombre,
                empresaRubro: activeProject.empresaRubro,
                problemaPrincipal: activeProject.problemaPrincipal,
                diagnosticoIA: activeProject.diagnosticoIA,
                solucionRecomendadaTitulo: activeProject.solucionRecomendadaTitulo,
                solucionRecomendadaDesc: activeProject.solucionRecomendadaDesc,
              }
            : null,
          history: historyFormatted,
        },
      });

      if (res.error) {
        console.warn("[ExpertAIAssistant] Gemini response notice/error:", res.error);
      }

      const assistantMsg: ChatMessage = {
        id: `ast_${Date.now()}`,
        role: "assistant",
        content: res.response || "No se obtuvo respuesta del mentor.",
        timestamp: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setRemainingQueries(nextRemaining);

      // Optionally sync user metadata with Supabase
      try {
        const { data: s } = await supabase.auth.getSession();
        if (s?.session?.user?.id) {
          await supabase
            .from("builders")
            .update({
              resultado_reto: JSON.stringify({
                assistant_queries_used: MAX_MVP_QUERIES - nextRemaining,
                last_interaction: new Date().toISOString(),
              }),
            })
            .eq("id", s.session.user.id);
        }
      } catch {
        // ignore fallback errors
      }
    } catch (err) {
      console.error("[ExpertAIAssistant] Error executing query:", err);
      const errorMsg: ChatMessage = {
        id: `err_${Date.now()}`,
        role: "assistant",
        content:
          "### ⚠️ Error Temporal\nOcurrió un problema de conexión con el Asistente IA. Por favor intenta nuevamente.",
        timestamp: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-card shadow-xs flex flex-col h-[640px] overflow-hidden animate-fade-in">
      {/* HEADER BAR */}
      <div className="p-4 border-b border-border/60 bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-foreground">Asistente Experto IA</h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
                <Sparkles className="h-3 w-3" /> Mentor Técnico
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Asesoría especializada en arquitectura, frontend, backend, Supabase, n8n y
              herramientas de IA.
            </p>
          </div>
        </div>

        {/* QUERY COUNTER BADGE */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${
              remainingQueries > 2
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                : remainingQueries > 0
                  ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                  : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>
              Consultas restantes: {remainingQueries} / {MAX_MVP_QUERIES}
            </span>
          </div>
        </div>
      </div>

      {/* PROJECT CONTEXT SELECTOR PILL */}
      {assignedProjects.length > 0 && (
        <div className="px-4 py-2 bg-muted/40 border-b border-border/40 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Briefcase className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="font-semibold text-foreground">Contexto de Proyecto Activo:</span>
          </div>

          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="h-7 rounded-lg border border-border/80 bg-card px-2 text-xs font-semibold text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 cursor-pointer"
          >
            {assignedProjects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.empresaNombre} — {p.titulo}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* CHAT MESSAGES AREA */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg) => {
          const isUser = msg.role === "user";

          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"} animate-fade-in`}
            >
              {!isUser && (
                <div className="h-8 w-8 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-4 text-xs leading-relaxed shadow-2xs space-y-2 ${
                  isUser
                    ? "bg-primary text-primary-foreground font-medium rounded-tr-xs"
                    : "bg-card border border-border/80 text-foreground rounded-tl-xs"
                }`}
              >
                <div className="flex items-center justify-between gap-3 text-[10px] opacity-70 pb-1 border-b border-current/10">
                  <span className="font-bold uppercase tracking-wider">
                    {isUser ? "Tú" : "Mentor Técnico IA"}
                  </span>
                  <span>{msg.timestamp}</span>
                </div>

                <div className="prose prose-xs dark:prose-invert max-w-none space-y-2 whitespace-pre-wrap">
                  {msg.content}
                </div>
              </div>

              {isUser && (
                <div className="h-8 w-8 rounded-xl bg-foreground text-background flex items-center justify-center shrink-0 mt-1">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          );
        })}

        {/* LOADING INDICATOR */}
        {loading && (
          <div className="flex gap-3 justify-start animate-pulse">
            <div className="h-8 w-8 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
              <RefreshCw className="h-4 w-4 animate-spin text-primary" />
            </div>
            <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 text-xs text-primary font-semibold flex items-center gap-2">
              <BrainCircuit className="h-4 w-4 animate-pulse" />
              <span>Analizando arquitectura, contexto de proyecto y mejores herramientas...</span>
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* QUICK SUGGESTED PROMPTS */}
      {remainingQueries > 0 && messages.length <= 2 && (
        <div className="px-4 py-2 border-t border-border/40 bg-muted/20 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground shrink-0 flex items-center gap-1">
            <Wand2 className="h-3 w-3" /> Sugerencias:
          </span>
          {QUICK_PROMPTS.map((promptText, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(promptText)}
              className="px-2.5 py-1 rounded-lg border border-border/80 bg-card text-[11px] font-medium text-muted-foreground hover:text-foreground hover:border-primary/40 shrink-0 cursor-pointer transition-colors"
            >
              {promptText}
            </button>
          ))}
        </div>
      )}

      {/* LIMIT NOTICE OR INPUT CONTAINER */}
      <div className="p-4 border-t border-border/60 bg-card">
        {remainingQueries <= 0 ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-center text-xs text-rose-600 dark:text-rose-400 font-semibold space-y-1 flex items-center justify-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>Has alcanzado el límite de consultas disponible para esta versión MVP.</span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              disabled={loading}
              placeholder="Consulta sobre frontend, backend, Supabase, n8n, Vercel o herramientas IA..."
              className="flex-1 h-10 rounded-xl border border-border/80 bg-background px-3.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50"
            />

            <button
              type="button"
              onClick={() => handleSendMessage()}
              disabled={loading || !inputMessage.trim()}
              className="inline-flex h-10 px-4 items-center gap-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:opacity-90 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Enviar</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
