# PRD Scoops & Sips (Scoops & Ships)

## Deskripsi Aplikasi

**Scoops & Sips** (atau **Scoops & Ships**) adalah aplikasi web pemesanan online dan sistem kasir (POS) berbasis Google Apps Script (GAS) dengan Google Sheets sebagai database untuk kedai es krim dan minuman (*Ice Cream • Coffee • Good Vibes*).

Aplikasi ini melayani dua sisi operasional:
1. **Sisi Customer:** Memudahkan pelanggan melihat katalog menu Es Krim (*Es Potong* & *Es Cemil*) dan Minuman (*Float* & *Coffee/Non-Coffee*), memilih varian rasa dan topping, melakukan pemesanan/checkout, memilih pembayaran (Tunai atau QRIS), serta memantau status dan riwayat pesanan.
2. **Sisi Owner & Kasir:** Menyediakan portal pengelolaan toko untuk memproses pesanan masuk, melayani transaksi langsung di kasir, mengelola menu, rasa, topping, stok, promo, mencetak struk, hingga memantau laporan penjualan dan laporan keuntungan.

### Identitas Toko & Arahan Desain Visual
- **Informasi Toko:** Alamat `Jl. Malikussaleh`, WhatsApp `0851-5113-4375`, Instagram `@scoopssips.id`.
- **Palet Warna & Gaya UI:** Menggunakan tema pastel manis sesuai desain menu fisik (gambar 3, 4, dan 5): latar pastel pink/blush (`#FDECEF`) & cream lembut (`#FFF8F2`) dengan pola kotak-kotak (*gingham*) halus, aksen maroon/burgundy (`#8B2635`), cokelat leleh (`#5C3A2E`), dan lilac/ungu (`#8E6BB8`). Header bergaya *awning* garis maroon-putih atau aksen lelehan cokelat, kartu produk *rounded* dengan label harga berbentuk *pill/badge* (seperti badge `10K`), serta label status *Habis / SOLD* untuk varian yang kosong.

---

## Role Akses

Setiap pengguna yang mengakses fitur transaksi atau pengelolaan wajib melalui proses login yang sesuai:

1. **Customer**
   - Mengakses Beranda, info toko, promo aktif, Menu Es Krim, Menu Minuman, dan Detail Produk.
   - Login/Daftar untuk melakukan Checkout, Pembayaran, memantau Status Pesanan, melihat Riwayat Pesanan, dan mengelola Profil.
2. **Owner**
   - Akses penuh terhadap seluruh area pengelolaan toko: Dashboard ringkasan usaha, kelola menu (Es Krim & Minuman), kelola varian rasa, kelola topping, kelola stok & batas minimum, pantau pesanan masuk & transaksi kasir, riwayat transaksi & cetak struk, kelola promo, data customer, profil admin, serta akses eksklusif **Laporan Penjualan** dan **Laporan Keuntungan**.
3. **Kasir**
   - Akses operasional pelayanan di area pengelolaan yang sama: Dashboard ringkasan transaksi sesuai akses, melihat pilihan produk/rasa/topping/promo (*read-only*), memperbarui stok sesuai transaksi/ketentuan, menerima/menolak dan memproses pesanan masuk, membuat transaksi kasir langsung, konfirmasi pembayaran & ubah status bayar, melihat riwayat transaksi yang dilayani & cetak struk, mengakses data customer untuk pelayanan, serta mengelola profil admin pribadi.
   - **Batasan:** Kasir tidak memiliki akses ke Laporan Keuntungan, pengaturan HPP/biaya operasional, serta tidak dapat menambah/mengedit/menghapus master produk, rasa, topping, maupun promo.

---

## Menu & Fitur Utama

### A. Menu Sisi Customer

#### 1. Beranda
- Menampilkan halaman utama dengan identitas toko Scoops & Sips (`Jl. Malikussaleh`, WA `0851-5113-4375`, IG `@scoopssips.id`).
- Menampilkan daftar produk unggulan.
- Menampilkan daftar promo yang sedang aktif.

#### 2. Menu Es Krim
Menampilkan dua sub-kategori utama beserta daftar menu awal:
- **Es Potong (*Ice Potong Singapore — All Varian 10K*):** Chocolate, Vanilla, Strawberry, Durian, Black Forest, Oreo, Manggo, Red Velvet, Milo, Tiramisu, Matcha, Blueberry, serta varian tambahan lainnya.
- **Es Cemil:**
  - *Varian 15K:* Ice Moreo, Ice Milo Ball, Ice Milo Fills, Ice Coco Rings, Ice Honey Corn, Ice Red Pink Crunch.
  - *Varian 12K:* Ice Lotus Caramelo, Ice Moreo Caramelo, Ice Red Crumble.
  - *Varian 10K:* Ice Rainbow, Ice Cemil.
  - *Varian Mini:* Ice Cemil Mini.

#### 3. Menu Minuman
Menampilkan pilihan minuman lengkap dengan foto dan harga:
- **Minuman Float:** Fanta Float (10K), Cola Float (10K), Milo Float.
- **Coffee & Non-Coffee:** Kopi Gula Aren Ice, Black Coffee Ice, Choco Caramelo, Crunchy Choco Crumb, Vanilla Latte, Taro Latte, Greentea Latte, Salted Caramel Latte, Butterscotch Coffee Latte, Choco Matcha, Matcha Caramel, Dark Choco Moca, Matcha Espreso.

#### 4. Detail Produk
- Menampilkan foto produk, deskripsi, pilihan varian rasa, dan harga.

#### 5. Pilih Rasa
- Customer memilih rasa es krim yang tersedia sebelum memasukkan produk ke keranjang/pesanan.

#### 6. Pilih Topping (Khusus Es Cemil)
- Menampilkan pilihan topping khusus untuk produk kategori **Es Cemil**.
- Harga topping berbayar otomatis ditambahkan ke harga produk dan total pesanan.

#### 7. Checkout
- Customer mengisi/memastikan detail pemesan (nama dan nomor HP).
- Customer memeriksa ulang daftar produk, rasa, topping, jumlah pesanan, serta menerapkan promo aktif (jika ada) sebelum melanjutkan.

#### 8. Pembayaran
- Customer memilih metode pembayaran yang tersedia (**Tunai** atau **QRIS**).
- Menampilkan gambar/kode QRIS toko serta kolom unggah bukti bayar jika memilih QRIS.

#### 9. Status Pesanan
- Customer memantau perkembangan status pesanan secara langsung: *Menunggu Pembayaran*, *Diproses*, *Selesai*, atau *Ditolak*.

#### 10. Riwayat Pesanan
- Menampilkan daftar seluruh transaksi yang pernah dilakukan Customer beserta detail dan statusnya.

#### 11. Profil Customer & Autentikasi
- Login dan registrasi akun Customer.
- Mengelola data akun meliputi nama, nomor HP, dan alamat.

---

### B. Menu Sisi Owner & Kasir

#### 1. Dashboard
- Menampilkan total penjualan, jumlah pesanan, dan jumlah produk terjual.
- Menampilkan daftar peringatan stok produk yang hampir habis.
- Menampilkan grafik penjualan *(Owner melihat seluruh ringkasan usaha; Kasir melihat ringkasan transaksi sesuai akses)*.

#### 2. Kelola Menu Es Krim
- Menambah, mengedit, dan menghapus produk kategori **Es Potong** dan **Es Cemil** *(khusus Owner; Kasir hanya melihat)*.
- Mengunggah foto produk, mengatur nama, subkategori, deskripsi, harga jual, modal/HPP, dan status produk unggulan.

#### 3. Kelola Menu Minuman
- Menambah, mengedit, dan menghapus produk minuman *(khusus Owner; Kasir hanya melihat)*.
- Mengunggah foto minuman, mengatur nama, subkategori, deskripsi, harga jual, modal/HPP, dan status produk unggulan.

#### 4. Kelola Varian Rasa
- Menambah, mengedit, dan menghapus pilihan rasa *(khusus Owner; Kasir hanya melihat)*.
- Mengatur status ketersediaan setiap rasa (Tersedia / Habis).

#### 5. Kelola Topping
- Menambah, mengedit, dan menghapus topping *(khusus Owner; Kasir hanya melihat)*.
- Mengunggah foto topping (opsional), mengatur nama, harga topping, dan status ketersediaan.

#### 6. Kelola Stok
- Melihat jumlah stok produk yang tersedia dan menerima notifikasi ketika stok menipis (`Stok <= Stok_Minimum`).
- Owner mengatur jumlah stok awal dan batas stok minimum; Kasir memperbarui/menyesuaikan stok sesuai transaksi atau ketentuan.

#### 7. Pesanan Masuk
- Melihat daftar pesanan online dari Customer lengkap dengan detail produk, pilihan rasa, dan topping.
- Kasir menerima atau menolak pesanan, serta mengubah status pesanan (*Diproses* atau *Selesai*); Owner memantau seluruh pesanan.

#### 8. Transaksi Kasir (POS)
- Membuat pesanan untuk pembeli yang datang langsung ke toko (*walk-in*).
- Memilih produk, jumlah pembelian, rasa, dan topping (khusus Es Cemil).
- Menghitung total pembayaran otomatis (termasuk promo jika berlaku) dan menyimpan transaksi.

#### 9. Pembayaran
- Memilih metode pembayaran (Tunai, QRIS, atau Transfer).
- Mengonfirmasi pembayaran tunai atau memeriksa bukti pembayaran QRIS/transfer.
- Mengubah status pembayaran menjadi *Lunas* atau *Belum Lunas*.

#### 10. Riwayat Transaksi
- Melihat daftar transaksi online maupun transaksi langsung di toko *(Owner melihat seluruh transaksi; Kasir melihat transaksi yang dilayani)*.
- Mencari/memfilter transaksi berdasarkan tanggal dan melihat detail serta total pembayaran.

#### 11. Cetak Struk
- Menampilkan pratinjau struk berisi detail pembelian, jumlah dan harga setiap produk (termasuk rasa dan topping), diskon, serta total pembayaran.
- Mencetak atau mengunduh struk pembelian.

#### 12. Laporan Penjualan *(Khusus Owner)*
- Melihat ringkasan penjualan harian, mingguan, dan bulanan.
- Melihat daftar produk yang paling laris.
- Mengunduh laporan penjualan (CSV/PDF).

#### 13. Laporan Keuntungan *(Khusus Owner)*
- Mengatur modal/HPP per produk dan mencatat daftar biaya operasional toko.
- Melihat omzet penjualan dan menghitung keuntungan bersih berdasarkan rumus: `Omzet - Total Modal HPP - Biaya Operasional`.

#### 14. Kelola Promo
- Menambah promo baru, mengatur nama promo, tipe dan besaran diskon, tanggal mulai dan tanggal berakhir, serta mengaktifkan atau menonaktifkan promo *(khusus Owner; Kasir hanya melihat promo aktif)*.

#### 15. Data Customer
- Melihat daftar Customer (nama dan nomor HP) serta riwayat pembelian Customer *(Owner mengelola data; Kasir mengakses data yang diperlukan untuk pelayanan)*.

#### 16. Profil Admin
- Mengubah nama Admin, foto profil, email, dan password akun Owner/Kasir yang sedang login.

#### 17. Logout
- Keluar dari sesi akun Owner atau Kasir secara aman dan mengarahkan kembali ke halaman login.

---

## Struktur Data (Google Sheets)

**Sheet: USERS**

| Kolom | Tipe | Keterangan |
|---|---|---|
| User_ID | String | ID unik pengguna (otomatis) |
| Email | String | Email untuk login (unik) |
| Password | String | Password akun |
| Nama | String | Nama lengkap pengguna/admin |
| No_HP | String | Nomor HP pengguna |
| Alamat | String | Alamat Customer |
| Foto_URL | String | URL foto profil |
| Role | String | Role akses (`Owner`, `Kasir`, `Customer`) |
| Status_Aktif | Boolean | Status aktif akun |

**Sheet: PRODUK**

| Kolom | Tipe | Keterangan |
|---|---|---|
| Produk_ID | String | ID unik produk (otomatis) |
| Nama_Produk | String | Nama produk |
| Kategori | String | `Es Potong`, `Es Cemil`, atau `Minuman` |
| Subkategori | String | Contoh: `Varian 10K`, `Varian 12K`, `Varian 15K`, `Mini`, `Float`, `Coffee & Latte` |
| Deskripsi | String | Deskripsi singkat produk |
| Harga_Jual | Number | Harga jual satuan |
| Modal_HPP | Number | Modal/HPP satuan produk |
| Stok | Number | Jumlah stok tersedia |
| Stok_Minimum | Number | Batas minimum untuk peringatan stok menipis |
| Foto_URL | String | URL foto produk |
| Produk_Unggulan | Boolean | Penanda tampil di Beranda |
| Status_Tersedia | Boolean | Status ketersediaan produk |

**Sheet: VARIAN_RASA**

| Kolom | Tipe | Keterangan |
|---|---|---|
| Rasa_ID | String | ID unik varian rasa |
| Nama_Rasa | String | Nama rasa (misal: Chocolate, Vanilla, Matcha) |
| Kategori_Produk | String | Kategori produk yang memakai rasa ini |
| Tersedia | Boolean | Status ketersediaan rasa |

**Sheet: TOPPING**

| Kolom | Tipe | Keterangan |
|---|---|---|
| Topping_ID | String | ID unik topping |
| Nama_Topping | String | Nama topping |
| Harga_Topping | Number | Harga tambahan topping (`0` jika gratis) |
| Foto_URL | String | URL foto topping (opsional) |
| Tersedia | Boolean | Status ketersediaan topping |

**Sheet: PROMO**

| Kolom | Tipe | Keterangan |
|---|---|---|
| Promo_ID | String | ID unik promo |
| Nama_Promo | String | Nama atau judul promo |
| Tipe_Diskon | String | `Persen` atau `Nominal` |
| Nilai_Diskon | Number | Besaran nilai diskon |
| Tanggal_Mulai | Date | Tanggal mulai berlaku promo |
| Tanggal_Berakhir | Date | Tanggal berakhir promo |
| Status_Aktif | Boolean | Status aktif/nonaktif promo |

**Sheet: PESANAN**

| Kolom | Tipe | Keterangan |
|---|---|---|
| Pesanan_ID | String | ID/Nomor pesanan unik (otomatis) |
| Customer_ID | String | Relasi ke `USERS.User_ID` (kosong jika pembeli walk-in tanpa akun) |
| Kasir_ID | String | Relasi ke `USERS.User_ID` (admin/kasir yang memproses) |
| Tanggal_Waktu | Date | Tanggal dan waktu transaksi |
| Tipe_Order | String | `Online` atau `Kasir` |
| Nama_Pemesan | String | Nama pemesan |
| No_HP | String | Nomor HP pemesan |
| Promo_ID | String | Relasi ke `PROMO.Promo_ID` (opsional) |
| Total_Diskon | Number | Total potongan diskon |
| Total_Bayar | Number | Total akhir yang harus dibayar |
| Metode_Pembayaran | String | `Tunai`, `QRIS`, atau `Transfer` |
| Bukti_Bayar_URL | String | URL bukti pembayaran QRIS/Transfer |
| Status_Pembayaran | String | `Belum Lunas` atau `Lunas` |
| Status_Pesanan | String | `Menunggu Pembayaran`, `Diproses`, `Selesai`, atau `Ditolak` |

**Sheet: DETAIL_PESANAN**

| Kolom | Tipe | Keterangan |
|---|---|---|
| Detail_ID | String | ID unik baris detail |
| Pesanan_ID | String | Relasi ke `PESANAN.Pesanan_ID` |
| Produk_ID | String | Relasi ke `PRODUK.Produk_ID` |
| Nama_Produk_Snapshot | String | Nama produk saat transaksi terjadi |
| Rasa_Dipilih | String | Nama rasa yang dipilih |
| Topping_Dipilih | String | Daftar nama topping (khusus Es Cemil) |
| Jumlah | Number | Kuantitas produk yang dipesan |
| Harga_Satuan | Number | Harga produk saat transaksi terjadi |
| Harga_Topping | Number | Total harga topping per porsi |
| Modal_HPP_Snapshot | Number | Modal/HPP produk saat transaksi terjadi |
| Subtotal | Number | `(Harga_Satuan + Harga_Topping) * Jumlah` |

**Sheet: BIAYA_OPERASIONAL**

| Kolom | Tipe | Keterangan |
|---|---|---|
| Biaya_ID | String | ID unik catatan biaya |
| Tanggal | Date | Tanggal pengeluaran biaya operasional |
| Keterangan | String | Deskripsi biaya (listrik, es batu, cup, dll.) |
| Nominal | Number | Jumlah biaya operasional |
| Dicatat_Oleh | String | Relasi ke `USERS.User_ID` (Owner) |

**Sheet: PENGATURAN_TOKO**

| Kolom | Tipe | Keterangan |
|---|---|---|
| Setting_ID | String | ID pengaturan |
| Key | String | Nama kunci (`Nama_Toko`, `Alamat`, `No_WA`, `Instagram`, `QRIS_URL`) |
| Value | String | Nilai konfigurasi toko |

---

## Catatan Khusus & Business Logic

1. **Autentikasi & Hak Akses:**
   - Email tidak boleh duplikat di sheet `USERS`.
   - Pengguna dengan `Status_Aktif = false` tidak dapat login.
   - Pembatasan akses role divalidasi di sisi server GAS: fungsi CRUD master data (`PRODUK`, `VARIAN_RASA`, `TOPPING`, `PROMO`), `BIAYA_OPERASIONAL`, serta `Laporan Penjualan` dan `Laporan Keuntungan` hanya dapat dijalankan oleh role `Owner`.
2. **Aturan Pemilihan Rasa & Topping:**
   - Produk kategori Es Krim wajib memilih varian rasa yang berstatus `Tersedia = true` sebelum dimasukkan ke pesanan.
   - Pilihan topping **hanya aktif** untuk produk berkategori `Es Cemil`. Jika memilih topping berbayar, `Harga_Topping` dijumlahkan ke harga satuan sebelum dikalikan `Jumlah`.
3. **Validasi & Pembaruan Stok Otomatis:**
   - Pesanan atau transaksi kasir tidak dapat diproses jika `Stok < Jumlah` atau produk berstatus `Status_Tersedia = false`.
   - Produk atau rasa dengan stok `0` atau tidak tersedia otomatis tampil dengan label **Habis / SOLD** dan tidak dapat dipilih.
   - Stok pada sheet `PRODUK` otomatis berkurang saat transaksi kasir disimpan atau pesanan online diterima/diproses. Jika pesanan online ditolak atau dibatalkan setelah stok sempat dikurangi, stok dikembalikan.
   - Produk dengan `Stok <= Stok_Minimum` otomatis tampil pada notifikasi stok menipis di Dashboard Owner dan Kasir.
4. **Validasi Promo:**
   - Promo hanya bisa diterapkan apabila `Status_Aktif = true` dan tanggal transaksi berada di antara `Tanggal_Mulai` dan `Tanggal_Berakhir`.
   - Total diskon tidak boleh melebihi total harga pesanan.
5. **Integritas Data Transaksi & Perhitungan Keuntungan:**
   - Produk, rasa, atau topping yang sudah memiliki riwayat di `DETAIL_PESANAN` disarankan dinonaktifkan (`Status_Tersedia = false`) ketimbang dihapus permanen agar riwayat transaksi tetap utuh.
   - `DETAIL_PESANAN` menyimpan *snapshot* `Harga_Satuan`, `Harga_Topping`, dan `Modal_HPP_Snapshot` saat transaksi berlangsung, sehingga perubahan harga atau HPP di masa depan tidak merusak laporan penjualan dan keuntungan historis.
   - Perhitungan **Laporan Keuntungan** pada rentang tanggal terpilih:
     - `Omzet` = jumlah `Total_Bayar` dari pesanan berstatus `Lunas` dan tidak `Ditolak`.
     - `Total Modal HPP` = jumlah (`Modal_HPP_Snapshot * Jumlah`) dari detail pesanan yang sah.
     - `Keuntungan Bersih` = `Omzet - Total Modal HPP - Total Biaya Operasional` pada periode tersebut.
6. **Alur Status Pesanan & Pembayaran:**
   - Pesanan online baru dimulai dengan status `Menunggu Pembayaran` (atau `Belum Lunas` untuk pembayaran tunai di tempat/ambil langsung) dan baru masuk tahap `Diproses` setelah diverifikasi Kasir.
   - Transaksi kasir langsung di toko dengan konfirmasi pembayaran tunai/QRIS yang valid langsung berstatus `Lunas` dan dapat langsung dicetak struknya.
