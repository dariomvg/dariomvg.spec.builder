"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type AutosaveStatus = "idle" | "saving" | "saved" | "error";

// Guarda `value` con debounce cuando cambia. Los guardados se encolan: cada uno
// guarda el valor más reciente al momento de ejecutarse, de a uno por vez.
// `flush()` guarda lo pendiente y devuelve true si todo quedó guardado.
export function useAutosave<T>(
  value: T,
  save: (value: T) => Promise<boolean>,
  delay = 800
) {
  const [status, setStatus] = useState<AutosaveStatus>("idle");
  const latest = useRef(value);
  const lastSaved = useRef(JSON.stringify(value));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queue = useRef<Promise<boolean>>(Promise.resolve(true));
  const pending = useRef(0);
  const saveRef = useRef(save);

  useEffect(() => {
    saveRef.current = save;
  });

  const flush = useCallback((): Promise<boolean> => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }

    pending.current += 1;
    queue.current = queue.current.then(async () => {
      try {
        const serialized = JSON.stringify(latest.current);
        if (serialized === lastSaved.current) return true;

        setStatus("saving");
        let ok = false;
        try {
          ok = await saveRef.current(latest.current);
        } catch {
          ok = false;
        }

        if (ok) lastSaved.current = serialized;
        setStatus(ok ? "saved" : "error");
        return ok;
      } finally {
        pending.current -= 1;
      }
    });

    return queue.current;
  }, []);

  // Programa el guardado cuando cambia el valor
  useEffect(() => {
    latest.current = value;
    if (JSON.stringify(value) === lastSaved.current) return;

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void flush();
    }, delay);
  }, [value, delay, flush]);

  // Al salir de la página o cambiar de pestaña, guarda lo pendiente
  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState === "hidden") void flush();
    }
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      if (timer.current || pending.current > 0) event.preventDefault();
    }

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      void flush();
    };
  }, [flush]);

  return { status, flush };
}