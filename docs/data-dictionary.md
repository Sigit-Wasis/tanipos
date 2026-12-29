# DATA DICTIONARY
## Sistem Manajemen Transaksi Tembakau (Tembakau POS)

## 1. Tabel Users

Tabel users digunakan untuk menyimpan data pegawai yang menggunakan sistem.

| Nama Kolom | Tipe Data | Keterangan |
|---|---|---|
| user_id | INT | ID unik pengguna (Primary Key) |
| name | VARCHAR(100) | Nama pegawai |
| username | VARCHAR(50) | Nama akun untuk login |
| password | VARCHAR(255) | Password dalam bentuk hash |
| role | VARCHAR(30) | Peran pengguna dalam sistem |

Catatan: Pembagian role dan hak akses masih perlu dikonfirmasi kepada PIC.

## 2. Tabel Suppliers

Tabel suppliers digunakan untuk menyimpan data pemasok tembakau yang bekerja sama dengan perusahaan.

| Nama Kolom | Tipe Data | Keterangan |
|---|---|---|
| supplier_id | INT | ID unik pemasok (Primary Key) |
| name | VARCHAR(100) | Nama pemasok |
| phone | VARCHAR(20) | Nomor telepon pemasok |
| address | TEXT | Alamat pemasok |
| is_active | BOOLEAN | Status aktif atau nonaktif pemasok |

Catatan:
- Nomor telepon dan alamat bersifat opsional.
- Pegawai dapat menambahkan dan mengubah data pemasok.
- Data pemasok yang tidak digunakan diubah menjadi nonaktif, bukan dihapus permanen.
- Pemasok nonaktif tidak dapat dipilih untuk transaksi baru.

## 3. Tabel Customers

Tabel customers digunakan untuk menyimpan data pelanggan yang terdaftar dalam sistem.

| Nama Kolom | Tipe Data | Keterangan |
|---|---|---|
| customer_id | INT | ID unik pelanggan (Primary Key) |
| name | VARCHAR(100) | Nama pelanggan |
| phone | VARCHAR(20) | Nomor telepon pelanggan |
| address | TEXT | Alamat pelanggan |
| is_active | BOOLEAN | Status aktif atau nonaktif pelanggan |

Catatan:
- Nomor telepon dan alamat bersifat opsional.
- Transaksi penjualan tetap dapat dilakukan tanpa data pelanggan.
- Pegawai dapat menambahkan dan mengubah data pelanggan.
- Data pelanggan yang tidak digunakan diubah menjadi nonaktif, bukan dihapus permanen.
- Pelanggan nonaktif tidak dapat dipilih untuk transaksi baru.

## 4. Tabel Tobaccos

Tabel tobaccos digunakan untuk menyimpan informasi jenis tembakau yang dikelola dalam sistem.

| Nama Kolom | Tipe Data | Keterangan |
|---|---|---|
| tobacco_id | INT | ID unik tembakau (Primary Key) |
| name | VARCHAR(100) | Nama atau jenis tembakau |
| description | TEXT | Deskripsi atau keterangan tembakau |
| unit | VARCHAR(20) | Satuan tembakau, misalnya kg |

## 5. Tabel Purchases

Tabel purchases digunakan untuk menyimpan data utama transaksi pembelian tembakau dari pemasok.

| Nama Kolom | Tipe Data | Keterangan |
|---|---|---|
| purchase_id | INT | ID unik transaksi pembelian (Primary Key) |
| supplier_id | INT | ID pemasok (Foreign Key) |
| user_id | INT | ID pegawai yang mencatat transaksi (Foreign Key) |
| purchase_date | DATE | Tanggal transaksi pembelian |
| total_amount | DECIMAL(15,2) | Total keseluruhan harga pembelian |
| status | VARCHAR(20) | Status transaksi, misalnya completed atau cancelled |
| cancelled_at | TIMESTAMP | Waktu pembatalan transaksi |
| cancelled_by | INT | ID pegawai yang membatalkan transaksi (Foreign Key) |

Catatan:
- Setiap transaksi pembelian harus terhubung dengan pemasok.
- Pembelian yang berhasil akan menambah stok tembakau.
- Transaksi yang dibatalkan tetap tersimpan dalam riwayat.
- Pembatalan pembelian mengembalikan perubahan stok yang sebelumnya terjadi.

## 6. Tabel Purchase Details

Tabel purchase_details digunakan untuk menyimpan rincian setiap jenis tembakau dalam transaksi pembelian.

| Nama Kolom | Tipe Data | Keterangan |
|---|---|---|
| detail_id | INT | ID unik rincian pembelian (Primary Key) |
| purchase_id | INT | ID transaksi pembelian (Foreign Key) |
| tobacco_id | INT | ID jenis tembakau yang dibeli (Foreign Key) |
| quantity | DECIMAL(12,2) | Jumlah tembakau yang dibeli |
| unit_price | DECIMAL(15,2) | Harga pembelian per satuan |

Catatan: Satu transaksi pembelian dapat berisi beberapa jenis tembakau dengan harga pembelian yang berbeda.

## 7. Tabel Sales

Tabel sales digunakan untuk menyimpan data utama transaksi penjualan tembakau.

| Nama Kolom | Tipe Data | Keterangan |
|---|---|---|
| sale_id | INT | ID unik transaksi penjualan (Primary Key) |
| customer_id | INT | ID pelanggan (Foreign Key, opsional) |
| user_id | INT | ID pegawai yang mencatat transaksi (Foreign Key) |
| sale_date | DATE | Tanggal transaksi penjualan |
| total_amount | DECIMAL(15,2) | Total keseluruhan harga penjualan |
| status | VARCHAR(20) | Status transaksi, misalnya completed atau cancelled |
| cancelled_at | TIMESTAMP | Waktu pembatalan transaksi |
| cancelled_by | INT | ID pegawai yang membatalkan transaksi (Foreign Key) |

Catatan:
- customer_id boleh kosong jika pelanggan tidak terdaftar.
- Penjualan yang berhasil akan mengurangi stok tembakau.
- Transaksi yang dibatalkan tetap tersimpan dalam riwayat.
- Pembatalan penjualan mengembalikan stok yang sebelumnya berkurang.

## 8. Tabel Sale Details

Tabel sale_details digunakan untuk menyimpan rincian setiap jenis tembakau dalam transaksi penjualan.

| Nama Kolom | Tipe Data | Keterangan |
|---|---|---|
| detail_id | INT | ID unik rincian penjualan (Primary Key) |
| sale_id | INT | ID transaksi penjualan (Foreign Key) |
| tobacco_id | INT | ID jenis tembakau yang dijual (Foreign Key) |
| quantity | DECIMAL(12,2) | Jumlah tembakau yang dijual |
| unit_price | DECIMAL(15,2) | Harga jual per satuan |

Catatan:
- Harga jual mengikuti harga yang ditetapkan pengelola pada saat transaksi berlangsung.
- Harga disimpan sebagai riwayat transaksi sehingga perubahan harga berikutnya tidak mengubah transaksi sebelumnya.
- Jumlah penjualan tidak boleh melebihi stok yang tersedia.

## 9. Tabel Stocks

Tabel stocks digunakan untuk menyimpan jumlah persediaan terkini dari setiap jenis tembakau.

| Nama Kolom | Tipe Data | Keterangan |
|---|---|---|
| stock_id | INT | ID unik data stok (Primary Key) |
| tobacco_id | INT | ID jenis tembakau (Foreign Key) |
| quantity | DECIMAL(12,2) | Jumlah stok yang tersedia |

Catatan:
- Pembelian akan menambah jumlah stok secara otomatis.
- Penjualan akan mengurangi jumlah stok secara otomatis.
- Stok tidak boleh bernilai negatif.
- Produk tetap ditampilkan meskipun stok berjumlah 0.
- Perubahan stok dicatat dalam tabel stock_movements.

## 10. Tabel Stock Movements

Tabel stock_movements digunakan untuk mencatat riwayat perubahan stok tembakau akibat transaksi pembelian dan penjualan.

| Nama Kolom | Tipe Data | Keterangan |
|---|---|---|
| movement_id | INT | ID unik riwayat stok (Primary Key) |
| tobacco_id | INT | ID jenis tembakau (Foreign Key) |
| movement_type | VARCHAR(10) | Jenis perubahan stok, yaitu masuk atau keluar |
| quantity | DECIMAL(12,2) | Jumlah stok yang bertambah atau berkurang |
| purchase_detail_id | INT | ID rincian pembelian (Foreign Key, opsional) |
| sale_detail_id | INT | ID rincian penjualan (Foreign Key, opsional) |
| created_at | TIMESTAMP | Waktu terjadinya perubahan stok |

Catatan:
- Pembelian menghasilkan riwayat stok masuk.
- Penjualan menghasilkan riwayat stok keluar.
- Setiap perubahan stok harus terhubung dengan transaksi terkait.
- Pembatalan transaksi juga harus menghasilkan catatan perubahan stok pembalik.
- Satu catatan pergerakan stok hanya boleh terhubung dengan satu sumber transaksi.

## 11. Tabel Tobacco Prices

Tabel tobacco_prices digunakan untuk menyimpan informasi harga jual setiap jenis tembakau yang ditetapkan oleh pengelola.

| Nama Kolom | Tipe Data | Keterangan |
|---|---|---|
| price_id | INT | ID unik data harga (Primary Key) |
| tobacco_id | INT | ID jenis tembakau (Foreign Key) |
| selling_price | DECIMAL(15,2) | Harga jual per satuan |
| effective_from | TIMESTAMP | Waktu mulai berlakunya harga |
| effective_to | TIMESTAMP | Waktu berakhirnya harga (opsional) |
| set_by_user_id | INT | ID pengguna yang menetapkan harga (Foreign Key) |

Catatan:
- Harga jual ditentukan oleh pengelola.
- Perubahan harga tidak mengubah riwayat transaksi penjualan sebelumnya.
- Harga terbaru digunakan untuk transaksi berikutnya.
- Riwayat perubahan harga tetap disimpan dalam sistem.