/**
 * SCOOPS & SIPS (SCOOPS & SHIPS) - DATABASE SETUP
 * Container-Bound Google Apps Script
 * Jalankan fungsi setupDatabase() satu kali dari editor Apps Script.
 */

function setupDatabase() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var schemas = [
    {
      name: 'USERS',
      headers: ['User_ID', 'Email', 'Password', 'Nama', 'No_HP', 'Alamat', 'Foto_URL', 'Role', 'Status_Aktif']
    },
    {
      name: 'PRODUK',
      headers: ['Produk_ID', 'Nama_Produk', 'Kategori', 'Subkategori', 'Deskripsi', 'Harga_Jual', 'Modal_HPP', 'Stok', 'Stok_Minimum', 'Foto_URL', 'Produk_Unggulan', 'Status_Tersedia']
    },
    {
      name: 'VARIAN_RASA',
      headers: ['Rasa_ID', 'Nama_Rasa', 'Kategori_Produk', 'Tersedia']
    },
    {
      name: 'TOPPING',
      headers: ['Topping_ID', 'Nama_Topping', 'Harga_Topping', 'Foto_URL', 'Tersedia']
    },
    {
      name: 'PROMO',
      headers: ['Promo_ID', 'Nama_Promo', 'Tipe_Diskon', 'Nilai_Diskon', 'Tanggal_Mulai', 'Tanggal_Berakhir', 'Status_Aktif']
    },
    {
      name: 'PESANAN',
      headers: ['Pesanan_ID', 'Customer_ID', 'Kasir_ID', 'Tanggal_Waktu', 'Tipe_Order', 'Nama_Pemesan', 'No_HP', 'Promo_ID', 'Total_Diskon', 'Total_Bayar', 'Metode_Pembayaran', 'Bukti_Bayar_URL', 'Status_Pembayaran', 'Status_Pesanan']
    },
    {
      name: 'DETAIL_PESANAN',
      headers: ['Detail_ID', 'Pesanan_ID', 'Produk_ID', 'Nama_Produk_Snapshot', 'Rasa_Dipilih', 'Topping_Dipilih', 'Jumlah', 'Harga_Satuan', 'Harga_Topping', 'Modal_HPP_Snapshot', 'Subtotal']
    },
    {
      name: 'BIAYA_OPERASIONAL',
      headers: ['Biaya_ID', 'Tanggal', 'Keterangan', 'Nominal', 'Dicatat_Oleh']
    },
    {
      name: 'PENGATURAN_TOKO',
      headers: ['Setting_ID', 'Key', 'Value']
    }
  ];

  for (var i = 0; i < schemas.length; i++) {
    var schema = schemas[i];
    var sheetName = schema.name;
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.getRange(1, 1, 1, schema.headers.length).setValues([schema.headers]);
      sheet.getRange(1, 1, 1, schema.headers.length).setFontWeight('bold').setBackground('#8B2635').setFontColor('#FFFFFF');
      sheet.setFrozenRows(1);
    } else if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, schema.headers.length).setValues([schema.headers]);
      sheet.getRange(1, 1, 1, schema.headers.length).setFontWeight('bold').setBackground('#8B2635').setFontColor('#FFFFFF');
      sheet.setFrozenRows(1);
    }
    Logger.log('Sheet ' + sheetName + ' berhasil dibuat / diverifikasi');
  }

  seedInitialData_(ss);
  SpreadsheetApp.flush();
  Logger.log('Setup database Scoops & Sips selesai.');
}

function seedInitialData_(ss) {
  // 1. Seed USERS
  var userSheet = ss.getSheetByName('USERS');
  if (userSheet.getLastRow() <= 1) {
    var usersData = [
      ['USR-001', 'admin', 'das12345', 'Raka Wijaya (Owner)', '085151134375', 'Jl. Malikussaleh No. 12', '', 'Owner', true],
      ['USR-002', 'kasir', 'das12345', 'Sari Melati (Kasir)', '085260001122', 'Jl. Malikussaleh No. 14', '', 'Kasir', true],
      ['USR-003', 'customer', 'das12345', 'Nadia Putri', '081234567890', 'Jl. Merdeka Barat No. 8', '', 'Customer', true],
      ['USR-004', 'bima@gmail.com', 'das12345', 'Bima Pratama', '082198765432', 'Jl. Sudirman No. 21', '', 'Customer', true]
    ];
    userSheet.getRange(2, 1, usersData.length, usersData[0].length).setValues(usersData);
  }

  // 2. Seed PRODUK (Es Potong Singapore, Es Cemil, Minuman Float & Coffee)
  var produkSheet = ss.getSheetByName('PRODUK');
  if (produkSheet.getLastRow() <= 1) {
    var produkData = [
      // Es Potong Singapore - All Varian 10K
      ['PRD-001', 'Ice Potong Chocolate', 'Es Potong', 'Varian 10K', 'Es potong klasik ala Singapore dengan cita rasa cokelat pekat dan lembut.', 10000, 4500, 28, 5, '', true, true],
      ['PRD-002', 'Ice Potong Vanilla', 'Es Potong', 'Varian 10K', 'Es potong lembut rasa vanilla susu creamy favorit semua usia.', 10000, 4500, 24, 5, '', false, true],
      ['PRD-003', 'Ice Potong Strawberry', 'Es Potong', 'Varian 10K', 'Es potong segar dengan manis asam buah stroberi.', 10000, 4500, 20, 5, '', false, true],
      ['PRD-004', 'Ice Potong Durian', 'Es Potong', 'Varian 10K', 'Es potong autentik rasa durian legit khas Nusantara.', 10000, 5000, 15, 5, '', true, true],
      ['PRD-005', 'Ice Potong Black Forest', 'Es Potong', 'Varian 10K', 'Perpaduan cokelat hitam klasik dengan aroma black forest.', 10000, 4800, 18, 5, '', false, true],
      ['PRD-006', 'Ice Potong Oreo', 'Es Potong', 'Varian 10K', 'Es potong vanilla creamy bertabur remahan biskuit Oreo.', 10000, 4800, 25, 5, '', true, true],
      ['PRD-007', 'Ice Potong Manggo', 'Es Potong', 'Varian 10K', 'Es potong tropis rasa mangga manis menyegarkan.', 10000, 4500, 14, 5, '', false, true],
      ['PRD-008', 'Ice Potong Red Velvet', 'Es Potong', 'Varian 10K', 'Es potong lembut rasa kue red velvet dengan sentuhan cream cheese.', 10000, 4800, 16, 5, '', false, true],
      ['PRD-009', 'Ice Potong Milo', 'Es Potong', 'Varian 10K', 'Es potong rasa cokelat malt Milo yang nikmat.', 10000, 4800, 22, 5, '', false, true],
      ['PRD-010', 'Ice Potong Tiramisu', 'Es Potong', 'Varian 10K', 'Es potong lembut aroma kopi tiramisu Italia.', 10000, 4800, 12, 5, '', false, true],
      ['PRD-011', 'Ice Potong Matcha', 'Es Potong', 'Varian 10K', 'Es potong teh hijau Jepang matcha yang autentik.', 10000, 5000, 4, 5, '', false, true],
      ['PRD-012', 'Ice Potong Blueberry', 'Es Potong', 'Varian 10K', 'Es potong manis segar dengan sensasi buah blueberry.', 10000, 4800, 0, 5, '', false, true],

      // Es Cemil Varian 15K
      ['PRD-013', 'Ice Moreo', 'Es Cemil', 'Varian 15K', 'Es krim lembut dengan sajian roti panggang dan taburan Oreo melimpah.', 15000, 7000, 20, 5, '', true, true],
      ['PRD-014', 'Ice Milo Ball', 'Es Cemil', 'Varian 15K', 'Es cemil creamy dengan taburan sereal bola cokelat Milo yang renyah.', 15000, 7000, 18, 5, '', false, true],
      ['PRD-015', 'Ice Milo Fills', 'Es Cemil', 'Varian 15K', 'Es cemil spesial dengan bantal renyah isi cokelat Milo.', 15000, 7200, 16, 5, '', false, true],
      ['PRD-016', 'Ice Coco Rings', 'Es Cemil', 'Varian 15K', 'Es cemil lezat dengan sereal cincin cokelat manis.', 15000, 7000, 15, 5, '', false, true],
      ['PRD-017', 'Ice Honey Corn', 'Es Cemil', 'Varian 15K', 'Es cemil segar dengan sereal jagung madu renyah.', 15000, 7000, 14, 5, '', false, true],
      ['PRD-018', 'Ice Red Pink Crunch', 'Es Cemil', 'Varian 15K', 'Es cemil estetik dengan taburan crumble red velvet & pink crunch.', 15000, 7200, 19, 5, '', true, true],

      // Es Cemil Varian 12K, 10K, Mini
      ['PRD-019', 'Ice Lotus Caramelo', 'Es Cemil', 'Varian 12K', 'Es cemil dengan saus karamel dan biskuit Lotus Biscoff.', 12000, 5800, 20, 5, '', true, true],
      ['PRD-020', 'Ice Moreo Caramelo', 'Es Cemil', 'Varian 12K', 'Perpaduan es cemil Oreo dan siraman saus karamel manis.', 12000, 5600, 15, 5, '', false, true],
      ['PRD-021', 'Ice Red Crumble', 'Es Cemil', 'Varian 12K', 'Es cemil manis dengan remahan red velvet renyah.', 12000, 5600, 14, 5, '', false, true],
      ['PRD-022', 'Ice Rainbow', 'Es Cemil', 'Varian 10K', 'Es cemil ceria dengan taburan meses warna-warni.', 10000, 4500, 25, 5, '', false, true],
      ['PRD-023', 'Ice Cemil Classic', 'Es Cemil', 'Varian 10K', 'Es cemil original porsi reguler dengan pilihan rasa favorit.', 10000, 4500, 30, 5, '', false, true],
      ['PRD-024', 'Ice Cemil Mini', 'Es Cemil', 'Mini', 'Porsi mini praktis untuk camilan manis kapan saja.', 8000, 3500, 25, 5, '', false, true],

      // Minuman Float & Coffee/Non-Coffee
      ['PRD-025', 'Fanta Float', 'Minuman', 'Float', 'Minuman soda Fanta stroberi segar dengan scoop es krim vanilla di atasnya.', 10000, 4500, 30, 5, '', true, true],
      ['PRD-026', 'Cola Float', 'Minuman', 'Float', 'Minuman soda cola dingin berpadu dengan es krim vanilla creamy.', 10000, 4500, 28, 5, '', false, true],
      ['PRD-027', 'Milo Float', 'Minuman', 'Float', 'Minuman cokelat Milo dingin dengan topping es krim scoop lembut.', 12000, 5500, 20, 5, '', false, true],
      ['PRD-028', 'Kopi Gula Aren Ice', 'Minuman', 'Coffee & Latte', 'Kopi susu es dengan manis alami gula aren pilihan.', 15000, 6000, 25, 5, '', true, true],
      ['PRD-029', 'Black Coffee Ice', 'Minuman', 'Coffee & Latte', 'Kopi hitam dingin menyegarkan dengan rasa bold.', 12000, 4500, 22, 5, '', false, true],
      ['PRD-030', 'Choco Caramelo', 'Minuman', 'Coffee & Latte', 'Minuman cokelat dingin berpadu saus karamel lembut.', 15000, 6500, 18, 5, '', false, true],
      ['PRD-031', 'Crunchy Choco Crumb', 'Minuman', 'Coffee & Latte', 'Es cokelat creamy dengan remahan cokelat renyah di atasnya.', 16000, 7000, 16, 5, '', false, true],
      ['PRD-032', 'Vanilla Latte', 'Minuman', 'Coffee & Latte', 'Espresso lembut berpadu susu segar dan sirup vanilla.', 15000, 6200, 20, 5, '', false, true],
      ['PRD-033', 'Taro Latte', 'Minuman', 'Coffee & Latte', 'Minuman susu talas ungu creamy dan wangi.', 15000, 6000, 18, 5, '', false, true],
      ['PRD-034', 'Greentea Latte', 'Minuman', 'Coffee & Latte', 'Teh hijau latte dingin dengan rasa susu seimbang.', 15000, 6500, 17, 5, '', false, true],
      ['PRD-035', 'Salted Caramel Latte', 'Minuman', 'Coffee & Latte', 'Perpaduan kopi latte dengan karamel gurih yang nikmat.', 16000, 6800, 15, 5, '', false, true],
      ['PRD-036', 'Butterscotch Coffee Latte', 'Minuman', 'Coffee & Latte', 'Kopi latte dingin dengan aroma butterscotch manis lembut.', 16000, 6800, 14, 5, '', false, true],
      ['PRD-037', 'Choco Matcha', 'Minuman', 'Coffee & Latte', 'Kombinasi unik cokelat pekat dan matcha Jepang.', 16000, 7000, 12, 5, '', false, true],
      ['PRD-038', 'Matcha Caramel', 'Minuman', 'Coffee & Latte', 'Minuman matcha creamy dengan sentuhan saus karamel.', 16000, 7000, 3, 5, '', false, true],
      ['PRD-039', 'Dark Choco Moca', 'Minuman', 'Coffee & Latte', 'Perpaduan dark chocolate dan espresso dalam satu gelas.', 16000, 6800, 15, 5, '', false, true],
      ['PRD-040', 'Matcha Espreso', 'Minuman', 'Coffee & Latte', 'Matcha latte segar dipadukan dengan shot espresso.', 17000, 7200, 14, 5, '', false, true]
    ];
    produkSheet.getRange(2, 1, produkData.length, produkData[0].length).setValues(produkData);
  }

  // 3. Seed VARIAN_RASA
  var rasaSheet = ss.getSheetByName('VARIAN_RASA');
  if (rasaSheet.getLastRow() <= 1) {
    var rasaData = [
      ['RSA-001', 'Vanilla Creamy', 'Es Krim', true],
      ['RSA-002', 'Double Chocolate', 'Es Krim', true],
      ['RSA-003', 'Strawberry Sweet', 'Es Krim', true],
      ['RSA-004', 'Matcha Green Tea', 'Es Krim', true],
      ['RSA-005', 'Cookies & Cream', 'Es Krim', true],
      ['RSA-006', 'Red Velvet', 'Es Krim', true],
      ['RSA-007', 'Tiramisu', 'Es Krim', true],
      ['RSA-008', 'Durian Legit', 'Es Krim', true],
      ['RSA-009', 'Taro Latte', 'Es Krim', false],
      ['RSA-010', 'Normal Ice & Sugar', 'Minuman', true],
      ['RSA-011', 'Less Sugar', 'Minuman', true],
      ['RSA-012', 'Extra Ice Cream Scoop', 'Minuman', true]
    ];
    rasaSheet.getRange(2, 1, rasaData.length, rasaData[0].length).setValues(rasaData);
  }

  // 4. Seed TOPPING (Khusus Es Cemil - Semua Gratis)
  var toppingSheet = ss.getSheetByName('TOPPING');
  if (toppingSheet.getLastRow() <= 1) {
    var toppingData = getDefaultToppingsData_();
    toppingSheet.getRange(2, 1, toppingData.length, toppingData[0].length).setValues(toppingData);
  }

  // 5. Seed PROMO
  var promoSheet = ss.getSheetByName('PROMO');
  if (promoSheet.getLastRow() <= 1) {
    var promoData = [
      ['PRM-001', 'Good Vibes Diskon 15%', 'Persen', 15, '2026-01-01', '2027-12-31', true],
      ['PRM-002', 'Hemat Jajan Rp 3.000', 'Nominal', 3000, '2026-01-01', '2027-12-31', true],
      ['PRM-003', 'Promo Weekend 10%', 'Persen', 10, '2026-01-01', '2026-06-30', false]
    ];
    promoSheet.getRange(2, 1, promoData.length, promoData[0].length).setValues(promoData);
  }

  // 6. Seed PESANAN
  var pesananSheet = ss.getSheetByName('PESANAN');
  if (pesananSheet.getLastRow() <= 1) {
    var now = new Date();
    var y = now.getFullYear();
    var m = ('0' + (now.getMonth() + 1)).slice(-2);
    var d = ('0' + now.getDate()).slice(-2);
    var todayStr = y + '-' + m + '-' + d;

    var pesananData = [
      ['ORD-2026001', 'USR-003', 'USR-002', todayStr + ' 10:15:00', 'Online', 'Nadia Putri', '081234567890', 'PRM-002', 3000, 34000, 'QRIS', '', 'Lunas', 'Selesai'],
      ['ORD-2026002', '', 'USR-002', todayStr + ' 11:30:00', 'Kasir', 'Tamu Toko', '081122334455', '', 0, 25000, 'Tunai', '', 'Lunas', 'Selesai'],
      ['ORD-2026003', 'USR-004', 'USR-002', todayStr + ' 13:20:00', 'Online', 'Bima Pratama', '082198765432', '', 0, 33000, 'QRIS', '', 'Lunas', 'Diproses'],
      ['ORD-2026004', 'USR-003', '', todayStr + ' 14:05:00', 'Online', 'Nadia Putri', '081234567890', '', 0, 25000, 'Tunai', '', 'Belum Lunas', 'Menunggu Pembayaran']
    ];
    pesananSheet.getRange(2, 1, pesananData.length, pesananData[0].length).setValues(pesananData);

    var detailSheet = ss.getSheetByName('DETAIL_PESANAN');
    var detailData = [
      ['DTL-001', 'ORD-2026001', 'PRD-013', 'Ice Moreo', 'Vanilla Creamy', 'Oreo Crumb', 1, 15000, 2000, 7000, 17000],
      ['DTL-002', 'ORD-2026001', 'PRD-001', 'Ice Potong Chocolate', 'Double Chocolate', '-', 2, 10000, 0, 4500, 20000],
      ['DTL-003', 'ORD-2026002', 'PRD-025', 'Fanta Float', 'Normal Ice & Sugar', '-', 1, 10000, 0, 4500, 10000],
      ['DTL-004', 'ORD-2026002', 'PRD-028', 'Kopi Gula Aren Ice', 'Normal Ice & Sugar', '-', 1, 15000, 0, 6000, 15000],
      ['DTL-005', 'ORD-2026003', 'PRD-019', 'Ice Lotus Caramelo', 'Vanilla Creamy', 'Lotus Biscoff Crumb', 1, 12000, 4000, 5800, 16000],
      ['DTL-006', 'ORD-2026003', 'PRD-018', 'Ice Red Pink Crunch', 'Red Velvet', 'Oreo Crumb', 1, 15000, 2000, 7200, 17000],
      ['DTL-007', 'ORD-2026004', 'PRD-006', 'Ice Potong Oreo', 'Cookies & Cream', '-', 1, 10000, 0, 4800, 10000],
      ['DTL-008', 'ORD-2026004', 'PRD-033', 'Taro Latte', 'Less Sugar', '-', 1, 15000, 0, 6000, 15000]
    ];
    detailSheet.getRange(2, 1, detailData.length, detailData[0].length).setValues(detailData);

    var biayaSheet = ss.getSheetByName('BIAYA_OPERASIONAL');
    var biayaData = [
      ['BYA-001', todayStr, 'Pembelian Es Batu Kristal & Cup', 12000, 'USR-001'],
      ['BYA-002', todayStr, 'Token Listrik Freezer Harian', 15000, 'USR-001']
    ];
    biayaSheet.getRange(2, 1, biayaData.length, biayaData[0].length).setValues(biayaData);
  }

  // 7. Seed PENGATURAN_TOKO
  var settingSheet = ss.getSheetByName('PENGATURAN_TOKO');
  if (settingSheet.getLastRow() <= 1) {
    var settingData = [
      ['SET-001', 'Nama_Toko', 'Scoops & Sips'],
      ['SET-002', 'Tagline', 'Ice Cream • Coffee • Good Vibes'],
      ['SET-003', 'Alamat', 'Jl. Malikussaleh'],
      ['SET-004', 'No_WA', '0851-5113-4375'],
      ['SET-005', 'Instagram', '@scoopssips.id'],
      ['SET-006', 'QRIS_URL', '']
    ];
    settingSheet.getRange(2, 1, settingData.length, settingData[0].length).setValues(settingData);
  }
}

function getDefaultToppingsData_() {
  return [
    ['TOP-001', 'Cococrunch Coklat', 0, 'https://filebroker-cdn.lazada.co.id/kf/Sc1128943fe594c519f1a7c8977ebeec6K.jpg', true],
    ['TOP-002', 'Cococrunch Strawberry', 0, 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/d88522e8a169470488d0e5819bfd0083~tplv-aphluv4xwc-white-pad-v1:250:250.jpeg', true],
    ['TOP-003', 'Cococrunch Pastel', 0, 'https://down-id.img.susercontent.com/file/da4b787587f24b6115ac373954b50a45', true],
    ['TOP-004', 'Cococrunch Bubblegum', 0, 'https://down-id.img.susercontent.com/file/sg-11134201-8257w-mgg3khkf6l8rc9', true],
    ['TOP-005', 'Nyam Nyam', 0, 'https://image.astronauts.cloud/product-images/2026/7/NyamnyamBubblePuffCh_24151eac-1e5a-4caa-bc49-e473b27a73c8_400x400.jpg', true],
    ['TOP-006', 'Sereal Ring', 0, 'https://images.pexels.com/photos/5893575/pexels-photo-5893575.jpeg?cs=tinysrgb&dpr=1&w=500', true],
    ['TOP-007', 'Cococrunch Warna - Warni', 0, 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/d753bc1177ee4c0a8a47bc3ce4f822ca~tplv-aphluv4xwc-resize-jpeg:700:0.jpeg', true]
  ];
}

/**
 * Jalankan fungsi resetToppings() satu kali di editor Apps Script
 * untuk memperbarui sheet TOPPING lama ke 7 topping gratis terbaru.
 */
function resetToppings() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('TOPPING');
  if (!sheet) {
    setupDatabase();
    return;
  }
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).clearContent();
  }
  var toppingData = getDefaultToppingsData_();
  sheet.getRange(2, 1, toppingData.length, toppingData[0].length).setValues(toppingData);
  try {
    CacheService.getScriptCache().remove('SHEET_TOPPING');
  } catch (e) {}
  SpreadsheetApp.flush();
  Logger.log('Sheet TOPPING berhasil diperbarui ke 7 topping gratis.');
}
