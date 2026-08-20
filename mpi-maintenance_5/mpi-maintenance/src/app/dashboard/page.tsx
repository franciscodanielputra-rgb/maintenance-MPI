"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";

interface StatusItem {
  id: string;
  code: string;
  status: "NORMAL" | "BERMASALAH";
  problem: string | null;
  reportedDate: string | null;
}

interface DashboardData {
  totalMachines: number;
  bermasalahCount: number;
  weeklyCoolant: number;
  weeklySlideway: number;
  statusGrid: StatusItem[];
  latestRecords: any[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <p className="label-tag mb-1">Ringkasan Sistem</p>
            <h1 className="font-display uppercase text-2xl tracking-wide">Dashboard</h1>
          </div>
        </div>

        {loading || !data ? (
          <p className="text-mpi-ash">Memuat data...</p>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <SummaryCard label="Total Mesin" value={data.totalMachines} unit="unit" />
              <SummaryCard
                label="Mesin Bermasalah"
                value={data.bermasalahCount}
                unit="unit"
                accent={data.bermasalahCount > 0 ? "red" : "green"}
              />
              <SummaryCard label="Coolant Minggu Ini" value={data.weeklyCoolant.toFixed(1)} unit="liter" />
              <SummaryCard label="Slideway Minggu Ini" value={data.weeklySlideway.toFixed(1)} unit="liter" />
            </div>

            <section className="panel p-5 mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display uppercase tracking-wide text-sm text-mpi-ash">
                  Panel Indikator Status Mesin
                </h2>
                <div className="flex items-center gap-4 text-xs text-mpi-ash">
                  <span className="flex items-center gap-1.5">
                    <span className="led led-green" /> Normal
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="led led-red" /> Bermasalah
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-9 gap-3">
                {data.statusGrid.map((m) => (
                  <Link
                    href="/machines"
                    key={m.id}
                    className="panel-inset flex flex-col items-center justify-center py-3 rounded-sm hover:border-mpi-red/60 border border-transparent transition"
                    title={m.problem || "Normal"}
                  >
                    <span className={`led ${m.status === "NORMAL" ? "led-green" : "led-red"} mb-2`} />
                    <span className="data-num text-xs">{m.code}</span>
                  </Link>
                ))}
              </div>
            </section>

            <section className="panel p-5">
              <h2 className="font-display uppercase tracking-wide text-sm text-mpi-ash mb-4">
                Pencatatan Terbaru
              </h2>
              <div className="overflow-x-auto">
                <table className="data-table w-full text-sm border-collapse">
                  <thead>
                    <tr>
                      <th className="px-3 py-2 text-left">Tanggal</th>
                      <th className="px-3 py-2 text-left">No MC</th>
                      <th className="px-3 py-2 text-right">Coolant (L)</th>
                      <th className="px-3 py-2 text-right">Slideway (L)</th>
                      <th className="px-3 py-2 text-left">Catatan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.latestRecords.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-3 py-4 text-center text-mpi-ash">
                          Belum ada pencatatan.
                        </td>
                      </tr>
                    )}
                    {data.latestRecords.map((r) => (
                      <tr key={r.id}>
                        <td className="px-3 py-2 data-num">{r.date.slice(0, 10)}</td>
                        <td className="px-3 py-2 data-num">{r.machine.code}</td>
                        <td className="px-3 py-2 text-right data-num">{r.coolantLiter}</td>
                        <td className="px-3 py-2 text-right data-num">{r.slidewayLiter}</td>
                        <td className="px-3 py-2 text-mpi-ash">{r.notes || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  unit,
  accent,
}: {
  label: string;
  value: string | number;
  unit: string;
  accent?: "red" | "green";
}) {
  return (
    <div className="panel p-5">
      <p className="label-tag mb-2">{label}</p>
      <p
        className={`data-num text-3xl font-semibold ${
          accent === "red" ? "text-mpi-red-bright" : accent === "green" ? "text-mpi-green" : "text-mpi-paper"
        }`}
      >
        {value}
        <span className="text-sm text-mpi-ash ml-1 font-body">{unit}</span>
      </p>
    </div>
  );
}
