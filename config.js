/* =========================================================
   PENGATURAN TOKO — cukup ubah file ini saja.
   Setelah semua data asli terisi, ubah  siap: false  menjadi  siap: true
   (pita kuning "mode contoh" di atas halaman akan hilang).
   ========================================================= */
window.TOKO = {
  siap: true,

  namaProduk: "Wedding Photo Sorter",

  // Nomor WhatsApp untuk konfirmasi pembayaran (format internasional, tanpa + / spasi)
  whatsapp: "6285293369921",   // 0852-9336-9921 (admin)

  // Link unduh installer (mis. Google Drive). Aplikasi tidak bisa dipakai tanpa kode lisensi,
  // jadi aman dibagikan bebas. Kosongkan bila link hanya dikirim lewat WhatsApp setelah bayar.
  // (GitHub Releases, "latest" = selalu versi terbaru bila nama file tetap sama)
  linkUnduhWindows: "https://github.com/inyomanwijaya02-coder/weddingsorter-web/releases/latest/download/WeddingSorter-Windows-Setup.exe",
  linkUnduhMac: "https://github.com/inyomanwijaya02-coder/weddingsorter-web/releases/latest/download/WeddingSorter-Mac-AppleSilicon.dmg",
  linkUnduhMacIntel: "https://github.com/inyomanwijaya02-coder/weddingsorter-web/releases/latest/download/WeddingSorter-Mac-Intel.dmg",

  // Sidik jari (SHA-256) file installer resmi. Perbarui setiap kali installer diganti.
  sha256: [
    { file: "WeddingSorter-Windows-Setup.exe", kode: "b3995a942c566cad399f1f20a0b6a6ecb4bb4a2e1d26beef575d818bc37c8f50" },
    { file: "WeddingSorter-Mac-AppleSilicon.dmg", kode: "1ab76e1586fe5840c159bb029251c26b59988a88c59dc77c8f0e8f56f6d376c3" },
    { file: "WeddingSorter-Mac-Intel.dmg", kode: "0ae0036a4b325f0338095e8dca9c595a9b6a566ed001b1db16dcada92107fa3f" }
  ],

  // Email kontak (boleh dikosongkan: "")
  email: "",

  // Lama aktivasi setelah bukti transfer diterima
  waktuAktivasi: "maks. 1×24 jam (biasanya < 1 jam di jam kerja)",

  // Batas waktu bayar setelah pesanan dibuat (jam)
  batasBayarJam: 24,

  // Tambahkan 3 digit kode unik ke nominal supaya transfer mudah dikenali
  pakaiKodeUnik: true,

  // Coba gratis: lama dalam hari. Isi 0 untuk menyembunyikan tawaran coba gratis di halaman.
  // (Lama lisensinya diatur di tools/lisensi_admin.py, TRIAL_DAYS. Samakan keduanya.)
  cobaGratisHari: 3,

  // ---------- PAKET LANGGANAN ----------
  // Paket pertama = harga dasar per bulan (dipakai menghitung harga coret paket lain).
  // promoPertama = diskon (%) bulan pertama untuk pengguna baru. Isi 0 untuk mematikan promo.
  // bulan = lama paket; hemat = persen hemat dibanding bayar bulanan (hanya untuk label).
  paket: [
    {
      id: "bulanan",
      nama: "Bulanan",
      bulan: 1,
      harga: 200000,
      periode: "/ bulan",
      promoPertama: 50,
      ket: "Fleksibel, bisa berhenti kapan saja.",
      unggulan: true,
      fitur: ["1 komputer (Windows atau Mac)", "Foto tanpa batas", "Semua fitur sortir & alur cerita", "Pembaruan gratis selama aktif", "Bantuan via WhatsApp"]
    },
    {
      id: "6bulan",
      nama: "6 Bulan",
      bulan: 6,
      harga: 960000,
      hemat: 20,
      periode: "/ 6 bulan",
      ket: "Pas untuk satu musim nikah.",
      fitur: ["1 komputer (Windows atau Mac)", "Foto tanpa batas", "Semua fitur sortir & alur cerita", "Pembaruan gratis selama aktif", "Bantuan via WhatsApp"]
    },
    {
      id: "tahunan",
      nama: "Tahunan",
      bulan: 12,
      harga: 1800000,
      hemat: 25,
      periode: "/ tahun",
      ket: "Paling hemat untuk dipakai terus.",
      fitur: ["1 komputer (Windows atau Mac)", "Foto tanpa batas", "Semua fitur sortir & alur cerita", "Pembaruan gratis selama aktif", "Bantuan prioritas via WhatsApp"]
    }
  ],

  // ---------- REKENING BANK ----------
  // atasNama: nama pemilik rekening (tampil "a.n. ..."). Kosongkan "" untuk menyembunyikan.
  bank: [
    { nama: "BRI", nomor: "6815 0102 2168 538", atasNama: "I Nyoman Puthut Wijaya" }
  ],

  // ---------- E-WALLET ----------
  ewallet: [
    { nama: "ShopeePay", nomor: "0852 9336 9921", atasNama: "I Nyoman Puthut Wijaya" },
    { nama: "GoPay", nomor: "0852 9336 9921", atasNama: "I Nyoman Puthut Wijaya" }
  ],

  // Opsional: gambar QRIS (taruh file di folder website, mis. "qris.png"). Kosongkan bila tidak ada.
  qris: ""
};
