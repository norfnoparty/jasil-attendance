import { prisma } from '@/lib/prisma';

export async function getDashboardData(userId: number, start: string, end: string) {
    const pengguna = await prisma.pengguna.findUnique({
        where: { id: userId },
        select: { id: true, nama: true, pin: true, jamMasuk: true, jamKeluar: true, toleransiMenit: true },
    });

    if (!pengguna) return null;

    const records = await prisma.presensi.findMany({
        where: {
        idPengguna: pengguna.id,
        tanggalPresensi: { gte: new Date(start), lte: new Date(end) },
        },
        orderBy: { tanggalPresensi: 'asc' },
        select: { tanggalPresensi: true, jamMasuk: true, jamKeluar: true, status: true },
    });

    const fmtTime = (d: Date | null): string | null => {
        if (!d) return null;
        return d.toISOString().slice(11, 16);
    };

    const data = records.map((r) => ({
        tanggal: r.tanggalPresensi.toISOString().slice(0, 10),
        jamMasuk: fmtTime(r.jamMasuk),
        jamKeluar: fmtTime(r.jamKeluar),
        status: r.status,
    }));

    return {
        user: { nama: pengguna.nama, pin: pengguna.pin },
        shift: { jamMasuk: fmtTime(pengguna.jamMasuk), jamKeluar: fmtTime(pengguna.jamKeluar), toleransiMenit: pengguna.toleransiMenit },
        data,
    };
    }

    export function hitungLateMinutes(jamMasuk: string, shiftMasuk: string, toleransiMenit: number): number {
    const [h, m] = jamMasuk.split(':').map(Number);
    const [sh, sm] = shiftMasuk.split(':').map(Number);
    return Math.max(0, (h * 60 + m) - (sh * 60 + sm) - toleransiMenit);
}