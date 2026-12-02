import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { validateLeaveInput, checkLeaveQuota } from "@/lib/leave";

export async function POST(req: NextRequest) {
    const user = await getServerSession();
    if (!user) {
        return NextResponse.json(
            { error: "User not authenticated" },
            { status: 401 },
        );
    }

    const body = await req.json();
    const validated = validateLeaveInput(body);
    if ("error" in validated) {
        return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const userId = Number(user.id);
    const { start, end, jumlah_hari } = validated;

    if (body.jenis_cuti_izin === "Cuti Tahunan") {
        const quota = await checkLeaveQuota(
            userId,
            start.getUTCFullYear(),
            jumlah_hari,
        );
        if (!quota.ok) {
            return NextResponse.json(
                {
                    error: "Kuota cuti tahunan tidak mencukupi",
                    code: "LEAVE_QUOTA_EXCEEDED",
                    details: {
                        diminta: quota.diminta,
                        tersedia: quota.tersedia,
                    },
                },
                { status: 400 },
            );
        }
    }
    const created = await prisma.cutiIzin.create({
        data: {
            idPengguna: userId,
            jenisCutiIzin: body.jenis_cuti_izin,
            tanggalMulai: start,
            tanggalSelesai: end,
            alasan: body.alasan.trim(),
            buktiUrl: body.bukti_url || null,
            jumlahHari: jumlah_hari,
            status: "PENDING",
        },
    });

    return NextResponse.json(
        {
            id: created.id,
            message: "Permintaan cuti/izin berhasil dibuat",
            status: created.status,
            jumlahHari: created.jumlahHari,
        },
        { status: 201 },
    );
}
