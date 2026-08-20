"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";

interface Machine {
  id: string;
  code: string;
  name: string | null;
  active: boolean;
}

export default function AdminMachinesPage() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/machines?all=1");
    setMachines(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!code.trim()) {
      setError("Kode mesin wajib diisi.");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/machines", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, name }),
    });
    setSaving(false);
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Gagal menambah mesin.");
      return;
    }
    setCode("");
    setName("");
    load();
  }

  async function toggleActive(m: Machine) {
    await fetch(`/api/machines/${m.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: m.code, name: m.name, active: !m.active }),
    });
    load();
  }

  async function handleDelete(m: Machine) {
    if (
      !confirm(
        `Hapus mesin ${m.code}? Seluruh riwayat pencatatan & status mesin ini akan ikut terhapus permanen. Pertimbangkan menonaktifkan saja jika hanya ingin menyembunyikannya.`
      )
    )
      return;
    await fetch(`/api/machines/${m.id}`, { method: "DELETE" });
    load();
  }

  async function handleRename(m: Machine) {
    const newCode = prompt("Kode mesin baru:", m.code);
    if (!newCode || newCode === m.code) return;
    const res = await fetch(`/api/machines/${m.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: newCode, name: m.name, active: m.active }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      alert(d.error || "Gagal mengubah kode mesin.");
    }
    load();
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <p className="label-tag mb-1">Admin</p>
        <h1 className="font-display uppercase text-2xl tracking-wide mb-6">Kelola Daftar Mesin</h1>

        <form onSubmit={handleAdd} className="panel p-5 mb-8 flex flex-wrap items-end gap-4">
          <div>
            <label className="label-tag block mb-1">Kode Mesin</label>
            <input
              className="panel-inset px-3 py-2 rounded-sm text-sm w-40"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="MC 40"
            />
          </div>
          <div>
            <label className="label-tag block mb-1">Keterangan (opsional)</label>
            <input
              className="panel-inset px-3 py-2 rounded-sm text-sm w-64"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="contoh: CNC Milling"
            />
          </div>
          <button disabled={saving} className="btn-primary px-6 py-2 rounded-sm text-sm font-display uppercase tracking-wide">
            {saving ? "Menyimpan..." : "Tambah Mesin"}
          </button>
          {error && <span className="text-mpi-red-bright text-sm">{error}</span>}
        </form>

        <div className="panel p-4 overflow-x-auto">
          <table className="data-table w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="px-3 py-2 text-left">Kode</th>
                <th className="px-3 py-2 text-left">Keterangan</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {machines.map((m) => (
                <tr key={m.id}>
                  <td className="px-3 py-2 data-num">{m.code}</td>
                  <td className="px-3 py-2 text-mpi-ash">{m.name || "-"}</td>
                  <td className="px-3 py-2">
                    <span className={m.active ? "text-mpi-green" : "text-mpi-ash"}>
                      {m.active ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    <button onClick={() => handleRename(m)} className="text-xs btn-secondary px-2 py-1 rounded-sm mr-2">
                      Ubah Kode
                    </button>
                    <button onClick={() => toggleActive(m)} className="text-xs btn-secondary px-2 py-1 rounded-sm mr-2">
                      {m.active ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                    <button onClick={() => handleDelete(m)} className="text-xs btn-primary px-2 py-1 rounded-sm">
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
