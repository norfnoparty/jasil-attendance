import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function timeToMinutes(date: Date): number {
    return date.getUTCHours() * 60 + date.getUTCMinutes();
}
export async function GET(req: NextRequest) {
    const user = await getServerSession();
    if (!user)
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const month = parseInt(
        searchParams.get("month") || String(new Date().getMonth() + 1),
    );
    const year = parseInt(
        searchParams.get("year") || String(new Date().getFullYear()),
    );

    if (isNaN(month) || isNaN(year) || month < 1 || month > 12) {
        return NextResponse.json(
            { error: "Bulan atau tahun tidak valid" },
            { status: 400 },
        );
    }

    const start = new Date(Date.UTC(year, month - 1, 1), 10);
    const end = new Date(Date.UTC(year, month, 0, 23, 59, 59));


    const records = await prisma.presensi.findMany({
        where: {
            idPengguna: Number(user.id),
            tanggalPresensi: { gte: start, lte: end },
        },
        orderBy: { tanggalPresensi: "asc" },
    });

    const summary = records.reduce(
        (acc, r) => {
            acc.total++;
            if (r.status === "HADIR") acc.hadir++;
            else if (r.status === "TERLAMBAT") acc.terlambat++;
            else if (r.status === "CUTI_IZIN") acc.cutiIzin++;
            else if (r.status === "TANPA_CLOCK_OUT") acc.tanpaClockOut++;
            else if (r.status === "PULANG_CEPAT") acc.pulangCepat++;
            else if (r.status === "TIDAK_HADIR") acc.tidakHadir++;
            return acc;
        },
        { total: 0, hadir: 0, terlambat: 0, tanpaClockOut: 0, cutiIzin: 0, pulangCepat: 0, tidakHadir: 0 },
    );

    return NextResponse.json({
        data: records.map((r) => ({
            tanggal: r.tanggalPresensi.toISOString().split("T")[0],
            status: r.status,
            jamMasuk: r.jamMasuk?.toISOString().slice(11, 16) || null,
            jamKeluar: r.jamKeluar?.toISOString().slice(11, 16) || null,
            durasiMenit:
                r.durasiMenit ??
                (r.jamKeluar && r.jamMasuk
                    ? Math.max(0, timeToMinutes(r.jamKeluar) - timeToMinutes(r.jamMasuk))
                    : null),
        })),
        summary,
        month,
        year,
    });
}
