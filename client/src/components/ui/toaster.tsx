import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[90%] max-w-sm">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={() => dismiss(toast.id)} />
      ))}
    </div>
  );
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: { id: string; title?: string; description?: string; variant?: string };
  onDismiss: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 3000);
    return () => clearTimeout(t);
  }, [onDismiss]);

  const isDestructive = toast.variant === "destructive";

  return (
    <div
      className={`rounded-2xl px-4 py-3 shadow-lg animate-fade-up ${
        isDestructive
          ? "bg-red-50 border border-red-200 text-red-800"
          : "bg-white border border-gray-200 text-gray-900"
      }`}
      onClick={onDismiss}
    >
      {toast.title && <p className="text-sm font-semibold">{toast.title}</p>}
      {toast.description && (
        <p className={`text-xs mt-0.5 ${isDestructive ? "text-red-600" : "text-gray-500"}`}>
          {toast.description}
        </p>
      )}
    </div>
  );
}
