export default function Home() {
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white px-8 py-5 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-800">
          Dashboard
        </h2>
        <p className="text-sm text-slate-500">
          Sistem Manajemen Transaksi Tembakau
        </p>
      </header>

      <div className="p-8">
        <h2 className="mb-6 text-xl font-semibold text-slate-800">
          Menu Utama
        </h2>

        <div className="grid grid-cols-3 gap-6">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800">Penjualan</h3>
            <p className="mt-2 text-sm text-slate-500">
              Kelola transaksi penjualan tembakau.
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800">Pembelian</h3>
            <p className="mt-2 text-sm text-slate-500">
              Kelola transaksi pembelian tembakau.
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800">Laporan</h3>
            <p className="mt-2 text-sm text-slate-500">
              Lihat laporan transaksi dan stok.
            </p>
          </div>
        </div>

        <h2 className="mb-4 mt-8 text-xl font-semibold text-slate-800">
          Ringkasan
        </h2>

        <div className="grid grid-cols-3 gap-6">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Total Penjualan</p>
            <h3 className="mt-2 text-2xl font-bold text-blue-600">Rp 0</h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Total Pembelian</p>
            <h3 className="mt-2 text-2xl font-bold text-slate-800">Rp 0</h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Total Stok Tembakau</p>
            <h3 className="mt-2 text-2xl font-bold text-slate-800">0 kg</h3>
          </div>
        </div>
      </div>
    </div>
  );
}