async function getJSON(path: string) {
  const res = await fetch(path, { cache: "no-store" });
  if (!res.ok) return null;
  try { return await res.json(); } catch { return null; }
}

export default async function AdminHome() {
  const [radios, incident] = await Promise.all([
    getJSON("http://localhost:3000/api/radios"),
    getJSON("http://localhost:3000/api/incident"),
  ]);

  const radioCount = Array.isArray(radios) ? radios.length : (radios?.count ?? 0);
  const incidentTitle = incident?.title ?? "No active incident";

  return (
    <main>
      <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(240px, 1fr))", gap:16}}>
        <div style={{background:"#121935", borderRadius:16, padding:16}}>
          <div style={{opacity:.75, fontSize:12, marginBottom:6}}>Radios</div>
          <div style={{fontSize:28, fontWeight:600}}>{radioCount}</div>
        </div>
        <div style={{background:"#121935", borderRadius:16, padding:16}}>
          <div style={{opacity:.75, fontSize:12, marginBottom:6}}>Active Incident</div>
          <div style={{fontSize:16}}>{incidentTitle}</div>
        </div>
      </div>

      <div style={{marginTop:24}}>
        <h2 style={{margin:"8px 0 12px"}}>Quick Links</h2>
        <ul>
          <li><a href="/admin/radios">Manage Radios / Assignments</a></li>
          <li><a href="/admin/incidents">Review Incidents & Snapshots</a></li>
        </ul>
      </div>
    </main>
  );
}
