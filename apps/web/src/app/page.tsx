export const dynamic = "force-dynamic";
import RadiosTable from "@/components/RadiosTable";
import IncidentControls from "@/components/IncidentControls";
import { prisma } from "@/lib/prisma";


export default async function Home() {
const [count, activeIncident] = await Promise.all([
prisma.radio.count(),
prisma.incident.findFirst({ where: { endedAt: null }, orderBy: { startedAt: "desc" } })
]);


return (
<main>
<section style={{
display: "grid",
gridTemplateColumns: "1fr",
gap: 16,
marginBottom: 16,
}}>
<div style={{
background: "#141a33",
border: "1px solid #1f2750",
borderRadius: 14,
padding: 16,
boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
}}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
<div>
<h2 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>Dashboard</h2>
<div style={{ opacity: 0.8, fontSize: 14 }}>Radios in DB: <b>{count}</b></div>
</div>
<IncidentControls initialActive={activeIncident ? {
id: activeIncident.id,
startedAt: activeIncident.startedAt.toISOString(),
commander: activeIncident.commander || null,
} : null} />
</div>
</div>
</section>


<RadiosTable />
</main>
);
}
