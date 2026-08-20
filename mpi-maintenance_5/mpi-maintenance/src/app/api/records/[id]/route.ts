import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json().catch(() => null);
  try {
    const record = await prisma.dailyRecord.update({
      where: { id: params.id },
      data: {
        machineId: body?.machineId,
        date: body?.date ? new Date(body.date) : undefined,
        slidewayLiter: body?.slidewayLiter !== undefined ? Number(body.slidewayLiter) : undefined,
        coolantLiter: body?.coolantLiter !== undefined ? Number(body.coolantLiter) : undefined,
        notes: body?.notes?.trim() || null,
        photoData: body?.photoData !== undefined ? body.photoData || null : undefined,
      },
      include: { machine: true },
    });
    return NextResponse.json(record);
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui pencatatan." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.dailyRecord.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus pencatatan." }, { status: 500 });
  }
}
