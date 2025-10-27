import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { radioId, unitId } = await req.json();

  if (!radioId || !unitId) {
    return NextResponse.json({ error: "radioId and unitId required" }, { status: 400 });
  }};