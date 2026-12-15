"use client";

import { useEffect, useState } from "react";

type ToastTone = "success" | "warning";

type Toast = {
  id: number;
  tone: ToastTone;
  message: string;
};

const EVENT = "cipot-admin-toast";

export function showAdminToast(message: string, tone: ToastTone = "success") {
  const text = message.trim();
  if (text.length === 0 || typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new CustomEvent(EVENT, { detail: { message: text, tone } }));
}

export function AdminToastHost() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    let nextId = 1;
    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: string; tone?: ToastTone }>).detail;
      const message = detail?.message?.trim() ?? "";
      if (message.length === 0) {
        return;
      }
      const id = nextId;
      nextId += 1;
      const tone = detail?.tone === "warning" ? "warning" : "success";
      setToasts((current) => [...current.slice(-4), { id, tone, message }]);
      window.setTimeout(() => {
        setToasts((current) => current.filter((item) => item.id !== id));
      }, 5600);
    };
    window.addEventListener(EVENT, onToast);
    return () => window.removeEventListener(EVENT, onToast);
  }, []);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-end gap-2 px-4 md:top-6 md:px-8">
      {toasts.map((toast) => (
        <p
          key={toast.id}
          role="status"
          className={`pointer-events-auto max-w-md rounded-xl border px-4 py-3 text-[0.9375rem] leading-[1.45] shadow-[0_12px_32px_rgb(5_12_32_/_45%)] ${
            toast.tone === "success"
              ? "border-success bg-success-surface text-success"
              : "border-warning bg-warning-surface text-warning"
          }`}
        >
          {toast.message}
        </p>
      ))}
    </div>
  );
}
