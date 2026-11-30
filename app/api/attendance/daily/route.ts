import { getServerSession } from '@/lib/auth';
import { NextRequest, NextResponse } from "next/server";
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest){
    const user = await getServerSession();
    if (!user) return NextResponse.json({error: 'Unauthorized'}, {status: 401});

    const { searchParams } = new URL(req.url);
    const dateStr = searchParams.get('date') || new Date().toISOString().split('T')[0];
    const date = new Date(dateStr);

    const record = await prisma.presensi.findUnique({
        where: {
            id_pengguna_tanggal_presensi: {
                idPengguna: Number(user.id), 
                tanggalPresensi: date
            }
        }
    });

    if (!record) {
        return NextResponse.json({data: null, date: dateStr });
    }

    return NextResponse.json({
        data: {
            tanggalPresensi: record.tanggalPresensi.toISOString().split('T')[0],
            jamMasuk: record.jamMasuk?.toTimeString().slice(0, 5) || null,
            jamKeluar: record.jamKeluar?. toTimeString().slice(0, 5) || null,
            status: record.status
        }
    });
}