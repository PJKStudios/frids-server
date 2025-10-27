"use client";
import { useEffect, useMemo, useState } from "react";


type Active = { id: string; startedAt: string; title: string | null } | null;
const [title, setTitle] = useState("");


export default function IncidentControls({ initialActive }: { initialActive: Active }) {
const [active, setActive] = useState<Active>(initialActive);
const [commander, setCommander] = useState("");
const started = active ? new Date(active.startedAt) : null;


const elapsed = useElapsed(started);


async function refresh() {
const r = await fetch("/api/incident", { cache: "no-store" });
if (r.ok) setActive(await r.json());
}


useEffect(() => {
const t = setInterval(refresh, 4000);
return () => clearInterval(t);
}, []);


async function start() {
const r = await fetch("/api/incident", {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ title: title || undefined }),
});
if (r.ok) setActive(await r.json());
}


async function end() {
const r = await fetch("/api/incident", { method: "PATCH" });
if (r.ok) setActive(await r.json());
}


return (
<div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
{!active ? (
<>
<input
placeholder="Incident Commander (optional)"
value={title}
onChange={(e) => setCommander(e.target.value)}
style={{
background: "#0b1020",
color: "#e6e8ee",
border: "1px solid #1f2750",
borderRadius: 10,
padding: "10px 12px",
minWidth: 220,
}}
/>
<button onClick={start} style={btnStyle}>Start Incident</button>
</>
) : (
<>
<span style={{ opacity: 0.85, fontSize: 14 }}>
{active.title ? ` • ${active.title}` : ""}
{active.commander ? ` • IC: ${active.commander}` : ""}
</span>
<button onClick={end} style={{ ...btnStyle, background: "#4d1a20", borderColor: "#aa3240" }}>End Incident</button>
</>
)}
</div>
);
}


function useElapsed(started: Date | null) {
const [now, setNow] = useState<Date>(new Date());
useEffect(() => {
const t = setInterval(() => setNow(new Date()), 1000);
return () => clearInterval(t);
}, []);
return useMemo(() => {
if (!started) return "—";
const ms = now.getTime() - started.getTime();
const s = Math.floor(ms / 1000);
const h = Math.floor(s / 3600);
const m = Math.floor((s % 3600) / 60);
const sec = s % 60;
const pad = (n: number) => String(n).padStart(2, "0");
return `${pad(h)}:${pad(m)}:${pad(sec)}`;
}, [now, started]);
}


const btnStyle: React.CSSProperties = {
background: "#16234c",
border: "1px solid #2e3b74",
color: "#e6e8ee",
borderRadius: 10,
padding: "10px 14px",
cursor: "pointer",
};