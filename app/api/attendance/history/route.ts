import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest){
    const user = await getServerSession();
    if (!user) return NextResponse.json({error: 'Unauthorized'}, {status: 401});

    const { searchParams } = new URL(req.url)

    // HRD/BOD bisa liat user lain, employee hanya bisa liat sendiri
    const targetId = searchParams.get('idPengguna');
    const idPengguna = (user.role === 'EMPLOYEE' || !targetId )
    ? user.id : parseInt(targetId);
    
    // Rentang tanggal
    const from = searchParams.get('from')
    ? new Date(searchParams.get('from')!)
    : new Date(new Date().getFullYear(), new Date().getMonth(), 1) // 1 hari ini bulan ini

    const to = searchParams.get('to')
    ? new Date(searchParams.get('to')!)
    : new Date();

    const records = await prisma.presensi.findMany({
        where: {
            idPengguna: Number(user.id), 
            tanggalPresensi: {gte: from, lte: to}
        }, 
        orderBy: { tanggalPresensi: 'desc' }
    });

    return NextResponse.json({
        data: records.map(r => ({
            tanggal: r.tanggalPresensi.toISOString().split('T')[0],
            jamMasuk: r.jamMasuk?.toTimeString().slice(0, 5) || null,
            jamKeluar: r.jamKeluar?.toTimeString().slice(0, 5) || null,
            status: r.status
        })), 
        from: from.toISOString().split('T')[0],
        to: to.toISOString().split('T')[0]
    });
}   

