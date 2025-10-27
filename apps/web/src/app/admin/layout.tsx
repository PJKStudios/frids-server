export const metadata = { title: "FRIDS Admin" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{margin:0, fontFamily:"Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial", background:"#0b1020", color:"#e6e8ee"}}>
        <div style={{maxWidth:1200, margin:"0 auto", padding:"24px 16px"}}>
          <header style={{display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16}}>
            <h1 style={{margin:0, fontSize:24, letterSpacing:0.3}}>FRIDS — Admin</h1>
            <nav style={{display:"flex", gap:12, opacity:0.9}}>
              <a href="/admin" style={{textDecoration:"none", color:"#e6e8ee"}}>Overview</a>
              <a href="/admin/radios" style={{textDecoration:"none", color:"#e6e8ee"}}>Radios</a>
              <a href="/admin/incidents" style={{textDecoration:"none", color:"#e6e8ee"}}>Incidents</a>
              <a href="/" style={{textDecoration:"none", color:"#9bb0ff"}}>Dashboard</a>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
