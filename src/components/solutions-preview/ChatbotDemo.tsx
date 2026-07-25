import { useState } from "react";
import { Send, Bot, User, RefreshCw, Sparkles } from "lucide-react";
import type { DemoPreviewConfig } from "./types";

interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  time: string;
}

export function ChatbotDemo({ config }: { config: DemoPreviewConfig }) {
  const initialMessages: Message[] = [
    {
      id: "m-1",
      sender: "bot" as const,
      text: config.bloques[0]?.contenido || `¡Hola! Bienvenido a la demo de ${config.titulo}.`,
      time: "Ahora",
    },
    ...config.bloques.slice(1).map((b, i) => ({
      id: `m-init-${i}`,
      sender: "bot" as const,
      text: b.contenido || b.titulo || "",
      time: "Ahora",
    })),
  ].filter((m) => Boolean(m.text));

  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: "user",
      text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue("");
    setIsTyping(true);

    setTimeout(() => {
      let botResponse = "Entendido. Procesando tu solicitud con nuestros flujos automáticos…";
      const lower = text.toLowerCase();

      if (lower.includes("precio") || lower.includes("plan") || lower.includes("cotiz")) {
        botResponse =
          "Nuestros planes se adaptan al tamaño de tu empresa. Con este flujo automatizado, reducimos costos operativos un 30% desde el primer mes.";
      } else if (lower.includes("cita") || lower.includes("asesor") || lower.includes("agendar")) {
        botResponse =
          "¡Excelente! Puedo agendar tu sesión de onboarding en el horario que prefieras. ¿Mañana a las 10:00 AM te queda bien?";
      } else if (
        lower.includes("funcion") ||
        lower.includes("integracion") ||
        lower.includes("demo")
      ) {
        botResponse =
          "Esta demo se integra directamente con tus bases de datos de Supabase/CRM para responder en tiempo real a tus clientes.";
      }

      const botMsg: Message = {
        id: `b-${Date.now()}`,
        sender: "bot",
        text: botResponse,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 700);
  };

  const handleReset = () => {
    setMessages(initialMessages);
    setInputValue("");
    setIsTyping(false);
  };

  return (
    <div className="flex h-[480px] w-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 bg-muted/30 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary font-medium">
            <Bot className="h-5 w-5" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-card" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-foreground">{config.titulo}</h4>
            <span className="flex items-center gap-1 text-[10px] text-emerald-500 font-medium">
              <Sparkles className="h-2.5 w-2.5" /> En línea · Demo interactiva
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title="Reiniciar chat"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-background/50">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2.5 ${
              m.sender === "user" ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-medium ${
                m.sender === "user" ? "bg-foreground text-background" : "bg-primary/15 text-primary"
              }`}
            >
              {m.sender === "user" ? (
                <User className="h-3.5 w-3.5" />
              ) : (
                <Bot className="h-3.5 w-3.5" />
              )}
            </div>

            <div
              className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                m.sender === "user"
                  ? "bg-primary text-primary-foreground rounded-tr-none"
                  : "bg-card border border-border/60 text-card-foreground rounded-tl-none shadow-xs"
              }`}
            >
              <p>{m.text}</p>
              <span className="mt-1 block text-[9px] opacity-60 text-right">{m.time}</span>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Bot className="h-3 w-3" />
            </div>
            <div className="flex items-center gap-1 rounded-full bg-card border border-border/40 px-3 py-1.5 shadow-xs">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      {config.textos_ejemplo.length > 0 && (
        <div className="border-t border-border/40 bg-muted/20 px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[10px] text-muted-foreground whitespace-nowrap">
            Prueba preguntar:
          </span>
          {config.textos_ejemplo.map((prompt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSend(prompt)}
              className="whitespace-nowrap rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-primary/15"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="border-t border-border/60 bg-card p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Escribe un mensaje de prueba..."
            className="flex-1 rounded-xl border border-border/60 bg-background px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground disabled:opacity-40 transition-opacity hover:opacity-90"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
