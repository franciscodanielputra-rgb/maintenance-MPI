import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json().catch(() => null);
  try {
    const machine = await prisma.machine.update({
      where: { id: params.id },
      data: {
        code: body?.code?.trim(),
        name: body?.name?.trim() || null,
        active: typeof body?.active === "boolean" ? body.active : undefined,
      },
    });
    return NextResponse.json(machine);
  } catch (e: any) {
    if (e.code === "P2002") {
      return NextResponse.json({ error: "Kode mesin sudah ada." }, { status: 409 });
    }
    return NextResponse.json({ error: "Gagal memperbarui mesin." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.machine.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus mesin." }, { status: 500 });
  }
}
