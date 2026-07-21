import { useState } from "react";
import {
  MessageSquare,
  Layout,
  BarChart2,
  FileText,
  Smartphone,
  Monitor,
  Sparkles,
} from "lucide-react";
import type { DemoPreviewConfig, DemoType } from "./types";
import { ChatbotDemo } from "./ChatbotDemo";
import { LandingPageDemo } from "./LandingPageDemo";
import { DashboardDemo } from "./DashboardDemo";
import { FormularioDemo } from "./FormularioDemo";

interface DemoRendererProps {
  config: DemoPreviewConfig;
  onSelectType?: (type: DemoType) => void;
}

export function DemoRenderer({ config, onSelectType }: DemoRendererProps) {
  const [deviceMode, setDeviceMode] = useState<"desktop" | "mobile">("desktop");

  const demoTypes: { id: DemoType; label: string; icon: React.ReactNode }[] = [
    { id: "chatbot", label: "Chatbot", icon: <MessageSquare className="h-3.5 w-3.5" /> },
    { id: "landing_page", label: "Landing Page", icon: <Layout className="h-3.5 w-3.5" /> },
    { id: "dashboard", label: "Dashboard", icon: <BarChart2 className="h-3.5 w-3.5" /> },
    { id: "formulario", label: "Formulario", icon: <FileText className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Top Demo Type Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-muted/30 p-2">
        <div className="flex flex-wrap items-center gap-1">
          {demoTypes.map((dt) => {
            const isActive = config.tipo_demo === dt.id;
            return (
              <button
                key={dt.id}
                type="button"
                onClick={() => onSelectType?.(dt.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? "bg-card text-foreground shadow-xs border border-border/60"
                    : "text-muted-foreground hover:bg-card/50 hover:text-foreground"
                }`}
              >
                {dt.icon}
                {dt.label}
              </button>
            );
          })}
        </div>

        {/* Device Switcher */}
        <div className="flex items-center gap-1 rounded-lg border border-border/50 bg-card p-1">
          <button
            type="button"
            onClick={() => setDeviceMode("desktop")}
            className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
              deviceMode === "desktop"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
            title="Vista Escritorio"
          >
            <Monitor className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeviceMode("mobile")}
            className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
              deviceMode === "mobile"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
            title="Vista Móvil"
          >
            <Smartphone className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Frame Container */}
      <div className="flex justify-center w-full transition-all duration-300">
        <div
          className={`w-full transition-all duration-300 ${
            deviceMode === "mobile" ? "max-w-sm" : "max-w-full"
          }`}
        >
          {config.tipo_demo === "chatbot" && <ChatbotDemo config={config} />}
          {config.tipo_demo === "landing_page" && <LandingPageDemo config={config} />}
          {config.tipo_demo === "dashboard" && <DashboardDemo config={config} />}
          {config.tipo_demo === "formulario" && <FormularioDemo config={config} />}
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-muted-foreground px-1">
        <span className="flex items-center gap-1">
          <Sparkles className="h-3 w-3 text-primary" /> Demostración interactiva ligera (&lt;1 KB
          JSON de IA)
        </span>
        <span className="font-mono text-[10px]">Hi COWORKER Engine</span>
      </div>
    </div>
  );
}
