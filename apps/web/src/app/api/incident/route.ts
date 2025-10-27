export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET the current active incident (if any)
export async function GET() {
  const active = await prisma.incident.findFirst({
    where: { closedAt: null },
    orderBy: { startedAt: "desc" },
  });

  return NextResponse.json(
    active
      ? {
          id: active.id,
          startedAt: active.startedAt,
          title: active.title,
          status: active.status,
        }
      : null
  );
}

// POST start a new incident and take a snapshot of all radios
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    title?: string;
    description?: string;
  };

  // Close any currently-open incident
  await prisma.incident.updateMany({
    where: { closedAt: null },
    data: { closedAt: new Date() },
  });

  // Create new incident (startedAt defaults to now() in schema, status optional)
  const incident = await prisma.incident.create({
    data: {
      title: body?.title ?? null,
      description: body?.description ?? null,
      status: "open",
    },
  });

  // Pull all radios with their current assignment (status/holder) for the snapshot
  const radios = await prisma.radio.findMany({
    include: { current: true },
  });

  const snapshot = await prisma.incidentSnapshot.create({
    data: {
      incidentId: incident.id,
      radios: {
        create: radios.map((r) => ({
          status: r.current?.status ?? "unknown",
          radio: { connect: { id: r.id } }, // link back to actual radio
        })),
      },
    },
    include: { radios: true },
  });

  return NextResponse.json({
    id: incident.id,
    startedAt: incident.startedAt,
    snapshotId: snapshot.id,
    snapshotCount: snapshot.radios.length,
  });
}

// PATCH closes the current active incident
export async function PATCH() {
  const active = await prisma.incident.findFirst({
    where: { closedAt: null },
    orderBy: { startedAt: "desc" },
  });

  if (!active) return NextResponse.json(null);

  const ended = await prisma.incident.update({
    where: { id: active.id },
    data: { closedAt: new Date(), status: "closed" },
  });

  return NextResponse.json({
    id: ended.id,
    startedAt: ended.startedAt,
    closedAt: ended.closedAt,
    title: ended.title,
    status: ended.status,
  });
}
