export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { uid, holder, status } = await req.json();
  if (!uid) return NextResponse.json({ error: "uid required" }, { status: 400 });

  const radio = await prisma.radio.findUnique({ where: { uid }, select: { id: true } });
  if (!radio) return NextResponse.json({ error: "radio not found" }, { status: 404 });

  await prisma.currentAssignment.upsert({
    where: { radioId: radio.id },
    update: { holder: holder ?? null, status: status ?? "checked_out" },
    create: { radioId: radio.id, holder: holder ?? null, status: status ?? "checked_out" },
  });
  return NextResponse.json({ ok: true });
}
