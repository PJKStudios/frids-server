export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { prisma } from "@/lib/prisma";

const encoder = new TextEncoder();

async function getRadiosStateToken() {
  const [count, latestEvent] = await Promise.all([
    prisma.radio.count(),
    prisma.scanEvent.findFirst({ orderBy: { ts: "desc" }, select: { ts: true } }),
  ]);
  return `c${count}-t${latestEvent?.ts?.getTime() ?? 0}`;
}

export async function GET() {
  const stream = new ReadableStream({
    async start(controller) {
      let lastToken = "";
      controller.enqueue(encoder.encode(`event: hello\ndata: "ok"\n\n`));
      async function tick() {
        try {
          const token = await getRadiosStateToken();
          if (token !== lastToken) {
            lastToken = token;
            const [radios, incident] = await Promise.all([
              prisma.radio.findMany({ include: { current: true }, orderBy: { uid: "asc" } }),
              prisma.incident.findFirst({ where: { endedAt: null }, orderBy: { startedAt: "desc" } }),
            ]);
            const payload = JSON.stringify({ radios, incident });
            controller.enqueue(encoder.encode(`event: update\ndata: ${payload}\n\n`));
          }
        } catch (e) {
          controller.enqueue(encoder.encode(`event: error\ndata: "${String(e)}"\n\n`));
        } finally {
          setTimeout(tick, 1000);
        }
      }
      tick();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
