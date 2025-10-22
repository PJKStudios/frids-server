const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const radios = [
    { uid: "04A224BC19", pretty: "Engine 19 - HT A" },
    { uid: "0433F1AA77", pretty: "Engine 19 - HT B" }
  ];
  for (const r of radios) {
    await prisma.radio.upsert({
      where: { uid: r.uid },
      update: { pretty: r.pretty },
      create: { uid: r.uid, pretty: r.pretty }
    });
  }
  console.log("Seeded radios:", radios.map(r => r.uid).join(", "));
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
