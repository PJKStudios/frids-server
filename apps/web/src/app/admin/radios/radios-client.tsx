"use client";

import { useEffect, useMemo, useState } from "react";

type Radio = {
  id?: string | number;
  uid?: string;
  label?: string;
  readerId?: string;
  lastSeenAt?: string;
  // accept extra fields without TS complaining
  [k: string]: any;
};

export default function RadiosClient() {
  const [data, setData] = useState<Radio[]>([]);
  const [q, setQ] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignUid, setAssignUid] = useState("");
  const [assignTarget, setAssignTarget] = useState(""); // e.g., "Engine-3 / Seat A"

  async function load() {
    try {
      const res = await fetch("/api/radios", { cache: "no-store" });
      if (res.ok) {
        const js = await res.json();
        setData(Array.isArray(js) ? js : (js.items ?? []));
      }
    } catch (e) {
      console.error(e);
    }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, []);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return data;
    return data.filter(r =>
      JSON.stringify(r).toLowerCase().includes(qq)
    );
  }, [data, q]);

  async function assign() {
    if (!assignUid || !assignTarget) return;
    setAssigning(true);
    try {
      // POST to your existing API (adjust body shape if your handler expects different)
      const res = await fetch("/api/radios/assign", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ uid: assignUid, target: assignTarget })
      });
      if (!res.ok) {
        const t = await res.text();
        alert("Assign failed: " + t);
      } else {
        setAssignUid("");
        setAssignTarget("");
        load();
      }
    } catch (e: any) {
      alert(e?.message ?? "Assign failed");
    } finally {
      setAssigning(false);
    }
  }

  return (
    <div>
      <div style={{display:"flex", gap:12, alignItems:"center", marginBottom:12}}>
        <input
          placeholder="Search radios… (UID, label, reader, …)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{flex:1, padding:"10px 12px", borderRadius:10, border:"1px solid #2a335a", background:"#101735", color:"#e6e8ee"}}
        />
        <button onClick={load} style={{padding:"10px 14px", borderRadius:10, background:"#2a5cff", color:"#fff", border:"none"}}>Refresh</button>
      </div>

      <div style={{background:"#121935", borderRadius:16, overflow:"hidden"}}>
        <table style={{width:"100%", borderCollapse:"collapse"}}>
          <thead>
            <tr style={{background:"#0f1630"}}>
              <th style={th}>UID</th>
              <th style={th}>Label</th>
              <th style={th}>Reader</th>
              <th style={th}>Last Seen</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={(r.id ?? r.uid ?? i).toString()} style={{borderTop:"1px solid #1d2650"}}>
                <td style={td}>{r.uid ?? r.tagUID ?? r.id ?? "—"}</td>
                <td style={td}>{r.label ?? "—"}</td>
                <td style={td}>{r.readerId ?? r.reader ?? "—"}</td>
                <td style={td}>{r.lastSeenAt ? new Date(r.lastSeenAt).toLocaleString() : "—"}</td>
              </tr>
            ))}
            {!filtered.length && (
              <tr><td style={{...td, padding:20}} colSpan={4}>No radios match.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div style={{marginTop:16, background:"#121935", borderRadius:16, padding:16}}>
        <h3 style={{marginTop:0}}>Assign Radio</h3>
        <div style={{display:"grid", gridTemplateColumns:"1fr 1fr auto", gap:12}}>
          <input
            placeholder="Radio UID (e.g., 04A224BC19)"
            value={assignUid}
            onChange={(e)=>setAssignUid(e.target.value)}
            style={input}
          />
          <input
            placeholder="Assign to (e.g., Engine-3 / Seat A)"
            value={assignTarget}
            onChange={(e)=>setAssignTarget(e.target.value)}
            style={input}
          />
          <button disabled={assigning} onClick={assign} style={{padding:"10px 14px", borderRadius:10, background:"#2a5cff", color:"#fff", border:"none"}}>
            {assigning ? "Assigning…" : "Assign"}
          </button>
        </div>
        <div style={{opacity:.7, fontSize:12, marginTop:8}}>
          Uses <code>/api/radios/assign</code>. Adjust field names in this component if your API expects a different JSON shape.
        </div>
      </div>
    </div>
  );
}

const th: React.CSSProperties = { textAlign:"left", padding:"12px 14px", fontWeight:600, fontSize:13, color:"#c7d2ff" };
const td: React.CSSProperties = { padding:"10px 14px", fontSize:14, color:"#e6e8ee" };
const input: React.CSSProperties = { padding:"10px 12px", borderRadius:10, border:"1px solid #2a335a", background:"#101735", color:"#e6e8ee" };
