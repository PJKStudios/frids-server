export const metadata = { title: "FRIDS — Admin Incidents" };

async function getCurrentIncident() {
  try {
    const res = await fetch("http://localhost:3000/api/incident", { cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

export default async function IncidentsPage() {
  const incident = await getCurrentIncident();

  return (
    <main>
      <h2 style={{margin:"8px 0 16px"}}>Incidents</h2>
      {!incident ? (
        <div style={{background:"#121935", borderRadius:16, padding:16}}>
          No active incident.
        </div>
      ) : (
        <div style={{background:"#121935", borderRadius:16, padding:16}}>
          <div style={{fontSize:18, fontWeight:600, marginBottom:8}}>{incident.title ?? "Untitled Incident"}</div>
          <div style={{opacity:.85}}>
            <div><strong>ID:</strong> {incident.id ?? "n/a"}</div>
            <div><strong>Status:</strong> {incident.status ?? "active"}</div>
            <div><strong>Started:</strong> {incident.createdAt ? new Date(incident.createdAt).toLocaleString() : "n/a"}</div>
          </div>

          {Array.isArray(incident.snapshots) && incident.snapshots.length > 0 && (
            <>
              <h3 style={{marginTop:16}}>Snapshots</h3>
              <div style={{display:"grid", gap:12}}>
                {incident.snapshots.map((s: any, i: number) => (
                  <div key={s.id ?? i} style={{background:"#0f1630", borderRadius:12, padding:12}}>
                    <div style={{opacity:.8, fontSize:12}}>{s.createdAt ? new Date(s.createdAt).toLocaleString() : ""}</div>
                    <pre style={{whiteSpace:"pre-wrap"}}>{JSON.stringify(s, null, 2)}</pre>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </main>
  );
}
