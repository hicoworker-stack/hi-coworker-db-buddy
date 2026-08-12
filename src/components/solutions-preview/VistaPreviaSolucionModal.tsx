import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { SolutionPreviewInput } from "./types";
import { DemoRenderer } from "./DemoRenderer";
import { getRegisteredUserEmail } from "@/lib/userAuthHelper";
import { sendDemoEmailFn } from "@/lib/server-fns";

interface VistaPreviaSolucionModalProps {
  input: SolutionPreviewInput;
  triggerLabel?: string;
  className?: string;
  problemId?: string;
  autoOpen?: boolean;
}

export function VistaPreviaSolucionModal({
  input,
  triggerLabel = "Ver demostración",
  className = "",
  problemId,
  autoOpen = false,
}: VistaPreviaSolucionModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const triggerDemoEmail = useCallback(
    async (isDirectUserClick = false) => {
      try {
        const email = await getRegisteredUserEmail(problemId);
        setIsSendingEmail(true);

        const res = await sendDemoEmailFn({
          data: {
            userEmail: email ?? "",
            problemId: problemId,
            businessName: input.businessName,
            solutionTitle: input.solutionTitle,
            solutionDescription: input.solutionDescription,
            problemSummary: input.problemSummary,
            appBaseUrl: typeof window !== "undefined" ? window.location.origin : undefined,
            forceSend: isDirectUserClick,
          },
        });

        if (res.alreadySent) {
          toast.info(res.message || "La demostración ya fue enviada a tu correo.");
        } else if (res.success) {
          toast.success(res.message || "Demostración enviada a tu correo con éxito.");
        } else if (res.error) {
          toast.error(`Error al enviar correo: ${res.error}`);
        }
      } catch (err) {
        console.warn("[VistaPreviaSolucionModal] Excepción al enviar correo de demo:", err);
        toast.error("Error al procesar el envío de la demostración.");
      } finally {
        setIsSendingEmail(false);
      }
    },
    [problemId, input],
  );

  const handleOpenModal = useCallback(
    (isDirectUserClick = false) => {
      setIsOpen(true);
      triggerDemoEmail(isDirectUserClick);
    },
    [triggerDemoEmail],
  );

  useEffect(() => {
    if (autoOpen && !isOpen) {
      handleOpenModal(false);
    }
  }, [autoOpen, isOpen, handleOpenModal]);

  return (
    <>
      <button
        type="button"
        onClick={() => handleOpenModal(true)}
        className={`inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-xs transition-all hover:opacity-90 active:scale-[0.98] ${className}`}
      >
        {isSendingEmail ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
        {triggerLabel}
      </button>

      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (open) {
            handleOpenModal(true);
          } else {
            setIsOpen(false);
          }
        }}
      >
        {/* Immersive full-height modal: no internal padding, DemoRenderer fills it entirely */}
        <DialogContent className="max-w-5xl w-[96vw] h-[88vh] max-h-[88vh] p-0 rounded-2xl overflow-hidden flex flex-col gap-0 border-0 shadow-2xl [&>button]:hidden">
          <DemoRenderer input={input} onClose={() => setIsOpen(false)} problemId={problemId} />
        </DialogContent>
      </Dialog>
    </>
  );
}
