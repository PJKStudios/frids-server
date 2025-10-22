"use client";
import { useEffect, useMemo, useState } from "react";
import StatusBadge from "@/components/StatusBadge";

type RadioRow = {
  id: string;
  uid: string;
  pretty?: string | null;
  current?: { status?: string | null; holder?: string | null } | null;
};

export default function RadiosTable() {
  const [rows, setRows] = useState<RadioRow[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");

  async function load() {
    const r = await fetch("/api/radios", { cache: "no-store" });
    if (!r.ok) return;
    const data = await r.json();
    setRows(data);
  }

  useEffect(() => {
    let aborted = false;

    // initial load (fallback if SSE fails)
    load();

    const ev = new EventSource("/api/stream");
    ev.addEventListener("update", (e) => {
      if (aborted) return;
      try {
        const data = JSON.parse((e as MessageEvent).data);
        if (Array.isArray(data.radios)) setRows(data.radios);
        // (optional) you could also update incident UI here if needed
      } catch {}
    });
    ev.onerror = () => {
      // keep the connection open; EventSource will retry automatically
    };

    return () => {
      aborted = true;
      ev.close();
    };
  }, []);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const matchText = `${r.uid} ${r.pretty ?? ""} ${r.current?.holder ?? ""}`
        .toLowerCase()
        .includes(q.toLowerCase());
      const s = (r.current?.status ?? "unknown").toLowerCase();
      const matchStatus = status === "all" ? true : s === status;
      return matchText && matchStatus;
    });
  }, [rows, q, status]);

  return (
    <section
      style={{
        background: "#0f1530",
        border: "1px solid #202a55",
        borderRadius: 14,
        padding: 16,
        boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          marginBottom: 12,
          flexWrap: "wrap",
        }}
      >
        <input
          placeholder="Search UID / Pretty / Holder"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{
            flex: 1,
            minWidth: 240,
            background: "#0b1020",
            color: "#e6e8ee",
            border: "1px solid #1f2750",
            borderRadius: 10,
            padding: "10px 12px",
            outline: "none",
          }}
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={{
            background: "#0b1020",
            color: "#e6e8ee",
            border: "1px solid #1f2750",
            borderRadius: 10,
            padding: "10px 12px",
          }}
        >
          <option value="all">All</option>
          <option value="available">Available</option>
          <option value="checked_out">Checked Out</option>
          <option value="removed">Removed</option>
        </select>
      </div>

      <div style={{ overflow: "auto", borderRadius: 12 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ background: "#101736" }}>
            <tr>
              <Th>UID</Th>
              <Th>Pretty Name</Th>
              <Th>Status</Th>
              <Th>Holder</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} style={{ borderTop: "1px solid #1d2449" }}>
                <Td mono>{r.uid}</Td>
                <Td>{r.pretty ?? "—"}</Td>
                <Td>
                  <StatusBadge status={r.current?.status ?? undefined} />
                </Td>
                <Td>{r.current?.holder ?? "—"}</Td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  style={{ padding: 20, textAlign: "center", opacity: 0.7 }}
                >
                  No radios match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th
      style={{
        textAlign: "left",
        padding: "10px 12px",
        fontWeight: 600,
        fontSize: 13,
        letterSpacing: 0.3,
        color: "#b8c1d9",
      }}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  mono = false,
}: {
  children: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <td
      style={{
        padding: "12px 12px",
        fontFamily: mono
          ? "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
          : undefined,
      }}
    >
      {children}
    </td>
  );
}
