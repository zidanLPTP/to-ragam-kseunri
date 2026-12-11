function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Waktu Selesai",
        "Nama Lengkap",
        "Asal SMA",
        "Paket Try Out",
        "Skor Akhir UTBK",
        "Skor PU",
        "Skor PPU",
        "Skor PBM",
        "Skor PK",
        "Skor LBI",
        "Skor LBE",
        "Skor PM",
        "Total Benar (dari 170)",
        "Jumlah Peringatan Pindah Tab"
      ]);
    }

    sheet.appendRow([
      new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }),
      data.nama_lengkap,
      data.asal_sma,
      data.paket_id,
      data.skor_akhir,
      data.rincian_skor.PU,
      data.rincian_skor.PPU,
      data.rincian_skor.PBM,
      data.rincian_skor.PK,
      data.rincian_skor.LBI,
      data.rincian_skor.LBE,
      data.rincian_skor.PM,
      data.jumlah_benar_total,
      data.jumlah_keluar_tab
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: "sukses" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "gagal", pesan: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
