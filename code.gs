/**
 * SCOOPS & SIPS (SCOOPS & SHIPS) - BACKEND ENGINE (code.gs)
 * Google Apps Script + CacheService + Batch Processing
 */

var DEFAULT_CACHE_TTL = 300; // 5 menit
var SESSION_TTL = 21600; // 6 jam

function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Scoops & Sips - Ice Cream, Coffee & Good Vibes')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

// ============================================================================
// CACHING & INVALIDATION ENGINE
// ============================================================================

function getCachedDataWithTTL(sheetName, ttlSeconds) {
  var ttl = ttlSeconds || DEFAULT_CACHE_TTL;
  var cache = CacheService.getScriptCache();
  var cacheKey = 'SHEET_' + sheetName;
  var cached = cache.get(cacheKey);
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (e) {
      // Abaikan jika JSON cache rusak
    }
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() <= 1) {
    return [];
  }

  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var rows = [];
  for (var i = 1; i < values.length; i++) {
    var rowObj = {};
    var isEmpty = true;
    for (var j = 0; j < headers.length; j++) {
      var val = sanitizeValue_(values[i][j]);
      if (val !== '' && val !== null && val !== undefined) {
        isEmpty = false;
      }
      rowObj[headers[j]] = val;
    }
    if (!isEmpty) {
      rows.push(rowObj);
    }
  }

  try {
    var serialized = JSON.stringify(rows);
    if (serialized.length < 95000) {
      cache.put(cacheKey, serialized, ttl);
    }
  } catch (err) {
    // Abaikan jika melebihi batas ukuran cache per key
  }

  return rows;
}

function getCachedData(sheetName, ttl) {
  return getCachedDataWithTTL(sheetName, ttl);
}

function invalidateCache(sheetName) {
  try {
    CacheService.getScriptCache().remove('SHEET_' + sheetName);
  } catch (e) {}
}

function invalidateMultipleCaches(sheetNames) {
  try {
    var keys = [];
    for (var i = 0; i < sheetNames.length; i++) {
      keys.push('SHEET_' + sheetNames[i]);
    }
    CacheService.getScriptCache().removeAll(keys);
  } catch (e) {}
}

// ============================================================================
// SESSION & AUTHENTICATION
// ============================================================================

function getSessionUser_(token) {
  if (!token) return null;
  try {
    var raw = CacheService.getScriptCache().get('SESS_' + token);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function setSessionUser_(token, userObj) {
  try {
    CacheService.getScriptCache().put('SESS_' + token, JSON.stringify(userObj), SESSION_TTL);
  } catch (e) {}
}

function stripPassword_(user) {
  if (!user) return null;
  var copy = {};
  for (var k in user) {
    if (k !== 'Password') {
      copy[k] = user[k];
    }
  }
  return copy;
}

function login(credentials) {
  try {
    if (!credentials || !credentials.email || !credentials.password) {
      return { success: false, message: 'Email dan password wajib diisi.' };
    }
    var emailInput = String(credentials.email).trim().toLowerCase();
    var passInput = String(credentials.password);

    var users = getCachedDataWithTTL('USERS', DEFAULT_CACHE_TTL);
    var matched = null;
    for (var i = 0; i < users.length; i++) {
      var uEmail = String(users[i].Email || '').trim().toLowerCase();
      if (uEmail === emailInput && String(users[i].Password) === passInput) {
        matched = users[i];
        break;
      }
    }

    if (!matched) {
      return { success: false, message: 'Email atau password salah.' };
    }

    var isActive = matched.Status_Aktif === true || String(matched.Status_Aktif).toLowerCase() === 'true';
    if (!isActive) {
      return { success: false, message: 'Akun Anda sedang dinonaktifkan. Hubungi Owner.' };
    }

    var safeUser = stripPassword_(matched);
    var token = generateId('TOK');
    setSessionUser_(token, safeUser);

    return {
      success: true,
      message: 'Login berhasil.',
      token: token,
      user: safeUser
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function registerCustomer(payload) {
  try {
    if (!payload || !payload.Email || !payload.Password || !payload.Nama || !payload.No_HP) {
      return { success: false, message: 'Nama, Email, No HP, dan Password wajib diisi.' };
    }

    var emailLower = String(payload.Email).trim().toLowerCase();
    var users = getCachedDataWithTTL('USERS', DEFAULT_CACHE_TTL);
    for (var i = 0; i < users.length; i++) {
      if (String(users[i].Email || '').trim().toLowerCase() === emailLower) {
        return { success: false, message: 'Email sudah terdaftar. Silakan gunakan email lain atau login.' };
      }
    }

    var newUser = {
      User_ID: generateId('USR'),
      Email: String(payload.Email).trim(),
      Password: String(payload.Password),
      Nama: String(payload.Nama).trim(),
      No_HP: String(payload.No_HP).trim(),
      Alamat: String(payload.Alamat || '').trim(),
      Foto_URL: String(payload.Foto_URL || ''),
      Role: 'Customer',
      Status_Aktif: true
    };

    appendRowByHeader_('USERS', newUser);
    invalidateCache('USERS');

    var safeUser = stripPassword_(newUser);
    var token = generateId('TOK');
    setSessionUser_(token, safeUser);

    return {
      success: true,
      message: 'Registrasi berhasil.',
      token: token,
      user: safeUser
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function logout(token) {
  try {
    if (token) {
      CacheService.getScriptCache().remove('SESS_' + token);
    }
    return { success: true, message: 'Berhasil keluar dari akun.' };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function checkSession(token) {
  try {
    var user = getSessionUser_(token);
    if (!user) {
      return { success: false, isAuth: false, user: null };
    }
    return { success: true, isAuth: true, user: user };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function updateProfile(token, payload) {
  try {
    var sessionUser = getSessionUser_(token);
    if (!sessionUser) {
      return { success: false, message: 'Sesi berakhir. Silakan login kembali.' };
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('USERS');
    var values = sheet.getDataRange().getValues();
    var headers = values[0];
    var idIdx = headers.indexOf('User_ID');
    var emailIdx = headers.indexOf('Email');

    // Cek duplikasi email jika email diubah
    if (payload.Email) {
      var newEmailLower = String(payload.Email).trim().toLowerCase();
      for (var r = 1; r < values.length; r++) {
        if (String(values[r][idIdx]) !== sessionUser.User_ID && String(values[r][emailIdx]).trim().toLowerCase() === newEmailLower) {
          return { success: false, message: 'Email sudah digunakan akun lain.' };
        }
      }
    }

    var targetRow = -1;
    var rowData = null;
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][idIdx]) === sessionUser.User_ID) {
        targetRow = i + 1;
        rowData = values[i];
        break;
      }
    }
    if (targetRow === -1) {
      return { success: false, message: 'Data pengguna tidak ditemukan.' };
    }

    var allowedFields = ['Nama', 'No_HP', 'Alamat', 'Email', 'Foto_URL'];
    for (var f = 0; f < allowedFields.length; f++) {
      var field = allowedFields[f];
      if (payload[field] !== undefined) {
        var colIdx = headers.indexOf(field);
        if (colIdx !== -1) rowData[colIdx] = payload[field];
      }
    }
    if (payload.Password && String(payload.Password).trim() !== '') {
      var passIdx = headers.indexOf('Password');
      if (passIdx !== -1) rowData[passIdx] = String(payload.Password);
    }

    sheet.getRange(targetRow, 1, 1, headers.length).setValues([rowData]);
    invalidateCache('USERS');

    var updatedObj = {};
    for (var h = 0; h < headers.length; h++) {
      updatedObj[headers[h]] = sanitizeValue_(rowData[h]);
    }
    var safeUser = stripPassword_(updatedObj);
    setSessionUser_(token, safeUser);

    return { success: true, message: 'Profil berhasil diperbarui.', user: safeUser };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

// ============================================================================
// DATA FETCHING (PUBLIC & AUTHENTICATED)
// ============================================================================

function getPublicData() {
  try {
    var produkAll = getCachedDataWithTTL('PRODUK', DEFAULT_CACHE_TTL);
    var produkPublic = [];
    for (var i = 0; i < produkAll.length; i++) {
      var p = {};
      for (var k in produkAll[i]) {
        if (k !== 'Modal_HPP') {
          p[k] = produkAll[i][k];
        }
      }
      produkPublic.push(p);
    }

    var rasaAll = getCachedDataWithTTL('VARIAN_RASA', DEFAULT_CACHE_TTL);
    var toppingAll = getCachedDataWithTTL('TOPPING', DEFAULT_CACHE_TTL);
    var promoAll = getCachedDataWithTTL('PROMO', DEFAULT_CACHE_TTL);
    var pengaturan = getCachedDataWithTTL('PENGATURAN_TOKO', DEFAULT_CACHE_TTL);

    return {
      success: true,
      data: {
        produk: produkPublic,
        varianRasa: rasaAll,
        topping: toppingAll,
        promo: promoAll,
        pengaturanToko: pengaturan
      }
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function getInitialData(token) {
  try {
    var sessionUser = getSessionUser_(token);
    if (!sessionUser) {
      return { success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' };
    }

    var role = sessionUser.Role;
    var produk = getCachedDataWithTTL('PRODUK', DEFAULT_CACHE_TTL);
    var varianRasa = getCachedDataWithTTL('VARIAN_RASA', DEFAULT_CACHE_TTL);
    var topping = getCachedDataWithTTL('TOPPING', DEFAULT_CACHE_TTL);
    var promo = getCachedDataWithTTL('PROMO', DEFAULT_CACHE_TTL);
    var pesanan = getCachedDataWithTTL('PESANAN', DEFAULT_CACHE_TTL);
    var detailPesanan = getCachedDataWithTTL('DETAIL_PESANAN', DEFAULT_CACHE_TTL);
    var pengaturanToko = getCachedDataWithTTL('PENGATURAN_TOKO', DEFAULT_CACHE_TTL);

    if (role === 'Owner') {
      var usersRaw = getCachedDataWithTTL('USERS', DEFAULT_CACHE_TTL);
      var safeUsers = [];
      for (var u = 0; u < usersRaw.length; u++) {
        safeUsers.push(stripPassword_(usersRaw[u]));
      }
      var biaya = getCachedDataWithTTL('BIAYA_OPERASIONAL', DEFAULT_CACHE_TTL);
      return {
        success: true,
        user: sessionUser,
        data: {
          users: safeUsers,
          produk: produk,
          varianRasa: varianRasa,
          topping: topping,
          promo: promo,
          pesanan: pesanan,
          detailPesanan: detailPesanan,
          biayaOperasional: biaya,
          pengaturanToko: pengaturanToko
        }
      };
    }

    if (role === 'Kasir') {
      var produkKasir = [];
      for (var p = 0; p < produk.length; p++) {
        var pk = {};
        for (var k in produk[p]) {
          if (k !== 'Modal_HPP') pk[k] = produk[p][k];
        }
        produkKasir.push(pk);
      }
      var allUsers = getCachedDataWithTTL('USERS', DEFAULT_CACHE_TTL);
      var kasirVisibleUsers = [];
      for (var ku = 0; ku < allUsers.length; ku++) {
        if (allUsers[ku].Role === 'Customer' || allUsers[ku].User_ID === sessionUser.User_ID) {
          kasirVisibleUsers.push(stripPassword_(allUsers[ku]));
        }
      }
      return {
        success: true,
        user: sessionUser,
        data: {
          users: kasirVisibleUsers,
          produk: produkKasir,
          varianRasa: varianRasa,
          topping: topping,
          promo: promo,
          pesanan: pesanan,
          detailPesanan: detailPesanan,
          biayaOperasional: [],
          pengaturanToko: pengaturanToko
        }
      };
    }

    // Role Customer: hanya kembalikan pesanan miliknya sendiri
    var myOrders = [];
    var myOrderIds = {};
    for (var o = 0; o < pesanan.length; o++) {
      if (pesanan[o].Customer_ID === sessionUser.User_ID) {
        myOrders.push(pesanan[o]);
        myOrderIds[pesanan[o].Pesanan_ID] = true;
      }
    }
    var myDetails = [];
    for (var d = 0; d < detailPesanan.length; d++) {
      if (myOrderIds[detailPesanan[d].Pesanan_ID]) {
        myDetails.push(detailPesanan[d]);
      }
    }
    var produkPub = [];
    for (var pp = 0; pp < produk.length; pp++) {
      var pObj = {};
      for (var pkKey in produk[pp]) {
        if (pkKey !== 'Modal_HPP') pObj[pkKey] = produk[pp][pkKey];
      }
      produkPub.push(pObj);
    }

    return {
      success: true,
      user: sessionUser,
      data: {
        users: [sessionUser],
        produk: produkPub,
        varianRasa: varianRasa,
        topping: topping,
        promo: promo,
        pesanan: myOrders,
        detailPesanan: myDetails,
        biayaOperasional: [],
        pengaturanToko: pengaturanToko
      }
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

// ============================================================================
// COMPOSITE BUSINESS HANDLERS (1 RTT BATCH OPERATIONS)
// ============================================================================

function submitOrder(token, orderPayload) {
  try {
    var sessionUser = getSessionUser_(token);
    if (!sessionUser) {
      return { success: false, message: 'Silakan login terlebih dahulu untuk membuat pesanan.' };
    }
    if (!orderPayload || !orderPayload.items || orderPayload.items.length === 0) {
      return { success: false, message: 'Keranjang pesanan masih kosong.' };
    }

    var tipeOrder = orderPayload.Tipe_Order === 'Kasir' ? 'Kasir' : 'Online';
    if (tipeOrder === 'Kasir' && sessionUser.Role !== 'Owner' && sessionUser.Role !== 'Kasir') {
      return { success: false, message: 'Akses ditolak untuk transaksi kasir.' };
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var produkSheet = ss.getSheetByName('PRODUK');
    var produkValues = produkSheet.getDataRange().getValues();
    var pHeaders = produkValues[0];
    var pIdxId = pHeaders.indexOf('Produk_ID');
    var pIdxNama = pHeaders.indexOf('Nama_Produk');
    var pIdxKat = pHeaders.indexOf('Kategori');
    var pIdxHarga = pHeaders.indexOf('Harga_Jual');
    var pIdxHpp = pHeaders.indexOf('Modal_HPP');
    var pIdxStok = pHeaders.indexOf('Stok');
    var pIdxAvail = pHeaders.indexOf('Status_Tersedia');

    var produkRowMap = {};
    for (var i = 1; i < produkValues.length; i++) {
      produkRowMap[String(produkValues[i][pIdxId])] = i;
    }

    var toppings = getCachedDataWithTTL('TOPPING', DEFAULT_CACHE_TTL);
    var toppingMap = {};
    for (var t = 0; t < toppings.length; t++) {
      toppingMap[toppings[t].Topping_ID] = toppings[t];
    }

    var orderId = generateId('ORD');
    var detailRows = [];
    var detailObjs = [];
    var grossTotal = 0;

    for (var idx = 0; idx < orderPayload.items.length; idx++) {
      var item = orderPayload.items[idx];
      var rowIdx = produkRowMap[String(item.Produk_ID)];
      if (rowIdx === undefined) {
        return { success: false, message: 'Produk tidak ditemukan: ' + item.Produk_ID };
      }

      var pRow = produkValues[rowIdx];
      var isAvail = pRow[pIdxAvail] === true || String(pRow[pIdxAvail]).toLowerCase() === 'true';
      var currentStok = Number(pRow[pIdxStok]) || 0;
      var qty = Math.max(1, parseInt(item.Jumlah, 10) || 1);

      if (!isAvail || currentStok < qty) {
        return { success: false, message: 'Stok tidak mencukupi untuk produk: ' + pRow[pIdxNama] + ' (sisa ' + currentStok + ')' };
      }

      var kat = String(pRow[pIdxKat]);
      var rasaDipilih = String(item.Rasa_Dipilih || '-').trim() || '-';

      // Hitung topping khusus Es Cemil (Gratis jika Harga_Topping = 0, maks. 2 varian untuk Online)
      var hargaTopping = 0;
      var toppingNames = [];
      if (kat === 'Es Cemil' && item.Topping_IDs && item.Topping_IDs.length > 0) {
        if (tipeOrder === 'Online' && item.Topping_IDs.length > 2) {
          return { success: false, message: 'Maksimal hanya dapat memilih 2 varian topping untuk ' + pRow[pIdxNama] };
        }
        for (var ti = 0; ti < item.Topping_IDs.length; ti++) {
          var tObj = toppingMap[item.Topping_IDs[ti]];
          if (tObj && (tObj.Tersedia === true || String(tObj.Tersedia).toLowerCase() === 'true')) {
            hargaTopping += Number(tObj.Harga_Topping) || 0;
            toppingNames.push(tObj.Nama_Topping);
          }
        }
      }

      var hargaSatuan = Number(pRow[pIdxHarga]) || 0;
      var hppSatuan = Number(pRow[pIdxHpp]) || 0;
      var subtotal = (hargaSatuan + hargaTopping) * qty;
      grossTotal += subtotal;

      // Kurangi stok langsung di array 2D
      produkValues[rowIdx][pIdxStok] = currentStok - qty;

      var detailId = generateId('DTL');
      var toppingStr = toppingNames.length > 0 ? toppingNames.join(', ') : '-';
      var dObj = {
        Detail_ID: detailId,
        Pesanan_ID: orderId,
        Produk_ID: String(pRow[pIdxId]),
        Nama_Produk_Snapshot: String(pRow[pIdxNama]),
        Rasa_Dipilih: rasaDipilih || '-',
        Topping_Dipilih: toppingStr,
        Jumlah: qty,
        Harga_Satuan: hargaSatuan,
        Harga_Topping: hargaTopping,
        Modal_HPP_Snapshot: hppSatuan,
        Subtotal: subtotal
      };
      detailObjs.push(dObj);
      detailRows.push([
        dObj.Detail_ID, dObj.Pesanan_ID, dObj.Produk_ID, dObj.Nama_Produk_Snapshot,
        dObj.Rasa_Dipilih, dObj.Topping_Dipilih, dObj.Jumlah, dObj.Harga_Satuan,
        dObj.Harga_Topping, dObj.Modal_HPP_Snapshot, dObj.Subtotal
      ]);
    }

    // Validasi Promo
    var totalDiskon = 0;
    var promoIdValid = '';
    if (orderPayload.Promo_ID) {
      var promos = getCachedDataWithTTL('PROMO', DEFAULT_CACHE_TTL);
      var todayStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
      for (var pr = 0; pr < promos.length; pr++) {
        var pm = promos[pr];
        var pmActive = pm.Status_Aktif === true || String(pm.Status_Aktif).toLowerCase() === 'true';
        var tMulai = String(pm.Tanggal_Mulai).slice(0, 10);
        var tAkhir = String(pm.Tanggal_Berakhir).slice(0, 10);
        if (pm.Promo_ID === orderPayload.Promo_ID && pmActive && todayStr >= tMulai && todayStr <= tAkhir) {
          promoIdValid = pm.Promo_ID;
          if (pm.Tipe_Diskon === 'Persen') {
            totalDiskon = Math.round(grossTotal * (Number(pm.Nilai_Diskon) || 0) / 100);
          } else {
            totalDiskon = Number(pm.Nilai_Diskon) || 0;
          }
          break;
        }
      }
    }
    if (totalDiskon > grossTotal) totalDiskon = grossTotal;
    var totalBayar = grossTotal - totalDiskon;

    var nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
    var metode = String(orderPayload.Metode_Pembayaran || 'Tunai');
    var statusBayar = tipeOrder === 'Kasir' ? (orderPayload.Status_Pembayaran || 'Lunas') : (orderPayload.Bukti_Bayar_URL ? 'Lunas' : 'Belum Lunas');
    var statusPesanan = tipeOrder === 'Kasir' ? 'Selesai' : (statusBayar === 'Lunas' ? 'Diproses' : 'Menunggu Pembayaran');

    var pesananObj = {
      Pesanan_ID: orderId,
      Customer_ID: tipeOrder === 'Online' ? sessionUser.User_ID : String(orderPayload.Customer_ID || ''),
      Kasir_ID: tipeOrder === 'Kasir' ? sessionUser.User_ID : '',
      Tanggal_Waktu: nowStr,
      Tipe_Order: tipeOrder,
      Nama_Pemesan: String(orderPayload.Nama_Pemesan || sessionUser.Nama),
      No_HP: String(orderPayload.No_HP || sessionUser.No_HP || ''),
      Promo_ID: promoIdValid,
      Total_Diskon: totalDiskon,
      Total_Bayar: totalBayar,
      Metode_Pembayaran: metode,
      Bukti_Bayar_URL: String(orderPayload.Bukti_Bayar_URL || ''),
      Status_Pembayaran: statusBayar,
      Status_Pesanan: statusPesanan
    };

    // Eksekusi batch tulis ke 3 sheet dalam 1 RTT
    produkSheet.getRange(1, 1, produkValues.length, produkValues[0].length).setValues(produkValues);
    appendRowByHeader_('PESANAN', pesananObj);

    var detailSheet = ss.getSheetByName('DETAIL_PESANAN');
    var dStartRow = detailSheet.getLastRow() + 1;
    detailSheet.getRange(dStartRow, 1, detailRows.length, detailRows[0].length).setValues(detailRows);

    invalidateMultipleCaches(['PRODUK', 'PESANAN', 'DETAIL_PESANAN']);

    return {
      success: true,
      message: 'Pesanan berhasil disimpan.',
      pesanan: pesananObj,
      details: detailObjs
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function updateOrderStatus(token, payload) {
  try {
    var sessionUser = getSessionUser_(token);
    if (!sessionUser || (sessionUser.Role !== 'Owner' && sessionUser.Role !== 'Kasir')) {
      return { success: false, message: 'Akses ditolak. Hanya Owner atau Kasir yang dapat mengubah status pesanan.' };
    }
    if (!payload || !payload.Pesanan_ID) {
      return { success: false, message: 'Pesanan_ID wajib diisi.' };
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var pSheet = ss.getSheetByName('PESANAN');
    var pValues = pSheet.getDataRange().getValues();
    var pHeaders = pValues[0];
    var idxId = pHeaders.indexOf('Pesanan_ID');
    var idxStatus = pHeaders.indexOf('Status_Pesanan');
    var idxBayar = pHeaders.indexOf('Status_Pembayaran');
    var idxKasir = pHeaders.indexOf('Kasir_ID');

    var targetRow = -1;
    var oldStatus = '';
    for (var i = 1; i < pValues.length; i++) {
      if (String(pValues[i][idxId]) === String(payload.Pesanan_ID)) {
        targetRow = i + 1;
        oldStatus = String(pValues[i][idxStatus]);
        if (payload.Status_Pesanan) pValues[i][idxStatus] = payload.Status_Pesanan;
        if (payload.Status_Pembayaran) pValues[i][idxBayar] = payload.Status_Pembayaran;
        if (idxKasir !== -1) pValues[i][idxKasir] = sessionUser.User_ID;
        pSheet.getRange(targetRow, 1, 1, pHeaders.length).setValues([pValues[i]]);
        break;
      }
    }

    if (targetRow === -1) {
      return { success: false, message: 'Pesanan tidak ditemukan.' };
    }

    // Jika diubah menjadi Ditolak dari status non-Ditolak, kembalikan stok secara batch
    if (payload.Status_Pesanan === 'Ditolak' && oldStatus !== 'Ditolak') {
      var details = getCachedDataWithTTL('DETAIL_PESANAN', DEFAULT_CACHE_TTL);
      var restoreMap = {};
      for (var d = 0; d < details.length; d++) {
        if (String(details[d].Pesanan_ID) === String(payload.Pesanan_ID)) {
          var pid = String(details[d].Produk_ID);
          restoreMap[pid] = (restoreMap[pid] || 0) + (Number(details[d].Jumlah) || 0);
        }
      }

      var prodSheet = ss.getSheetByName('PRODUK');
      var prodValues = prodSheet.getDataRange().getValues();
      var prodHeaders = prodValues[0];
      var prIdIdx = prodHeaders.indexOf('Produk_ID');
      var prStokIdx = prodHeaders.indexOf('Stok');
      for (var pr = 1; pr < prodValues.length; pr++) {
        var curId = String(prodValues[pr][prIdIdx]);
        if (restoreMap[curId]) {
          prodValues[pr][prStokIdx] = (Number(prodValues[pr][prStokIdx]) || 0) + restoreMap[curId];
        }
      }
      prodSheet.getRange(1, 1, prodValues.length, prodValues[0].length).setValues(prodValues);
      invalidateCache('PRODUK');
    }

    invalidateCache('PESANAN');
    return { success: true, message: 'Status pesanan berhasil diperbarui.' };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function adjustStockBatch(token, adjustments) {
  try {
    var sessionUser = getSessionUser_(token);
    if (!sessionUser || (sessionUser.Role !== 'Owner' && sessionUser.Role !== 'Kasir')) {
      return { success: false, message: 'Akses ditolak.' };
    }
    if (!adjustments || adjustments.length === 0) {
      return { success: false, message: 'Tidak ada data stok yang diubah.' };
    }

    var adjMap = {};
    for (var i = 0; i < adjustments.length; i++) {
      adjMap[String(adjustments[i].Produk_ID)] = adjustments[i];
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('PRODUK');
    var values = sheet.getDataRange().getValues();
    var headers = values[0];
    var idIdx = headers.indexOf('Produk_ID');
    var stokIdx = headers.indexOf('Stok');
    var minIdx = headers.indexOf('Stok_Minimum');

    for (var r = 1; r < values.length; r++) {
      var pid = String(values[r][idIdx]);
      if (adjMap[pid]) {
        if (adjMap[pid].Stok !== undefined) {
          values[r][stokIdx] = Math.max(0, Number(adjMap[pid].Stok) || 0);
        }
        if (sessionUser.Role === 'Owner' && adjMap[pid].Stok_Minimum !== undefined) {
          values[r][minIdx] = Math.max(0, Number(adjMap[pid].Stok_Minimum) || 0);
        }
      }
    }

    sheet.getRange(1, 1, values.length, headers.length).setValues(values);
    invalidateCache('PRODUK');
    return { success: true, message: 'Stok berhasil diperbarui.' };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

// ============================================================================
// GENERIC CRUD & BATCH ENGINE
// ============================================================================

function authorizeSheetWrite_(sheetName, token) {
  var user = getSessionUser_(token);
  if (!user) return { ok: false, message: 'Sesi tidak valid. Silakan login kembali.' };

  var ownerOnlySheets = ['PRODUK', 'VARIAN_RASA', 'TOPPING', 'PROMO', 'BIAYA_OPERASIONAL', 'PENGATURAN_TOKO', 'USERS'];
  if (ownerOnlySheets.indexOf(sheetName) !== -1 && user.Role !== 'Owner') {
    return { ok: false, message: 'Akses ditolak. Fitur ini khusus Owner.' };
  }
  return { ok: true, user: user };
}

function getPrimaryKeyName_(headers) {
  return headers[0];
}

function createData(sheetName, payload, token) {
  try {
    var auth = authorizeSheetWrite_(sheetName, token);
    if (!auth.ok) return { success: false, message: auth.message };

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) return { success: false, message: 'Sheet tidak ditemukan: ' + sheetName };

    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    var pk = getPrimaryKeyName_(headers);
    if (!payload[pk]) {
      payload[pk] = generateId(sheetName.slice(0, 3).toUpperCase());
    }

    // Validasi unik email untuk USERS
    if (sheetName === 'USERS' && payload.Email) {
      var existing = getCachedDataWithTTL('USERS', DEFAULT_CACHE_TTL);
      var newEm = String(payload.Email).trim().toLowerCase();
      for (var i = 0; i < existing.length; i++) {
        if (String(existing[i].Email).trim().toLowerCase() === newEm) {
          return { success: false, message: 'Email sudah digunakan.' };
        }
      }
    }

    if (sheetName === 'BIAYA_OPERASIONAL' && !payload.Dicatat_Oleh) {
      payload.Dicatat_Oleh = auth.user.User_ID;
    }

    appendRowByHeader_(sheetName, payload);
    invalidateCache(sheetName);

    var safeRecord = sheetName === 'USERS' ? stripPassword_(payload) : payload;
    return { success: true, message: 'Data berhasil ditambahkan.', data: safeRecord };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function updateData(sheetName, payload, token) {
  try {
    var auth = authorizeSheetWrite_(sheetName, token);
    if (!auth.ok) return { success: false, message: auth.message };

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) return { success: false, message: 'Sheet tidak ditemukan.' };

    var values = sheet.getDataRange().getValues();
    var headers = values[0];
    var pk = getPrimaryKeyName_(headers);
    var pkIdx = headers.indexOf(pk);
    var targetId = String(payload[pk] || '');
    if (!targetId) return { success: false, message: pk + ' wajib diisi.' };

    var updated = false;
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][pkIdx]) === targetId) {
        for (var j = 0; j < headers.length; j++) {
          var colName = headers[j];
          if (colName === 'Password' && (!payload[colName] || String(payload[colName]).trim() === '')) {
            continue;
          }
          if (payload[colName] !== undefined) {
            values[i][j] = payload[colName];
          }
        }
        sheet.getRange(i + 1, 1, 1, headers.length).setValues([values[i]]);
        updated = true;
        break;
      }
    }

    if (!updated) return { success: false, message: 'Data tidak ditemukan.' };
    invalidateCache(sheetName);
    return { success: true, message: 'Data berhasil diperbarui.' };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function deleteData(sheetName, id, token) {
  try {
    var auth = authorizeSheetWrite_(sheetName, token);
    if (!auth.ok) return { success: false, message: auth.message };

    // Proteksi integritas data: produk dengan riwayat transaksi disarankan dinonaktifkan
    if (sheetName === 'PRODUK') {
      var details = getCachedDataWithTTL('DETAIL_PESANAN', DEFAULT_CACHE_TTL);
      for (var d = 0; d < details.length; d++) {
        if (String(details[d].Produk_ID) === String(id)) {
          return {
            success: false,
            message: 'Produk sudah memiliki riwayat transaksi. Nonaktifkan status tersedia alih-alih menghapus permanen.'
          };
        }
      }
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) return { success: false, message: 'Sheet tidak ditemukan.' };

    var values = sheet.getDataRange().getValues();
    var headers = values[0];
    var pkIdx = 0;

    for (var i = values.length - 1; i >= 1; i--) {
      if (String(values[i][pkIdx]) === String(id)) {
        sheet.deleteRow(i + 1);
        invalidateCache(sheetName);
        return { success: true, message: 'Data berhasil dihapus.' };
      }
    }
    return { success: false, message: 'Data tidak ditemukan.' };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function addRecordsBatch(sheetName, recordsArray, token) {
  try {
    var auth = authorizeSheetWrite_(sheetName, token);
    if (!auth.ok) return { success: false, message: auth.message };
    if (!recordsArray || recordsArray.length === 0) return { success: true, count: 0 };

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(sheetName);
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    var pk = headers[0];

    var rows2D = [];
    for (var i = 0; i < recordsArray.length; i++) {
      var rec = recordsArray[i];
      if (!rec[pk]) rec[pk] = generateId(sheetName.slice(0, 3).toUpperCase());
      var row = [];
      for (var j = 0; j < headers.length; j++) {
        row.push(rec[headers[j]] !== undefined ? rec[headers[j]] : '');
      }
      rows2D.push(row);
    }

    var startRow = sheet.getLastRow() + 1;
    sheet.getRange(startRow, 1, rows2D.length, headers.length).setValues(rows2D);
    invalidateCache(sheetName);
    return { success: true, message: rows2D.length + ' data berhasil ditambahkan.', count: rows2D.length };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function updateRecordsBatch(sheetName, recordsArray, token) {
  try {
    var auth = authorizeSheetWrite_(sheetName, token);
    if (!auth.ok) return { success: false, message: auth.message };
    if (!recordsArray || recordsArray.length === 0) return { success: true, count: 0 };

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(sheetName);
    var values = sheet.getDataRange().getValues();
    var headers = values[0];
    var pk = headers[0];

    var updateMap = {};
    for (var i = 0; i < recordsArray.length; i++) {
      updateMap[String(recordsArray[i][pk])] = recordsArray[i];
    }

    var count = 0;
    for (var r = 1; r < values.length; r++) {
      var rec = updateMap[String(values[r][0])];
      if (rec) {
        for (var c = 0; c < headers.length; c++) {
          if (rec[headers[c]] !== undefined) {
            values[r][c] = rec[headers[c]];
          }
        }
        count++;
      }
    }

    sheet.getRange(1, 1, values.length, headers.length).setValues(values);
    invalidateCache(sheetName);
    return { success: true, message: count + ' data berhasil diperbarui.', count: count };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function deleteRecordsBatch(sheetName, idsArray, token) {
  try {
    var auth = authorizeSheetWrite_(sheetName, token);
    if (!auth.ok) return { success: false, message: auth.message };
    if (!idsArray || idsArray.length === 0) return { success: true, count: 0 };

    var idSet = {};
    for (var i = 0; i < idsArray.length; i++) {
      idSet[String(idsArray[i])] = true;
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(sheetName);
    var values = sheet.getDataRange().getValues();
    var headers = values[0];
    var keptRows = [headers];
    var deleted = 0;

    for (var r = 1; r < values.length; r++) {
      if (idSet[String(values[r][0])]) {
        deleted++;
      } else {
        keptRows.push(values[r]);
      }
    }

    sheet.clearContents();
    sheet.getRange(1, 1, keptRows.length, headers.length).setValues(keptRows);
    invalidateCache(sheetName);
    return { success: true, message: deleted + ' data berhasil dihapus.', count: deleted };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

// ============================================================================
// UTILITIES
// ============================================================================

function appendRowByHeader_(sheetName, payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var rowArray = [];
  for (var i = 0; i < headers.length; i++) {
    var key = headers[i];
    rowArray.push(payload[key] !== undefined ? payload[key] : '');
  }
  sheet.appendRow(rowArray);
}

function generateId(prefix) {
  var p = prefix || 'ID';
  var ts = new Date().getTime().toString(36).toUpperCase();
  var rnd = Math.floor(1000 + Math.random() * 9000);
  return p + '-' + ts + rnd;
}

function sanitizeValue_(val) {
  if (val instanceof Date) {
    return Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
  }
  return val;
}

function sanitizeData(rows) {
  var clean = [];
  for (var i = 0; i < rows.length; i++) {
    var obj = {};
    for (var k in rows[i]) {
      obj[k] = sanitizeValue_(rows[i][k]);
    }
    clean.push(obj);
  }
  return clean;
}
