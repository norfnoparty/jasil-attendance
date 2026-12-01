import { format } from 'date-fns';
import { redirect } from 'next/navigation';
import { getDashboardData } from '@/lib/dashboard';

export default async function DashboardPage() {
  const data = await getDashboardData();

  if ('error' in data) {
    if (data.error === 'Unauthorized') redirect('/login');
    return (
      <main className="flex-1 min-h-screen">
        <div className="content-body">
          <div className="stat-card" style={{ textAlign: 'center', padding: '4rem' }}>
            Data user tidak ditemukan
          </div>
        </div>
      </main>
    );
  }

  const todayRecord = data.todayRecord;
  const jamMasuk = todayRecord?.jamMasuk?.toISOString().slice(11, 16) ?? '--:--';
  const jamKeluar = todayRecord?.jamKeluar?.toISOString().slice(11, 16) ?? '--:--';
  const status = todayRecord?.status ?? 'BELUM ABSEN';

  const lateMinutes = todayRecord && status === 'TERLAMBAT'
    ? hitungLateMinutes(jamMasuk, data.shift.jamMasuk, data.shift.toleransiMenit)
    : 0;

  const sisaCuti = data.leaveQuota?.sisaHari ?? 0;
  const totalCuti = data.leaveQuota?.totalHari ?? 12;
  const usedPercent = totalCuti > 0 ? Math.min(100, Math.max(0, (1 - sisaCuti / totalCuti) * 100)) : 0;

  return (
    <>
      <main className="flex-1 min-h-screen">
        <header className="top-header">
          <h1 className="page-title">Dashboard</h1>
        </header>

        <div className="content-body">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-header"><span className="stat-label">Clock In Hari Ini</span></div>
              <div className="stat-value">{jamMasuk}</div>
              {['HADIR', 'TERLAMBAT', 'TIDAK_HADIR', 'CUTI_IZIN'].includes(status) && (
                <div className={`status-badge ${status === 'HADIR' ? 'success' : status === 'TERLAMBAT' ? 'warning' : status === 'TIDAK_HADIR' ? 'danger' : 'default'}`}>{status === 'TERLAMBAT' ? `Terlambat ${lateMinutes} menit` : status}</div>
              )}
            </div>

            <div className="stat-card">
              <div className="stat-header"><span className="stat-label">Clock Out Hari Ini</span></div>
              <div className="stat-value">{jamKeluar}</div>
              {['TANPA_CLOCK_OUT', 'PULANG_CEPAT'].includes(status) ? (
                <div className="status-badge warning">{status}</div>
              ) : jamKeluar === '--:--' ? (
                <div className="status-badge warning">Belum Clock Out</div>
              ) : (
                <div className="status-badge success">Sudah Clock Out</div>
              )}
            </div>

            <div className="stat-card">
              <div className="stat-header"><span className="stat-label">Sisa Kuota Cuti Tahunan</span></div>
              <div className="quota-value">{sisaCuti} / {totalCuti} Hari</div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${usedPercent}%` }}></div>
              </div>
            </div>
          </div>

          <div className="section-card">
            <div className="section-header"><h2 className="section-title">Jadwal Lembur Bulan Ini</h2></div>
            <table className="data-table">
              <thead><tr><th>Tanggal</th><th>Jam</th><th>Keterangan</th><th>Status</th></tr></thead>
              <tbody>
                {data.overtime.length > 0 ? data.overtime.map(o => (
                  <tr key={o.id}>
                    <td>{format(new Date(o.tanggalLembur), 'dd MMM')}</td>
                    <td>{o.jamMulai?.toISOString().slice(11, 16) ?? '--:--'} - {o.jamSelesai?.toISOString().slice(11, 16) ?? '--:--'}</td>
                    <td>{o.deskripsi}</td>
                    <td><span className={`status-badge ${o.status.toLowerCase()}`}>{o.status}</span></td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="text-center">Tidak ada jadwal lembur</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </>
  );
}

function hitungLateMinutes(jamMasuk: string, shiftMasuk: string, toleransi: number): number {
  const [h, m] = jamMasuk.split(':').map(Number);
  const [sh, sm] = shiftMasuk.split(':').map(Number);
  return Math.max(0, h * 60 + m - (sh * 60 + sm) - toleransi);
}