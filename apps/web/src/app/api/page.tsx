import { prisma } from "@/lib/prisma";


export default async function Home() {
  const radios = await prisma.radio.findMany({
    include: { current: true },
    orderBy: { uid: "asc" }
  });

  return (
    <main style={{ padding: 24, fontFamily: "ui-sans-serif, system-ui" }}>
      <h1 style={{ fontSize: 28, marginBottom: 16 }}>FRIDS Dashboard (Minimal)</h1>
      <p style={{ marginBottom: 24 }}>
        DB Radios: <b>{radios.length}</b>
      </p>
      <table cellPadding={8} style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th align="left">UID</th>
            <th align="left">Pretty</th>
            <th align="left">Status</th>
            <th align="left">Holder</th>
          </tr>
        </thead>
        <tbody>
          {radios.map(r => (
            <tr key={r.id} style={{ borderTop: "1px solid #eee" }}>
              <td>{r.uid}</td>
              <td>{r.pretty ?? "—"}</td>
              <td>{r.current?.status ?? "unknown"}</td>
              <td>{r.current?.holder ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ marginTop: 24 }}>
        API: <code>/api/health</code>, <code>/api/radios</code>
      </p>
    </main>
  );
}
