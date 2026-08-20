import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const machineId = req.nextUrl.searchParams.get("machineId") || undefined;
  const logs = await prisma.machineStatusLog.findMany({
    where: { machineId },
    include: { machine: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(logs);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.machineId || !body?.status) {
    return NextResponse.json({ error: "Mesin dan status wajib diisi." }, { status: 400 });
  }
  const log = await prisma.machineStatusLog.create({
    data: {
      machineId: body.machineId,
      status: body.status,
      problem: body.problem?.trim() || null,
      solution: body.solution?.trim() || null,
      reportedDate: body.reportedDate ? new Date(body.reportedDate) : new Date(),
      photoData: body.photoData || null,
    },
    include: { machine: true },
  });
  return NextResponse.json(log, { status: 201 });
}
