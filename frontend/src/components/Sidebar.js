import Link from "next/link";

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-slate-900 p-6">
      <h1 className="mb-10 text-xl font-bold text-white">
        Tembakau POS
      </h1>

      <nav className="flex flex-col gap-3">
        <Link href="/" className="rounded-lg p-3 text-slate-300 hover:bg-slate-700">
          Beranda
        </Link>

        <Link href="/penjualan" className="rounded-lg p-3 text-slate-300 hover:bg-slate-700">
          Penjualan
        </Link>

        <Link href="/pembelian" className="rounded-lg p-3 text-slate-300 hover:bg-slate-700">
          Pembelian
        </Link>

        <Link href="/riwayat" className="rounded-lg p-3 text-slate-300 hover:bg-slate-700">
          Riwayat Transaksi
        </Link>

        <Link href="/laporan" className="rounded-lg p-3 text-slate-300 hover:bg-slate-700">
          Laporan
        </Link>

        <Link href="/tembakau" className="rounded-lg p-3 text-slate-300 hover:bg-slate-700">
          Data Tembakau
        </Link>

        <Link href="/pemasok" className="rounded-lg p-3 text-slate-300 hover:bg-slate-700">
          Data Pemasok
        </Link>

        <Link href="/pelanggan" className="rounded-lg p-3 text-slate-300 hover:bg-slate-700">
          Data Pelanggan
        </Link>
      </nav>
    </aside>
  );
}