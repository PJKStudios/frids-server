export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const active = await prisma.incident.findFirst({ where: { endedAt: null }, orderBy: { startedAt: "desc" } });
  return NextResponse.json(active ? { id: active.id, startedAt: active.startedAt, commander: active.commander } : null);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const commander: string | undefined = body?.commander;
  await prisma.incident.updateMany({ where: { endedAt: null }, data: { endedAt: new Date() } });
  const incident = await prisma.incident.create({ data: { commander } });
  const radios = await prisma.radio.findMany({ include: { current: true } });
  const snapshot = await prisma.incidentSnapshot.create({
    data: {
      incidentId: incident.id,
      radios: {
        create: radios.map(r => ({
          uid: r.uid,
          pretty: r.pretty ?? null,
          status: r.current?.status ?? "unknown",
          holder: r.current?.holder ?? null,
        })),
      },
    },
    include: { radios: true },
  });
  return NextResponse.json({
    id: incident.id,
    startedAt: incident.startedAt,
    commander: incident.commander,
    snapshotId: snapshot.id,
    snapshotCount: snapshot.radios.length,
  });
}

export async function PATCH() {
  const active = await prisma.incident.findFirst({ where: { endedAt: null }, orderBy: { startedAt: "desc" } });
  if (!active) return NextResponse.json(null);
  const ended = await prisma.incident.update({ where: { id: active.id }, data: { endedAt: new Date() } });
  return NextResponse.json({ id: ended.id, startedAt: ended.startedAt, commander: ended.commander });
}
