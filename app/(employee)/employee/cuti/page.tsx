"use client";

import LeaveRequestForm from "@/components/LeaveRequestForm";

export default function CutiPage() {
  const dashboardData = {
    historySchedule: [
      { date: "12 Sep 2026", checkin: "08.02", checkout: "17.00", status: "tepat waktu", durasi: "24 Menit" },
      { date: "12 Sep 2026", checkin: "08.02", checkout: "17.00", status: "tepat waktu", durasi: "24 Menit" },
      { date: "12 Sep 2026", checkin: "08.02", checkout: "17.00", status: "tepat waktu", durasi: "24 Menit" },
    ],
  };

  return (
    <main className="flex-1 min-h-screen">
      <header className="top-header">
        <h1 className="page-title">Cuti & Izin</h1>
      </header>

      <div className="content-body">
        <div className="stats-grid">
          <div className="section-card">
            <div className="section-header">
              <h2 className="section-title">Ajukan Cuti/Izin</h2>
            </div>
            <LeaveRequestForm />
          </div>
        </div>

        <div className="stats-grid">
          <div className="section-card">
            <div className="section-header">
              <h2 className="section-title">Riwayat Permohonan</h2>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Status</th>
                  <th>Durasi Telat</th>
                </tr>
              </thead>
              <tbody>
                {dashboardData.historySchedule.map((item, i) => (
                  <tr key={i}>
                    <td>{item.date}</td>
                    <td>{item.checkin}</td>
                    <td>{item.checkout}</td>
                    <td>
                      <span className="status-badge success">Tepat waktu</span>
                    </td>
                    <td>{item.durasi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
