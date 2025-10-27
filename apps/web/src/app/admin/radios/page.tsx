import RadiosClient from "./radios-client";

export const metadata = { title: "FRIDS — Admin Radios" };

export default function RadiosPage() {
  return (
    <main>
      <h2 style={{margin:"8px 0 16px"}}>Radios</h2>
      <RadiosClient />
    </main>
  );
}
