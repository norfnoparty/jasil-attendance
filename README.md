# Jasil Attendance

Sistem informasi absensi dan manajemen kehadiran karyawan berbasis web yang terintegrasi secara *real-time* dengan mesin absensi biometrik melalui protokol **ADMS (Automatic Data Master Server)**.

---

## Fitur Utama

### 1. Autentikasi & Keamanan
* **Role-Based Access Control (RBAC):** Pembagian hak akses otomatis untuk tiga peran pengguna (`EMPLOYEE`, `HRD`, dan `MANAGER`) menggunakan Next.js Middleware.
* **Stateless Session:** Autentikasi aman berbasis JSON Web Token (`jose`) yang disimpan pada *HTTP-only cookies* serta enkripsi kata sandi menggunakan `bcrypt`.
* **API Rate Limiting:** Proteksi terhadap serangan *brute-force* dan *spam* pada *endpoint* autentikasi menggunakan Upstash Redis.

### 2. Integrasi Perangkat Keras (ADMS Push Protocol)
* **Sinkronisasi Otomatis:** Menerima *push log* kehadiran langsung dari mesin biometrik (ZKTeco / Magic MP340) ke *endpoint* `/api/iclock/cdata` tanpa penarikan data manual.
* **Kalkulasi Keterlambatan:** Pencocokan otomatis antara jam *scan* mesin dengan jadwal *shift* dan toleransi keterlambatan masing-masing karyawan.

### 3. Manajemen Kehadiran, Cuti & Lembur
* **Dashboard Karyawan (`EMPLOYEE`):** Pemantauan riwayat presensi harian, pengajuan cuti/izin (dilengkapi unggahan surat dokter/dokumen pendukung), serta pengajuan lembur.
* **Dashboard Manajemen (`HRD` & `MANAGER`):** Rekapitulasi kehadiran lintas departemen serta alur persetujuan (*approval*) pengajuan cuti, izin, dan lembur.

---

## Tech Stack

| Kategori | Teknologi |
| :--- | :--- |
| **Framework** | Next.js (App Router), TypeScript |
| **Styling & UI** | Tailwind CSS, Shadcn UI, Lucide React, Sonner |
| **Data Fetching** | SWR, date-fns |
| **Database & ORM** | PostgreSQL (Supabase), Prisma ORM |
| **Auth & Security** | `jose` (JWT), `bcrypt`, Upstash Redis (`@upstash/ratelimit`) |
| **Hardware Protocol** | ZKTeco / Magic MP340 ADMS Push |
