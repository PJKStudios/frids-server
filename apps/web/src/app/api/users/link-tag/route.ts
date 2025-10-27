import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function up(s: string) { return s?.toUpperCase(); }

export async function POST(req: Request) {
  const { userId, uid } = await req.json();
  if (!userId || !uid) return NextResponse.json({ error: "userId and uid required" }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return NextResponse.json({ error: "user not found" }, { status: 404 });

  const tag = await prisma.nfcTag.upsert({
    where: { uid: up(uid) },
    create: { uid: up(uid), userId },
    update: { userId }
  });

  return NextResponse.json({ ok: true, tag });
}