"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getLogsUrlAction } from "@/app/actions/apps";

type ConnState = "idle" | "connecting" | "open" | "closed" | "error";

export function LogStream({ appName }: { appName: string }) {
  const [lines, setLines] = useState<string[]>([]);
  const [state, setState] = useState<ConnState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const wsRef = useRef<WebSocket | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const connect = useCallback(async () => {
    setError(null);
    setState("connecting");
    try {
      const url = await getLogsUrlAction(appName);
      const wsUrl = url.replace(/^https?:\/\//, (m) =>
        m === "https://" ? "wss://" : "ws://",
      );
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => setState("open");
      ws.onmessage = (evt) => {
        const data =
          typeof evt.data === "string" ? evt.data : String(evt.data);
        const chunks = data.split(/\r?\n/).filter((l) => l.length > 0);
        if (chunks.length > 0) {
          setLines((prev) => {
            const next = [...prev, ...chunks];
            return next.length > 2000 ? next.slice(-2000) : next;
          });
        }
      };
      ws.onerror = () => {
        setState("error");
        setError("Connexion WebSocket en erreur.");
      };
      ws.onclose = () => {
        setState((s) => (s === "error" ? s : "closed"));
      };
    } catch (e) {
      setState("error");
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    }
  }, [appName]);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
    setState("closed");
  }, []);

  useEffect(() => {
    connect();
    return () => {
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [connect]);

  useEffect(() => {
    if (autoScroll) endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines, autoScroll]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs text-[var(--color-muted)]">
          <StateDot state={state} />
          <span>{labelFor(state)}</span>
          {lines.length > 0 ? <span>· {lines.length} lignes</span> : null}
        </div>
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-2 text-xs text-[var(--color-muted)]">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
              className="h-3.5 w-3.5"
            />
            Auto-scroll
          </label>
          <button
            type="button"
            onClick={() => setLines([])}
            className="inline-flex h-8 items-center rounded-md border border-[var(--color-border)] bg-white px-2.5 text-xs font-medium transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-muted)]"
          >
            Effacer
          </button>
          {state === "open" ? (
            <button
              type="button"
              onClick={disconnect}
              className="inline-flex h-8 items-center rounded-md border border-[var(--color-border)] bg-white px-2.5 text-xs font-medium transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-muted)]"
            >
              Pause
            </button>
          ) : (
            <button
              type="button"
              onClick={connect}
              disabled={state === "connecting"}
              className="inline-flex h-8 items-center rounded-md border border-[var(--color-border)] bg-white px-2.5 text-xs font-medium transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-muted)] disabled:opacity-50"
            >
              {state === "connecting" ? "Connexion…" : "Reprendre"}
            </button>
          )}
        </div>
      </div>

      {error ? (
        <p className="rounded-md border border-[var(--color-border)] bg-white px-3 py-2 text-xs text-[var(--color-danger)]">
          {error}
        </p>
      ) : null}

      <div className="h-[520px] overflow-auto rounded-lg border border-[var(--color-border)] bg-[#0b0d12] p-4 font-mono text-[12px] leading-5 text-zinc-100">
        {lines.length === 0 ? (
          <p className="text-zinc-500">
            {state === "connecting"
              ? "Connexion au flux de logs…"
              : "En attente de logs…"}
          </p>
        ) : (
          lines.map((line, i) => (
            <div key={i} className="whitespace-pre-wrap break-all">
              {line}
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}

function StateDot({ state }: { state: ConnState }) {
  const color =
    state === "open"
      ? "bg-[var(--color-success)]"
      : state === "connecting"
        ? "bg-[var(--color-warning)]"
        : state === "error"
          ? "bg-[var(--color-danger)]"
          : "bg-[var(--color-subtle)]";
  return <span className={`h-1.5 w-1.5 rounded-full ${color}`} />;
}

function labelFor(state: ConnState) {
  switch (state) {
    case "open":
      return "Connecté";
    case "connecting":
      return "Connexion…";
    case "error":
      return "Erreur";
    case "closed":
      return "Déconnecté";
    default:
      return "Inactif";
  }
}
