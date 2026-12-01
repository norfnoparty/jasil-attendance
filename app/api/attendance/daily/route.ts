import { getServerSession } from '@/lib/auth';
import { NextRequest, NextResponse } from "next/server";
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest){
    const user = await getServerSession();
    if (!user) return NextResponse.json({error: 'Unauthorized'}, {status: 401});

    const { searchParams } = new URL(req.url);
    const dateStr = searchParams.get('date') || new Date().toISOString().split('T')[0];
    const date = new Date(dateStr);

    if (isNaN(date.getTime())) {
    return NextResponse.json({ error: 'Invalid date' }, { status: 400 });
    };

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
            jamMasuk: record.jamMasuk?.toISOString().slice(11, 16) || null,
            jamKeluar: record.jamKeluar?.toISOString().slice(11, 16) || null,
            status: record.status
        }
    });
}