import { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Sparkles, Loader2, Play } from "lucide-react";
import type { DemoPreviewConfig, DemoType, SolutionPreviewInput } from "./types";
import { getDefaultDemoConfig } from "./defaults";
import { DemoRenderer } from "./DemoRenderer";
import { generateSolutionPreviewFn } from "@/lib/server-fns";

interface VistaPreviaSolucionModalProps {
  input: SolutionPreviewInput;
  triggerLabel?: string;
  className?: string;
}

export function VistaPreviaSolucionModal({
  input,
  triggerLabel = "Probar Vista Previa Interactiva",
  className = "",
}: VistaPreviaSolucionModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState<DemoPreviewConfig | null>(null);
  const [selectedType, setSelectedType] = useState<DemoType | undefined>(input.requestedDemoType);

  const fetchDemoConfig = useCallback(
    async (typeToFetch?: DemoType) => {
      setLoading(true);
      const requestedType = typeToFetch || selectedType;

      try {
        const res = await generateSolutionPreviewFn({
          data: {
            solutionTitle: input.solutionTitle,
            solutionDescription: input.solutionDescription,
            solutionType: input.solutionType,
            businessSector: input.businessSector,
            problemSummary: input.problemSummary,
            requestedDemoType: requestedType,
          },
        });

        const resData = res as unknown as { config?: DemoPreviewConfig | null };
        if (resData?.config && resData.config.tipo_demo && resData.config.titulo) {
          setConfig(resData.config);
        } else {
          // Fallback default
          const defaultConfig = getDefaultDemoConfig(input, requestedType);
          setConfig(defaultConfig);
        }
      } catch (err) {
        console.warn("[VistaPreviaSolucionModal] Using fallback demo config:", err);
        const defaultConfig = getDefaultDemoConfig(input, requestedType);
        setConfig(defaultConfig);
      } finally {
        setLoading(false);
      }
    },
    [input, selectedType],
  );

  useEffect(() => {
    if (isOpen && !config) {
      void fetchDemoConfig();
    }
  }, [isOpen, config, fetchDemoConfig]);

  const handleSelectType = (newType: DemoType) => {
    setSelectedType(newType);
    if (config) {
      // Instant optimistic local switch while fetching AI tailored response
      const quickLocalConfig = getDefaultDemoConfig(input, newType);
      setConfig(quickLocalConfig);
    }
    fetchDemoConfig(newType);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-xs transition-all hover:opacity-90 active:scale-[0.98] ${className}`}
      >
        <Sparkles className="h-4 w-4" />
        {triggerLabel}
      </button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-3xl w-[95vw] max-h-[90vh] overflow-y-auto p-6 rounded-2xl">
          <DialogHeader className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Play className="h-3.5 w-3.5 fill-primary" />
              </span>
              <DialogTitle className="text-base font-semibold">
                Vista Previa de Solución
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground">
              Demostración interactiva simplificada para {input.solutionTitle}. Prueba la
              experiencia del usuario final.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-3">
            {loading && !config ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-3 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-xs font-medium text-muted-foreground">
                  Generando demostración interactiva con Gemini IA…
                </p>
              </div>
            ) : config ? (
              <DemoRenderer config={config} onSelectType={handleSelectType} />
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
