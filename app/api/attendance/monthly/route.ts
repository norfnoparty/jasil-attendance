import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { unauthorized } from "next/navigation";

export async function GET(req: NextRequest){
    const user = await getServerSession();
    if (!user) return NextResponse.json({error: 'Unauthorized'}, {status: 401});

    const { searchParams } = new URL(req.url);
    const month = parseInt(searchParams.get('month') || String(new Date().getMonth() + 1));
    const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()));

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    
    const records = await prisma.presensi.findMany({
        where: {
            idPengguna: Number(user.idPengguna),
            tanggalPresensi: {gte: start, lte: end}
        }, 
        orderBy: { tanggalPresensi: 'asc' }
    });

    const summary = records.reduce((acc, r) => {
        acc.total++;
        if (r.status === 'HADIR') acc.hadir++;
        else if (r.status === 'TERLAMBAT') acc.terlambat++;
        else if (r.status === 'TANPA_CLOCK_OUT') acc.tanpaClockOut++;
        return acc;
    }, { total: 0, hadir: 0, terlambat: 0, tanpaClockOut: 0});

    return NextResponse.json({
        data: records.map(r => ({
            tanggal: r.tanggalPresensi.toISOString().split('T')[0],
            status: r.status,
            jamMasuk: r.jamMasuk?.toTimeString().slice(0, 5) || null,
            jamKeluar: r.jamKeluar?.toTimeString().slice(0, 5) || null
        })),
        summary, 
        month, 
        year
    });
}