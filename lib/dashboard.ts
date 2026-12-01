import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function getDashboardData() {
    const user = await getServerSession();
    if (!user) return { error: 'Unauthorized' };

    const userId = Number(user.id);
    const today = new Date();
    const firstDay = new Date(Date.UTC(today.getFullYear(), today.getMonth(), 1));
    const lastDay = new Date(Date.UTC(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59));
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    const [pengguna, records, leaveQuota, overtime] = await Promise.all([
        prisma.pengguna.findUnique({
            where: { id: userId },
            select: { nama: true, pin: true, role: true, jamMasuk: true, jamKeluar: true, toleransiMenit: true }
        }),
        prisma.presensi.findMany({
            where: { idPengguna: userId, tanggalPresensi: { gte: firstDay, lte: today } },
            orderBy: { tanggalPresensi: 'desc' }
        }),
        prisma.leaveQuota.findUnique({
            where: { id_pengguna_tahun: { idPengguna: userId, tahun: today.getFullYear() } }
        }),
        prisma.lembur.findMany({
            where: { idPengguna: userId, tanggalLembur: { gte: firstDay, lte: lastDay } },
            orderBy: { tanggalLembur: 'asc' }
        })
    ]);

    if (!pengguna) return { error: 'User not found' };

    const todayRecord = records.find(r =>
        r.tanggalPresensi.toISOString().split('T')[0] === todayStr
    );

    return {
        user: { nama: pengguna.nama, pin: pengguna.pin, role: pengguna.role },
        todayRecord,
        records,
        leaveQuota,
        overtime,
        shift: {
            jamMasuk: pengguna.jamMasuk.toISOString().slice(11, 16),
            jamKeluar: pengguna.jamKeluar.toISOString().slice(11, 16),
            toleransiMenit: pengguna.toleransiMenit
        }
    };
}
