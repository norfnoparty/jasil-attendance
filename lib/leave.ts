import { prisma } from "@/lib/prisma";

export const ALLOWED_LEAVE_TYPES = [
    'Izin Sakit',
    'Izin Terlambat',
    'Izin Pulang Awal',
    'Cuti Tahunan',
    'Cuti Khusus',
] as const;

export type LeaveType = typeof ALLOWED_LEAVE_TYPES[number];

export interface LeaveRequestInput {
    jenis_cuti_izin: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    alasan: string;
    bukti_url?: string | null;
}

export function calculateLeaveDays(start: Date, end: Date): number {
    const diffMs = end.getTime() - start.getTime();
    return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end dates
}

export function validateLeaveInput(body: LeaveRequestInput) {
    const { jenis_cuti_izin, tanggal_mulai, tanggal_selesai, alasan } = body;

    if (!ALLOWED_LEAVE_TYPES.includes(jenis_cuti_izin as LeaveType)) {
        return { error: 'Jenis cuti/izin tidak valid'};
    }
    if (!tanggal_mulai || !tanggal_selesai) {
        return { error: 'Tanggal mulai dan tanggal selesai wajib diisi'};
    }
    
    const start = new Date(tanggal_mulai + 'T00:00:00Z');
    const end = new Date(tanggal_selesai + 'T00:00:00Z');

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return { error: 'Tanggal mulai atau tanggal selesai tidak valid'};
    }
    if (end < start) {
        return { error: 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai'};
    }
    if (!alasan || alasan.trim().length < 5) {
        return { error: 'Alasan wajib diisi dan minimal 5 karakter'};
    }
    if (jenis_cuti_izin === 'Izin Sakit' && !body.bukti_url) {
        return { error: 'Bukti wajib diunggah untuk izin sakit'};
    }

    const jumlah_hari = calculateLeaveDays(start, end);

    return { start, end, jumlah_hari };
}

export async function checkLeaveQuota(userId: number, tahun: number, diminta: number) {
    // Fetch user's leave quota from the database
    const quota= await prisma.leaveQuota.findUnique({
        where: {id_pengguna_tahun: {
            idPengguna: userId,
            tahun: tahun,
        }},
    });

    const tersedia = quota?.sisaHari ?? 0;
    if (diminta > tersedia){
        return { ok: false as const, tersedia, diminta};
    }
    return { ok: true as const, tersedia, diminta};
}

