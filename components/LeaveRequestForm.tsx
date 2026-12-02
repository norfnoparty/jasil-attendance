"use client";

import { useState } from "react";
import { Upload } from "lucide-react";

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon } from "lucide-react"; // sesuaikan dengan nama file di project Anda
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"; // bisa juga named "CalendarPopover" atau sejenisnya

const LEAVE_TYPES = [
    { label: "Izin Sakit", value: "Izin Sakit" },
    { label: "Izin Terlambat", value: "Izin Terlambat" },
    { label: "Izin Pulang Awal", value: "Izin Pulang Awal" },
    { label: "Cuti Tahunan", value: "Cuti Tahunan" },
    { label: "Cuti Khusus", value: "Cuti Khusus" },
];

type leaveType = (typeof LEAVE_TYPES)[number]["value"];

interface LeaveRequestFormProps {
    onSuccess?: () => void;
}

function formatDateYMD(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

export default function LeaveRequestForm({ onSuccess }: LeaveRequestFormProps) {
    const [jenisCutiIzin, setJenisCutiIzin] = useState<leaveType | "">("");
    const [tanggalMulai, setTanggalMulai] = useState<Date | undefined>();
    const [tanggalSelesai, setTanggalSelesai] = useState<Date | undefined>();
    const [alasan, setAlasan] = useState<string>("");
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const isSingleDay =
        jenisCutiIzin === "Izin Terlambat" ||
        jenisCutiIzin === "Izin Pulang Awal";
    const isMedical = jenisCutiIzin === "Izin Sakit";

    function handleSelectStart(date: Date | undefined) {
        setTanggalMulai(date);
        if (isSingleDay && date) {
            setTanggalSelesai(date);
        }
    }

    function handleChangeType(val: string | null) {
        const next = (val as leaveType) ?? "";
        setJenisCutiIzin(next);
        if (
            (next === "Izin Terlambat" || next === "Izin Pulang Awal") &&
            tanggalMulai
        ) {
            setTanggalSelesai(tanggalMulai);
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (!jenisCutiIzin) {
            setError("Jenis permohonan wajib diisi");
            return;
        }
        if (!tanggalMulai) {
            setError("Tanggal mulai wajib diisi");
            return;
        }

        const endDate = isSingleDay ? tanggalMulai : tanggalSelesai;
        if (!endDate) {
            setError("Tanggal selesai wajib diisi");
            return;
        }
        if (endDate < tanggalMulai) {
            setError(
                "Tanggal selesai tidak boleh lebih awal dari tanggal mulai",
            );
            return;
        }
        if (alasan.trim().length < 5) {
            setError("Alasan wajib diisi dan minimal 5 karakter");
            return;
        }
        if (isMedical && !file) {
            setError("Bukti wajib diunggah untuk izin sakit");
            return;
        }

        setLoading(true);
        try {
            let buktiUrl: string | null = null;
            if (file) {
                const formData = new FormData();
                formData.append("file", file);
                const uploadRes = await fetch("/api/upload", {
                    method: "POST",
                    body: formData,
                });
                const uploadData = await uploadRes.json();
                if (!uploadRes.ok) {
                    setError(uploadData.error || "Gagal mengunggah bukti");
                    return;
                }
                buktiUrl = uploadData.url ?? null;
            }

            const res = await fetch("/api/leave/request", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    jenis_cuti_izin: jenisCutiIzin,
                    tanggal_mulai: formatDateYMD(tanggalMulai),
                    tanggal_selesai: formatDateYMD(endDate),
                    alasan: alasan.trim(),
                    bukti_url: buktiUrl,
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || "Gagal mengajukan permohonan");
                return;
            }
            setSuccess("Permohonan cuti/izin berhasil diajukan");
            setJenisCutiIzin("");
            setTanggalMulai(undefined);
            setTanggalSelesai(undefined);
            setAlasan("");
            setFile(null);
            onSuccess?.();
        } catch {
            setError("Terjadi kesalahan saat mengajukan permohonan");
        } finally {
            setLoading(false);
        }

        return (
            <>
                <form onSubmit={handleSubmit} className="w-full">
                    {/* Jenis permohonan */}
                    <div className="form-group">
                        <label className="form-label">Jenis Permohonan</label>
                        <Select>
                            <SelectTrigger className="form-select">
                                <SelectValue placeholder="Pilih Jenis Permohonan" />
                            </SelectTrigger>
                            <SelectContent className="rounded-md p-2 flex-1 from-select">
                                {LEAVE_TYPES.map((item) => (
                                    <SelectItem
                                        key={item.value}
                                        value={item.value}
                                        className="rounded-md"
                                    >
                                        {item.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    {/* Tanggal Mulai */}
                    <div className="form-group">
                        <label className="form-label">
                            {" "}
                            {isSingleDay ? "Tanggal" : "Tanggal Mulai"}
                        </label>
                        <Popover>
                            <PopoverTrigger className="w-full">
                                <Button
                                    type="button"
                                    id="tanggal-mulai"
                                    variant="outline"
                                    className="form-input justify-start text-left font-normal"
                                >
                                    {tanggalMulai ? (
                                        tanggalMulai.toLocaleDateString(
                                            "id-ID",
                                            {
                                                day: "2-digit",
                                                month: "long",
                                                year: "numeric",
                                            },
                                        )
                                    ) : (
                                        <span className="text-muted-foreground">
                                            dd/mm/yyyy
                                        </span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4" />
                                </Button>
                            </PopoverTrigger>

                            <PopoverContent
                                className="w-auto p-0"
                                align="start"
                            >
                                <Calendar
                                    mode="single"
                                    selected={tanggalMulai}
                                    onSelect={setTanggalMulai}
                                    className="rounded-sm"
                                />
                            </PopoverContent>
                        </Popover>
                    </div>
                    {/* Tanggal Selesai */}
                    {!isSingleDay && (
                        <div className="form-group">
                            <label className="form-label">
                                Tanggal Selesai
                            </label>
                            <Popover>
                                <PopoverTrigger className="from-input w-full">
                                    <Button
                                        type="button"
                                        id="tanggal-selesai"
                                        variant="outline"
                                        className="form-input justify-start text-left font-normal"
                                    >
                                        {tanggalSelesai ? (
                                            tanggalSelesai.toLocaleDateString(
                                                "id-ID",
                                                {
                                                    day: "2-digit",
                                                    month: "long",
                                                    year: "numeric",
                                                },
                                            )
                                        ) : (
                                            <span className="text-muted-foreground">
                                                dd/mm/yyyy
                                            </span>
                                        )}
                                        <CalendarIcon className="ml-auto h-4 w-4" />
                                    </Button>
                                </PopoverTrigger>

                                <PopoverContent
                                    className="w-auto p-0"
                                    align="start"
                                >
                                    <Calendar
                                        mode="single"
                                        selected={tanggalSelesai}
                                        onSelect={setTanggalSelesai}
                                        className="rounded-sm"
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>
                    )}

                    {/* Box Keterangan */}
                    <div className="form-group">
                        <label className="form-label">Alasan/Keterangan</label>
                        <textarea
                            className="form-textarea"
                            value={alasan}
                            onChange={(e) => setAlasan(e.target.value)}
                            placeholder="Jelaskan permohonan cuti/izin anda"
                        />
                    </div>
                    {/* Upload File */}
                    <div className="form-group">
                        <label className="form-label">
                            Upload Surat Dokter / Dokumen Pendukung
                            {isMedical && (
                                <span className="text-red-500">*</span>
                            )}
                        </label>
                        <div className="flex-col flex">
                            <label
                                htmlFor="file-upload"
                                className="file-upload"
                            >
                                <Upload className="w-5 h-5 mx-auto" />
                                <p className="text-sm text-zinc-500">
                                    Klik untuk upload atau drag & drop file di
                                    sini
                                </p>
                                <p className="text-[10px] text-zinc-400">
                                    Format: JPG, PNG, PDF (Maks. 5MB)
                                </p>
                                {file && (
                                    <p className="mt-2 text-sm text-zinc-500">
                                        Dipilih: {file.name}
                                    </p>
                                )}
                            </label>
                            <input
                                id="file-upload"
                                type="file"
                                className="hidden"
                                accept=".pdf,.png,.jpg,.jpeg"
                                onChange={(e) =>
                                    setFile(
                                        e.target.files
                                            ? e.target.files[0]
                                            : null,
                                    )
                                }
                            />
                        </div>
                    </div>
                    {error && (
                        <p className="text-red-600 text-sm mt-1">{error}</p>
                    )}
                    {success && (
                        <p className="text-green-600 text-sm mt-1">{success}</p>
                    )}

                    <Button
                        type="submit"
                        disabled={loading}
                        className="btn primary"
                    >
                        {loading ? "Sedang Mengirim..." : "Kirim Permohonan"}
                    </Button>
                </form>
            </>
        );
    }
}
