/* Pembuat kode lisensi di HP. Kunci pembuat TIDAK ada di berkas ini maupun di situs: ia datang dari
   QR di komputer penjual, terenkripsi kata sandi, dan hanya terbuka di memori selama dipakai. */
(function(){
  "use strict";
  const $ = s => document.querySelector(s);
  let top_ = true; try { top_ = window.top === window.self; } catch(e){ top_ = false; }
  const h = location.hostname;
  if (!top_ || !(h === "inyomanwijaya02-coder.github.io" || h === "localhost" || h === "127.0.0.1")) { document.body.textContent = "Bukan halaman resmi. Jangan masukkan kata sandi di sini."; return; }

  const UNDUH = "https://inyomanwijaya02-coder.github.io/weddingsorter-web/#unduh", HARI_COBA = 3;
  const te = new TextEncoder(), td = new TextDecoder();

  // ---------- Ed25519 (RFC 8032) ----------
  const P = 2n**255n - 19n, L = 2n**252n + 27742317777372353535851937790883648493n;
  const mod = (a, m = P) => { const r = a % m; return r < 0n ? r + m : r; };
  const pw = (b, e) => { let r = 1n; b = mod(b); while (e > 0n) { if (e & 1n) r = r * b % P; b = b * b % P; e >>= 1n; } return r; };
  const D = mod(-121665n * pw(121666n, P - 2n)), I = pw(2n, (P - 1n) / 4n);
  const add = (p, q) => { const a = mod((p[1]-p[0])*(q[1]-q[0])), b = mod((p[1]+p[0])*(q[1]+q[0])), c = mod(2n*p[3]*q[3]*D), d = mod(2n*p[2]*q[2]), e = b-a, f = d-c, g = d+c, k = b+a;
    return [mod(e*f), mod(g*k), mod(f*g), mod(e*k)]; };
  const mul = (s, p) => { let q = [0n,1n,1n,0n]; while (s > 0n) { if (s & 1n) q = add(q, p); p = add(p, p); s >>= 1n; } return q; };
  const le = b => { let n = 0n; for (let i = b.length - 1; i >= 0; i--) n = n << 8n | BigInt(b[i]); return n; };
  const toLe = n => { const b = new Uint8Array(32); for (let i = 0; i < 32; i++) { b[i] = Number(n & 255n); n >>= 8n; } return b; };
  const point = b => { const s = b.slice(); const sg = BigInt(s[31] >> 7); s[31] &= 127; const y = le(s); if (y >= P) return null;
    const x2 = mod((y*y - 1n) * pw(D*y*y + 1n, P - 2n)); let x = pw(x2, (P + 3n) / 8n); if (mod(x*x - x2)) x = mod(x * I); if (mod(x*x - x2)) return null;
    if ((x & 1n) !== sg) x = mod(-x); return [x, y, 1n, mod(x*y)]; };
  const enc = p => { const z = pw(p[2], P - 2n), x = mod(p[0]*z), b = toLe(mod(p[1]*z)); b[31] |= Number(x & 1n) << 7; return b; };
  const G = point(Uint8Array.from([0x58].concat(Array(31).fill(0x66))));
  const cat = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of a) { r.set(x, o); o += x.length; } return r; };
  const H = async (alg, ...a) => new Uint8Array(await crypto.subtle.digest(alg, cat(...a)));
  async function pubOf(seed){ const k = await H("SHA-512", seed); k[0] &= 248; k[31] = k[31] & 127 | 64; return { a: le(k.slice(0,32)), pre: k.slice(32), pub: enc(mul(le(k.slice(0,32)), G)) }; }
  async function sign(K, m){ const r = mod(le(await H("SHA-512", K.pre, m)), L), R = enc(mul(r, G)); const k = mod(le(await H("SHA-512", R, K.pub, m)), L); return cat(R, toLe(mod(r + k * K.a, L))); }
  async function verify(pub, m, sig){ const A = point(pub), R = point(sig.slice(0,32)), s = le(sig.slice(32)); if (!A || !R || s >= L) return false;
    const k = mod(le(await H("SHA-512", sig.slice(0,32), pub, m)), L), p = mul(s, G), q = add(R, mul(k, A)); return !mod(p[0]*q[2] - q[0]*p[2]) && !mod(p[1]*q[2] - q[1]*p[2]); }

  // ---------- format kode (sama dengan wedding_sorter/license.py) ----------
  const AB = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const b32 = b => { let o = "", v = 0, n = 0; for (const x of b) { v = v << 8 | x; n += 8; while (n >= 5) { o += AB[v >> (n -= 5) & 31]; v &= (1 << n) - 1; } } return n ? o + AB[v << (5 - n) & 31] : o; };
  const un32 = s => { const o = []; let v = 0, n = 0; for (const c of s.toUpperCase().replace(/0/g,"O").replace(/1/g,"I").replace(/8/g,"B")) { const i = AB.indexOf(c); if (i < 0) throw Error("huruf tidak dikenal: " + c); v = v << 5 | i; n += 5; if (n >= 8) { o.push(v >> (n -= 8) & 255); v &= (1 << n) - 1; } } return Uint8Array.from(o); };
  const CTX = te.encode("WPS-LIC-v1|"), E0 = Date.UTC(2020, 0, 1) / 864e5;
  const p2 = n => String(n).padStart(2, "0");
  const iso = d => `${d[0]}-${p2(d[1])}-${p2(d[2])}`;                       // tanggal = [tahun, bulan, hari]
  const hari = s => { const [y,m,d] = s.split("-").map(Number); return Date.UTC(y, m-1, d) / 864e5 - E0; };
  const dari = n => { const d = new Date((n + E0) * 864e5); return iso([d.getUTCFullYear(), d.getUTCMonth()+1, d.getUTCDate()]); };
  const kini = () => { const d = new Date(); return iso([d.getFullYear(), d.getMonth()+1, d.getDate()]); };
  const plusBulan = (s, n) => { let [y,m,d] = s.split("-").map(Number); m += n - 1; y += Math.floor(m / 12); m = m % 12 + 1; return iso([y, m, Math.min(d, new Date(Date.UTC(y, m, 0)).getUTCDate())]); };
  const tgl = s => { const [y,m,d] = s.split("-").map(Number); return `${d} ${["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"][m-1]} ${y}`; };
  const devFmt = b => b32(b).match(/.{4}/g).join("-");
  function devParse(s){ let b; try { b = un32(s.replace(/[^a-z0-9]/gi, "")); } catch(e){ throw Error("Kode Perangkat salah: " + e.message); } if (b.length !== 10 || s.replace(/[^a-z0-9]/gi, "").length !== 16) throw Error("Kode Perangkat harus 16 huruf/angka."); return b; }
  function pack(dev, iss, exp, nama){ const n = te.encode(nama).slice(0, 40); return cat(Uint8Array.from([1]), dev, Uint8Array.from([iss >> 8, iss & 255, exp >> 8, exp & 255]), n); }
  const hex = b => [...b].map(x => x.toString(16).padStart(2, "0")).join("");
  const idLisensi = async payload => hex(await H("SHA-256", payload)).slice(0, 16);
  const bongkar = key => { const raw = un32(key.replace(/\s/g, "").toUpperCase().replace(/^WPS1-/, "").replace(/-/g, "")); if (raw.length < 79) throw Error("kode terpotong"); return [raw.slice(0, -64), raw.slice(-64)]; };
  async function bacaKode(key){ const [p, s] = bongkar(key); if (!await verify(K.pub, cat(CTX, p), s)) throw Error("tanda tangan salah");
    return { kode_perangkat: devFmt(p.slice(1, 11)), terbit: dari(p[11] << 8 | p[12]), berlaku_sampai: dari(p[13] << 8 | p[14]), nama: td.decode(p.slice(15)) }; }

  // ---------- brankas: semua yang tersimpan di HP terenkripsi ----------
  const LS = "wps_lisensi_hp", b64 = b => btoa(String.fromCharCode(...b)), un64 = s => Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")), c => c.charCodeAt(0));
  let K = null, kunciAes = null, data = { rows: [], baru: [] }, dicabut = new Set(), tunda = null, terakhir = 0;
  const muat = () => { try { return JSON.parse(localStorage.getItem(LS)); } catch(e){ return null; } };
  async function buka(blob, sandi){ // blob = garam16 + iv12 + AES-GCM(benih32)
    const b = un64(blob); if (b.length !== 76) throw Error("Kode sambungan tidak lengkap.");
    const dk = await crypto.subtle.importKey("raw", te.encode(sandi.normalize("NFC")), "PBKDF2", false, ["deriveKey"]);
    const aes = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: b.slice(0,16), iterations: 600000 }, dk, { name: "AES-GCM", length: 256 }, false, ["encrypt","decrypt"]);
    let seed; try { seed = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(16,28) }, aes, b.slice(28))); } catch(e){ throw Error("Kata sandi salah."); }
    return [await pubOf(seed), aes]; }
  async function simpan(){ const s = muat(), iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, kunciAes, te.encode(JSON.stringify(data))));
    let o = ""; for (let i = 0; i < ct.length; i += 8192) o += String.fromCharCode(...ct.subarray(i, i + 8192)); s.iv = b64(iv); s.isi = btoa(o); localStorage.setItem(LS, JSON.stringify(s)); }

  const lihat = v => ["#vSetup","#vBuka","#vUtama"].forEach(x => $(x).hidden = x !== v);
  const say = (id, t, k = "") => { const e = $(id); e.hidden = !t; e.textContent = t || ""; e.className = "msg " + k; };
  function kunciLagi(){ K = kunciAes = null; data = { rows: [], baru: [] }; $("#daftar").textContent = ""; $("#hasil").value = ""; $("#vHasil").hidden = true; $("#fBuat").reset(); say("#info"); say("#mPesan"); $("#kunci").hidden = true; mulai(); }
  function mulai(){ const s = muat(); $("#sandi").value = "";
    if (tunda) { $("#tBuka").textContent = "Sambungkan HP ini"; $("#kBuka").textContent = "Masukkan kata sandi yang baru Anda buat di komputer."; $("#bLepas").hidden = true; lihat("#vBuka"); }
    else if (s && s.kunci) { $("#tBuka").textContent = "Buka kunci"; $("#kBuka").textContent = ""; $("#bLepas").hidden = false; lihat("#vBuka"); }
    else lihat("#vSetup"); }
  function dariAlamat(){ const m = location.hash.match(/k=([\w-]{100,})/); if (m) { tunda = m[1]; history.replaceState(null, "", location.pathname); if (K) kunciLagi(); return true; } }

  $("#bKode").onclick = () => { const m = $("#kode").value.match(/(?:k=|^\s*)([\w-]{100,})\s*$/); if (!m) return say("#mSetup", "Kode sambungan tidak dikenali.", "bad"); tunda = m[1]; $("#kode").value = ""; say("#mSetup"); mulai(); };
  $("#vBuka").addEventListener("submit", async e => { e.preventDefault(); const b = $("#bBuka"); b.disabled = true; b.textContent = "Membuka…"; say("#mBuka");
    try { const s = muat(), [k, a] = await buka(tunda || s.kunci, $("#sandi").value);
      let lama = { rows: [], baru: [] };
      if (tunda) { // sambung ulang: daftar lama hanya bisa dibawa bila sandinya masih sama
        if (s && s.isi) { try { const [, a0] = await buka(s.kunci, $("#sandi").value); lama = await isi(s, a0); } catch(_) { if (!confirm("HP ini sudah pernah tersambung dengan kata sandi lain. Data pelanggan di HP yang belum disalin ke komputer akan hilang. Lanjutkan?")) throw Error("Dibatalkan."); } }
        localStorage.setItem(LS, JSON.stringify({ kunci: tunda })); tunda = null;
        if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
        K = k; kunciAes = a; data = lama; await simpan();
      } else { data = s.isi ? await isi(s, a) : lama; K = k; kunciAes = a; }
      $("#sandi").value = ""; $("#kunci").hidden = false; terakhir = Date.now(); lihat("#vUtama"); await ambilStatus(); gambar(); cek();
    } catch(x){ say("#mBuka", x.message, "bad"); }
    b.disabled = false; b.textContent = "Buka"; });
  async function isi(s, a){ return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: un64(s.iv) }, a, un64(s.isi)))); }
  $("#bLepas").onclick = () => { if (confirm("Hapus kunci dan daftar pelanggan dari HP ini? Data yang belum disalin ke komputer akan hilang.")) { localStorage.removeItem(LS); mulai(); } };
  $("#kunci").onclick = kunciLagi;
  ["pointerdown","keydown"].forEach(e => addEventListener(e, () => { if (K && Date.now() - terakhir > 6e5) kunciLagi(); terakhir = Date.now(); }, true));
  setInterval(() => { if (K && Date.now() - terakhir > 6e5) kunciLagi(); }, 15000);
  addEventListener("visibilitychange", () => { if (!document.hidden && K && Date.now() - terakhir > 6e5) kunciLagi(); });
  addEventListener("hashchange", () => { if (dariAlamat()) mulai(); });

  async function ambilStatus(){ try { const d = await (await fetch("../status.json?x=" + Date.now(), { cache: "no-store" })).json(), raw = un64(d.data);
      if (await verify(K.pub, cat(te.encode("WPS-STATUS-v1|"), raw), un64(d.sig))) dicabut = new Set(JSON.parse(td.decode(raw)).dicabut); } catch(e){}
    for (const r of data.rows) r.off = dicabut.has(await idLisensi(bongkar(r.kode_lisensi)[0])); }

  // ---------- aturan (sama dengan tools/lisensi_admin.py) ----------
  const waNorm = w => w.replace(/\D/g, "").replace(/^0/, "62"), dn = s => s.replace(/[^a-z0-9]/gi, "").toUpperCase();
  const riwayat = (wa, dev) => { const w = waNorm(wa), d = dn(dev); return data.rows.filter(r => w && waNorm(r.wa) === w || d && dn(r.kode_perangkat) === d); };
  const jenis = () => $("input[name=jenis]:checked").value;
  const setJenis = v => { $(`input[name=jenis][value=${v}]`).checked = true; };
  const sampaiAkhir = dev => data.rows.filter(r => dn(r.kode_perangkat) === dn(dev) && !r.off).map(r => r.berlaku_sampai).sort().pop();
  async function buat(nama, wa, dev, bulan, jn){
    nama = nama.trim().replace(/^[=+\-@]+/, "").trim(); if (!nama) throw Error("Nama wajib diisi.");
    const d = devParse(dev), kode = devFmt(d), now = kini();
    if (jn === "coba") { if (waNorm(wa).length < 10) throw Error("Nomor WhatsApp wajib diisi untuk coba gratis."); const h = riwayat(wa, kode);
      if (h.length) throw Error(`Komputer / nomor ini sudah pernah ${h[h.length-1].jenis === "coba" ? "mencoba gratis" : "berlangganan"} (s/d ${tgl(h[h.length-1].berlaku_sampai)}). Coba gratis hanya sekali.`); bulan = 0; }
    const last = sampaiAkhir(kode); let exp = hari(jn === "coba" ? dari(hari(now) + HARI_COBA) : plusBulan(last && last >= now ? last : now, bulan)), p;
    while (dicabut.has(await idLisensi(p = pack(d, hari(now), exp, nama)))) exp++;
    const sig = await sign(K, cat(CTX, p)); if (!await verify(K.pub, cat(CTX, p), sig)) throw Error("Gagal membuat kode, coba lagi.");
    const t = new Date(), r = { dibuat: `${now} ${p2(t.getHours())}:${p2(t.getMinutes())}`, nama, wa: wa.trim(), kode_perangkat: kode, jenis: jn, bulan, berlaku_sampai: dari(exp), kode_lisensi: "WPS1-" + b32(cat(p, sig)) };
    data.rows.push(r); data.baru.push(r.kode_lisensi); await simpan(); return r; }
  const pesan = r => r.jenis === "coba"
    ? `Halo ${r.nama}, selamat mencoba Wedding Photo Sorter!\n\nLink unduh aplikasi:\n${UNDUH}\n\nKode coba gratis ${HARI_COBA} hari (berlaku s/d ${tgl(r.berlaku_sampai)}):\n\n${r.kode_lisensi}\n\nCara aktivasi: buka aplikasi → salin seluruh kode di atas → klik Tempel → Aktifkan.\n\nSemua fitur terbuka. Kalau ada kendala, balas saja pesan ini. Kalau cocok dan mau lanjut, promo pengguna baru tetap berlaku untuk Anda.`
    : `Halo ${r.nama}, terima kasih! Pembayaran sudah kami terima.\n\nLink unduh aplikasi:\n${UNDUH}\n\nKode lisensi Anda (berlaku s/d ${tgl(r.berlaku_sampai)}):\n\n${r.kode_lisensi}\n\nCara aktivasi: buka aplikasi → salin seluruh kode di atas → klik Tempel → Aktifkan.`;

  // ---------- layar utama ----------
  function cek(){ const j = jenis(), wa = $("#wa").value, dev = $("#dev").value; $("#fBulan").hidden = j === "coba";
    const semua = wa.trim() || dev.trim() ? riwayat(wa, dev) : [], bayar = semua.filter(r => r.jenis !== "coba"), last = dev.trim() && sampaiAkhir(dev);
    if (!wa.trim() && !dev.trim()) say("#info");
    else if (j === "coba") semua.length ? say("#info", "Sudah pernah mencoba atau berlangganan. Coba gratis hanya sekali.", "bad") : say("#info", "Belum pernah mencoba: boleh coba gratis.", "ok");
    else if (j === "baru" && bayar.length) say("#info", `Sudah pernah berlangganan (${bayar.length}×). Tidak berhak promo pengguna pertama.`, "bad");
    else if (semua.length) say("#info", (bayar.length ? "Pelanggan lama." : "Sudah mencoba gratis, berhak promo pengguna baru.") + (last && last >= kini() ? ` Masa aktif lama s/d ${tgl(last)}, dihitung lanjut dari tanggal itu.` : ""), "ok");
    else say("#info", j === "perpanjang" ? "Tidak ada di daftar HP ini. Samakan data dengan komputer dulu supaya sisa harinya ikut dihitung." : "Pelanggan baru di daftar HP ini.", j === "perpanjang" ? "" : "ok"); }
  ["#wa","#dev"].forEach(i => $(i).addEventListener("input", cek)); document.querySelectorAll("input[name=jenis]").forEach(r => r.addEventListener("change", cek));
  $("#dev").addEventListener("blur", e => { const v = dn(e.target.value); if (v.length === 16) e.target.value = v.match(/.{4}/g).join("-"); });
  $("#pesan").addEventListener("input", e => { const t = e.target.value, g = r => (t.match(r) || [])[1]; let n = 0; const set = (id, v) => { if (v && v.trim()) { $(id).value = v.trim(); n++; } };
    set("#nama", g(/^\W*Nama:[ \t]*(.+)$/im)); set("#wa", g(/^\W*WhatsApp:[ \t]*([+\d][\d\s-]{8,})/im)); set("#dev", g(/\b([A-Z0-9]{4}(?:-[A-Z0-9]{4}){3})(?![-A-Z0-9])/i));
    const b = g(/\((\d+) bulan\)/i); if (b && $(`#bulan option[value="${b}"]`)) $("#bulan").value = b;
    if (/coba gratis/i.test(t)) setJenis("coba"); else if (/Perpanjangan/i.test(t)) setJenis("perpanjang"); else if (/Langganan pertama/i.test(t)) setJenis("baru");
    const tot = g(/Total transfer:[ \t]*(Rp[\d.]+)/i), ke = g(/^\W*Ke:[ \t]*(\S+)/im);
    say("#mPesan", !t.trim() ? "" : !n ? "Data tidak ditemukan di pesan ini. Isi sendiri di bawah." : tot ? `Cek dulu uang masuk: ${tot}${ke ? " di " + ke : ""}, cocok sampai 3 digit terakhir.` : "Data terisi. Periksa lagi sebelum membuat kode.", n || !t.trim() ? "" : "bad"); cek(); });
  $("#fBuat").addEventListener("submit", async e => { e.preventDefault(); say("#mBuat"); const b = e.submitter || $("#fBuat .p"); b.disabled = true;
    try { const r = await buat($("#nama").value, $("#wa").value, $("#dev").value, +$("#bulan").value, jenis()); tampil(r); $("#fBuat").reset(); say("#mPesan"); say("#info"); $("#fBulan").hidden = false; gambar(); $("#vHasil").scrollIntoView({ behavior: "smooth" }); }
    catch(x){ say("#mBuat", x.message, "bad"); } b.disabled = false; });
  function tampil(r){ $("#tHasil").textContent = `Kode ${r.nama} siap, s/d ${tgl(r.berlaku_sampai)}`; $("#hasil").value = pesan(r); const w = waNorm(r.wa); $("#bWa").href = `https://wa.me/${w.length >= 10 ? w : ""}?text=${encodeURIComponent(pesan(r))}`; $("#vHasil").hidden = false; }
  async function salin(t){ try { await navigator.clipboard.writeText(t); return true; } catch(e){ return false; } }
  $("#bSalin").onclick = async () => { const ok = await salin($("#hasil").value); if (!ok) $("#hasil").select(); $("#bSalin").textContent = ok ? "Tersalin ✓" : "Salin manual"; setTimeout(() => $("#bSalin").textContent = "Salin", 1800); };
  function gambar(){ const m = new Map(); for (const r of data.rows) { const o = m.get(r.kode_perangkat); if (!o || r.berlaku_sampai >= o.berlaku_sampai) m.set(r.kode_perangkat, r); }
    const box = $("#daftar"); box.textContent = ""; const now = hari(kini());
    [...m.values()].sort((a, b) => a.berlaku_sampai < b.berlaku_sampai ? -1 : 1).forEach(r => { const s = hari(r.berlaku_sampai) - now, b = document.createElement("button"); b.type = "button"; b.className = "item";
      const l = document.createElement("span"), n = document.createElement("b"), w = document.createElement("span"), k = document.createElement("span"); n.textContent = r.nama; w.className = "m"; w.textContent = r.wa || r.kode_perangkat; l.append(n, w);
      k.className = "r" + (s >= 0 && s <= 5 ? " red" : ""); k.textContent = (r.off ? "dicabut" : s < 0 ? "habis" : s + " hari") + (r.jenis === "coba" ? " (coba)" : ""); b.append(l, k);
      b.onclick = () => { $("#nama").value = r.nama; $("#wa").value = r.wa; $("#dev").value = r.kode_perangkat; setJenis(riwayat(r.wa, r.kode_perangkat).some(x => x.jenis !== "coba") ? "perpanjang" : "baru"); cek(); $("#fBuat").scrollIntoView({ behavior: "smooth" }); }; box.append(b); });
    if (!m.size) box.innerHTML = '<p class="m" style="margin-top:8px">Belum ada. Pelanggan muncul setelah kode dibuat, atau setelah data komputer dimasukkan.</p>';
    $("#nBaru").textContent = data.baru.length ? `(${data.baru.length} belum disalin)` : ""; }

  // ---------- samakan data ----------
  $("#bKirim").onclick = async () => { const t = "WPSDATA:" + JSON.stringify(data.rows.map(({ off, ...r }) => r)); if (!data.rows.length) return say("#mSync", "Belum ada data di HP ini.");
    if (await salin(t)) { data.baru = []; await simpan(); gambar(); say("#mSync", "Tersalin. Tempel di chat WhatsApp Anda sendiri.", "ok"); } else { $("#terima").value = t; $("#terima").select(); say("#mSync", "Salin teks di atas secara manual.", "bad"); } };
  $("#bTerima").onclick = async () => { try { const t = $("#terima").value.trim(), rows = JSON.parse(t.slice(t.indexOf("WPSDATA:") + 8)); if (!t.includes("WPSDATA:") || !Array.isArray(rows)) throw 0;
      const ada = new Set(data.rows.map(r => r.kode_lisensi)); let n = 0, x = 0;
      for (const r of rows) { if (ada.has(r.kode_lisensi)) continue; try { const v = await bacaKode(r.kode_lisensi); data.rows.push({ dibuat: String(r.dibuat || v.terbit), nama: v.nama, wa: String(r.wa || ""), kode_perangkat: v.kode_perangkat, jenis: String(r.jenis || "baru"), bulan: +r.bulan || 0, berlaku_sampai: v.berlaku_sampai, kode_lisensi: r.kode_lisensi }); n++; } catch(e){ x++; } }
      data.rows.sort((a, b) => a.dibuat < b.dibuat ? -1 : 1); await simpan(); await ambilStatus(); gambar(); $("#terima").value = ""; say("#mSync", `${n} data baru masuk.` + (x ? ` ${x} dilewati karena kodenya tidak sah.` : ""), x ? "bad" : "ok");
    } catch(e){ say("#mSync", "Data tidak dikenali. Salin utuh dari komputer.", "bad"); } };

  if (!window.crypto || !crypto.subtle) { lihat("#vSetup"); say("#mSetup", "Browser ini terlalu lama. Perbarui Chrome atau Safari.", "bad"); return; }
  dariAlamat(); mulai();
})();
