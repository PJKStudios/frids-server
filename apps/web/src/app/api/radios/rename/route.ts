export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { uid, pretty } = await req.json();
  if (!uid) return NextResponse.json({ error: "uid required" }, { status: 400 });
  await prisma.radio.update({ where: { uid }, data: { pretty } });
  return NextResponse.json({ ok: true });
}
