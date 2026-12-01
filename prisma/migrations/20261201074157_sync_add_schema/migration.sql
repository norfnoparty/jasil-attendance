/*
  Warnings:

  - A unique constraint covering the columns `[nomor_spkl]` on the table `lembur` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "cuti_izin" ADD COLUMN     "disetujui_oleh" INTEGER,
ADD COLUMN     "jumlah_hari" INTEGER,
ADD COLUMN     "tanggal_persetujuan" TIMESTAMP(3),
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "departemen" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "lembur" ADD COLUMN     "dibuat_oleh" INTEGER,
ADD COLUMN     "disetujui_oleh" INTEGER,
ADD COLUMN     "estimasi_jam" DECIMAL(5,2),
ADD COLUMN     "jumlah_bayar" DECIMAL(12,2),
ADD COLUMN     "nomor_spkl" TEXT,
ADD COLUMN     "tanggal_persetujuan" TIMESTAMP(3),
ADD COLUMN     "tarif_per_jam" DECIMAL(10,2),
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "pengguna" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "presensi" ADD COLUMN     "catatan" TEXT,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "device_id" TEXT,
ADD COLUMN     "durasi_menit" INTEGER,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "leave_quota" (
    "id_quota" SERIAL NOT NULL,
    "id_pengguna" INTEGER NOT NULL,
    "tahun" INTEGER NOT NULL,
    "total_hari" INTEGER NOT NULL DEFAULT 12,
    "hari_terpakai" INTEGER NOT NULL DEFAULT 0,
    "sisa_hari" INTEGER NOT NULL DEFAULT 12,
    "tanggal_reset" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "leave_quota_pkey" PRIMARY KEY ("id_quota")
);

-- CreateIndex
CREATE UNIQUE INDEX "leave_quota_id_pengguna_tahun_key" ON "leave_quota"("id_pengguna", "tahun");

-- CreateIndex
CREATE INDEX "cuti_izin_id_pengguna_status_idx" ON "cuti_izin"("id_pengguna", "status");

-- CreateIndex
CREATE UNIQUE INDEX "lembur_nomor_spkl_key" ON "lembur"("nomor_spkl");

-- CreateIndex
CREATE INDEX "presensi_tanggal_presensi_idx" ON "presensi"("tanggal_presensi");

-- AddForeignKey
ALTER TABLE "cuti_izin" ADD CONSTRAINT "cuti_izin_disetujui_oleh_fkey" FOREIGN KEY ("disetujui_oleh") REFERENCES "pengguna"("id_pengguna") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_quota" ADD CONSTRAINT "leave_quota_id_pengguna_fkey" FOREIGN KEY ("id_pengguna") REFERENCES "pengguna"("id_pengguna") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lembur" ADD CONSTRAINT "lembur_dibuat_oleh_fkey" FOREIGN KEY ("dibuat_oleh") REFERENCES "pengguna"("id_pengguna") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lembur" ADD CONSTRAINT "lembur_disetujui_oleh_fkey" FOREIGN KEY ("disetujui_oleh") REFERENCES "pengguna"("id_pengguna") ON DELETE SET NULL ON UPDATE CASCADE;
