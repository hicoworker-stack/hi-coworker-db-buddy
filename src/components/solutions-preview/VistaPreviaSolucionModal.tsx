import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Sparkles } from "lucide-react";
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
        {/* Immersive full-height modal: no internal padding, DemoRenderer fills it entirely */}
        <DialogContent className="max-w-5xl w-[96vw] h-[88vh] max-h-[88vh] p-0 rounded-2xl overflow-hidden flex flex-col gap-0 border-0 shadow-2xl [&>button]:hidden">
          <DemoRenderer input={input} onClose={() => setIsOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
