import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Sparkles, Play } from "lucide-react";
import type { SolutionPreviewInput } from "./types";
import { DemoRenderer } from "./DemoRenderer";

interface VistaPreviaSolucionModalProps {
  input: SolutionPreviewInput;
  triggerLabel?: string;
  className?: string;
}

export function VistaPreviaSolucionModal({
  input,
  triggerLabel = "Ver demostración",
  className = "",
}: VistaPreviaSolucionModalProps) {
  const [isOpen, setIsOpen] = useState(false);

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
              Demostración generada a partir del diagnóstico IA para{" "}
              {input.solutionTitle}.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-3">
            <DemoRenderer input={input} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
