export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const radios = await prisma.radio.findMany({
    include: { current: true },
  });
  return NextResponse.json(radios);
}
