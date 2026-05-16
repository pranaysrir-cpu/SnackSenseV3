import { useState, useCallback, useRef } from "react";

interface Toast {
  id: string;
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
}

let toastListeners: Array<(toasts: Toast[]) => void> = [];
let toastStore: Toast[] = [];

function notifyListeners() {
  toastListeners.forEach((l) => l([...toastStore]));
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>(toastStore);
  const listenerRef = useRef<((t: Toast[]) => void) | null>(null);

  if (!listenerRef.current) {
    listenerRef.current = (t: Toast[]) => setToasts(t);
    toastListeners.push(listenerRef.current);
  }

  const toast = useCallback(
    (opts: { title?: string; description?: string; variant?: "default" | "destructive" }) => {
      const id = Math.random().toString(36).slice(2);
      toastStore = [...toastStore, { ...opts, id }];
      notifyListeners();
    },
    []
  );

  const dismiss = useCallback((id: string) => {
    toastStore = toastStore.filter((t) => t.id !== id);
    notifyListeners();
  }, []);

  return { toasts, toast, dismiss };
}
