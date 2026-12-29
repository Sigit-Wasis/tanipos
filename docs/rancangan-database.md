# RANCANGAN DATABASE
## Sistem Manajemen Transaksi Tembakau (Tembakau POS)

### 1. Tujuan

Database digunakan untuk menyimpan dan mengelola data pegawai, pemasok, pelanggan, jenis tembakau, transaksi pembelian, transaksi penjualan, persediaan, riwayat perubahan stok, serta riwayat harga jual tembakau.

### 2. Daftar Entitas

| No | Entitas | Fungsi |
|---|---|---|
| 1 | users | Menyimpan data pegawai yang menggunakan sistem |
| 2 | suppliers | Menyimpan data pemasok tembakau |
| 3 | customers | Menyimpan data pelanggan |
| 4 | tobaccos | Menyimpan data jenis tembakau |
| 5 | purchases | Menyimpan data utama transaksi pembelian |
| 6 | purchase_details | Menyimpan rincian setiap jenis tembakau yang dibeli |
| 7 | sales | Menyimpan data utama transaksi penjualan |
| 8 | sale_details | Menyimpan rincian setiap jenis tembakau yang dijual |
| 9 | stocks | Menyimpan jumlah persediaan terkini |
| 10 | stock_movements | Menyimpan riwayat perubahan stok |
| 11 | tobacco_prices | Menyimpan riwayat harga jual tembakau |

### 3. Aturan Pengelolaan Database

1. Setiap pegawai memiliki akun pengguna masing-masing.
2. Transaksi pembelian harus terhubung dengan data pemasok.
3. Transaksi penjualan dapat dilakukan tanpa data pelanggan.
4. Satu transaksi dapat memiliki beberapa rincian jenis tembakau.
5. Pembelian secara otomatis menambah stok.
6. Penjualan secara otomatis mengurangi stok.
7. Sistem tidak mengizinkan penjualan melebihi stok tersedia.
8. Produk tetap ditampilkan meskipun stoknya habis.
9. Setiap perubahan stok dicatat dalam riwayat pergerakan stok.
10. Harga jual ditetapkan oleh pengelola dan perubahan harga tidak mengubah riwayat transaksi sebelumnya.
11. Transaksi yang dibatalkan tetap disimpan dalam riwayat dan perubahan stoknya harus dibalik.
12. Data pemasok dan pelanggan yang tidak digunakan dapat dinonaktifkan tanpa menghapus riwayat transaksi.

### 4. Relasi Antarentitas

- Satu pengguna dapat mencatat banyak transaksi pembelian.
- Satu pengguna dapat mencatat banyak transaksi penjualan.
- Satu pemasok dapat memiliki banyak transaksi pembelian.
- Satu pelanggan dapat memiliki banyak transaksi penjualan.
- Satu transaksi pembelian dapat memiliki banyak detail pembelian.
- Satu transaksi penjualan dapat memiliki banyak detail penjualan.
- Satu jenis tembakau dapat muncul dalam banyak detail pembelian dan penjualan.
- Satu jenis tembakau memiliki satu data stok terkini.
- Satu jenis tembakau dapat memiliki banyak riwayat perubahan stok.
- Satu jenis tembakau dapat memiliki banyak riwayat harga jual.

### 5. Catatan

Rancangan database ini merupakan rancangan awal yang disusun berdasarkan pembahasan kebutuhan sistem dan akan disesuaikan kembali dengan proses bisnis pada BPMN serta arahan PIC PT Microdata Indonesia.