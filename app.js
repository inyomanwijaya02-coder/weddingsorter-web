(function(){
  // ---- penjaga: halaman tiruan / halaman yang dibingkai situs lain tidak boleh menerima pembayaran ----
  const RESMI = "https://inyomanwijaya02-coder.github.io/weddingsorter-web/";
  const h = location.hostname;
  const asli = (h === new URL(RESMI).hostname && location.pathname.startsWith("/weddingsorter-web"))
    || h === "localhost" || h === "127.0.0.1" || location.protocol === "file:";
  let dibingkai = true;
  try { dibingkai = window.top !== window.self; } catch(e){}
  if (!asli || dibingkai) {
    document.body.innerHTML = '<div style="max-width:560px;margin:14vh auto;padding:24px;text-align:center;font-size:18px;line-height:1.6"><h2 style="margin-bottom:12px">Ini bukan halaman resmi</h2><p>Jangan transfer lewat halaman ini. Buka Wedding Photo Sorter di alamat resminya:</p><p style="margin-top:18px"><a target="_top" style="font-weight:700;overflow-wrap:anywhere" href="' + RESMI + '">' + RESMI + '</a></p></div>';
    return;
  }
  const T = window.TOKO;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const rp = n => "Rp" + n.toLocaleString("id-ID");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const store = {
    get(){ try { return JSON.parse(localStorage.getItem("wps_order") || "null"); } catch(e){ return null; } },
    set(v){ try { localStorage.setItem("wps_order", JSON.stringify(v)); } catch(e){} },
    del(){ try { localStorage.removeItem("wps_order"); } catch(e){} }
  };
  const check = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2f7a4f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  const hargaPromo = p => Math.round(p.harga * (100 - (p.promoPertama || 0)) / 100);
  const normalOf = p => (T.paket[0].harga / (T.paket[0].bulan || 1)) * (p.bulan || 1);
  const brandColor = {BCA:"#0b5aa6",BRI:"#00529c",Mandiri:"#0a3d78",BNI:"#f15a23",BSI:"#00a39d",DANA:"#118eea",GoPay:"#00a5cf",OVO:"#4c3494",ShopeePay:"#ee4d2d",LinkAja:"#e82529"};

  // ---- isi teks umum ----
  if (!T.siap) $("#demoBar").hidden = false;
  $$("[data-nama]").forEach(e => e.textContent = T.namaProduk);
  $$("[data-aktivasi]").forEach(e => e.textContent = T.waktuAktivasi);
  $("#yr").textContent = new Date().getFullYear();
  if (T.linkUnduhWindows || T.linkUnduhMac || T.linkUnduhMacIntel) {
    $("#unduh").hidden = false;
    [["#dlWin", T.linkUnduhWindows], ["#dlMac", T.linkUnduhMac], ["#dlMacIntel", T.linkUnduhMacIntel]]
      .forEach(([id, url]) => { if (url) { $(id).href = url; $(id).hidden = false; } });
    $("#devHint").textContent = "Belum memasang aplikasi? Unduh dulu di bagian Unduh aplikasi, atau kosongkan dan kirim kodenya nanti lewat WhatsApp.";
  }
  $("#resmiNama").textContent = [...new Set([...T.bank, ...T.ewallet].map(x => x.atasNama).filter(Boolean))].join(" / ");
  if (T.sha256 && T.sha256.length) {
    $("#shaList").innerHTML = T.sha256.map(x => "<p><b>" + esc(x.file) + "</b><br>" + esc(x.kode) + "</p>").join("");
    $("#sha").hidden = false;
  }
  if (T.cobaGratisHari > 0) {
    $$("[data-hari]").forEach(e => e.textContent = T.cobaGratisHari);
    $$("[data-coba]").forEach(e => e.hidden = false);
    $$("[data-tanpa-coba]").forEach(e => e.hidden = true);
  }
  const P0 = T.paket[0];
  $$("[data-promo]").forEach(e => e.textContent = (P0.promoPertama || 0) + "%");
  $$("[data-harga]").forEach(e => e.textContent = rp(P0.harga) + " " + P0.periode);
  if (P0.promoPertama) {
    $("#finalP").textContent = "Bulan pertama cuma " + rp(hargaPromo(P0)) + " (hemat " + P0.promoPertama + "%), selanjutnya " + rp(P0.harga) + " " + P0.periode + ". Bayar lewat transfer bank atau e-wallet.";
    $("#heroPromo").innerHTML = "🎉 Pengguna baru: bulan pertama <b>" + rp(hargaPromo(P0)) + "</b> <s>" + rp(P0.harga) + "</s>";
    $("#heroPromo").hidden = false;
  } else $$("#fJenis,[data-promo-only]").forEach(e => e.hidden = true);
  const waLokal = "0" + T.whatsapp.replace(/^62/, "");
  const waTampil = waLokal.replace(/^(\d{4})(\d{4})(\d+)$/, "$1-$2-$3");
  const waLink = "https://wa.me/" + T.whatsapp + "?text=" + encodeURIComponent("Halo admin " + T.namaProduk + ", saya mau tanya.");
  $("#waFoot").href = waLink;
  $("#waFoot").target = "_blank";
  $("#waFoot").textContent = "WhatsApp " + waTampil;
  $("#waFloat").href = waLink;
  if (T.email) $("#mailFoot").innerHTML = ' · <a href="mailto:' + esc(T.email) + '">' + esc(T.email) + '</a>';
  addEventListener("scroll", () => $("#nav").classList.toggle("scrolled", scrollY > 8), {passive:true});

  // ---- mock folder hasil ----
  const folders = [
    ["good","01_Pose_Pengantin",16],["good","02_Momen",52],["good","03_Keluarga_dan_Tamu",44],
    ["dup","_Duplikat_Mirip",441],["bad","_BAD_Mata_Merem",6],["bad","_BAD_Blur",1]
  ];
  $("#folders").innerHTML = folders.map(([k,n,c]) =>
    `<div class="fold ${k}"><span>${k==="good"?"📂":k==="dup"?"🗂️":"⚠️"}</span><span>${n}</span><em>${c}</em><div class="bar"><span data-w="${Math.max(2,c/441*100)}"></span></div></div>`).join("");
  requestAnimationFrame(() => setTimeout(() => $$(".fold .bar span").forEach(b => b.style.width = b.dataset.w + "%"), 250));

  // ---- kartu harga ----
  if (T.paket.length === 1) $("#plans").classList.add("single");
  $("#plans").innerHTML = T.paket.map(p => `
    <div class="plan${p.unggulan ? " hot" : ""}">
      ${p.promoPertama ? `<span class="tag">Pengguna baru hemat ${p.promoPertama}%</span>` : p.hemat ? `<span class="tag alt">Hemat ${p.hemat}%</span>` : p.label ? `<span class="tag">${esc(p.label)}</span>` : ""}
      <h3>${esc(p.nama)}</h3><p class="ket">${esc(p.ket || "")}</p>
      ${p.promoPertama ? `
      <div class="price promo"><s>${rp(p.harga)}</s><b>${rp(hargaPromo(p))}</b><span>bulan pertama</span></div>
      <p class="after">Selanjutnya ${rp(p.harga)} ${esc(p.periode)}</p>` :
      normalOf(p) > p.harga ? `
      <div class="price promo"><s>${rp(normalOf(p))}</s><b>${rp(p.harga)}</b><span>${esc(p.periode)}</span></div>
      <p class="after">Setara <b>${rp(Math.round(p.harga / p.bulan))}</b> / bulan · hemat ${rp(normalOf(p) - p.harga)}</p>` :
      `<div class="price"><b>${rp(p.harga)}</b><span>${esc(p.periode)}</span></div>`}
      <ul>${p.fitur.map(f => `<li>${check}<span>${esc(f)}</span></li>`).join("")}</ul>
      <button class="btn ${p.unggulan ? "btn-primary" : "btn-ghost"} btn-block" data-buy="${esc(p.id)}">Pilih paket ${esc(p.nama)}</button>
    </div>`).join("");
  $("#payChips").innerHTML = [...T.bank, ...T.ewallet].map(a => `<span class="chip">${esc(a.nama)}</span>`).join("") + (T.qris ? '<span class="chip">QRIS</span>' : "");

  // ---- checkout ----
  let order = null, tab = "bank";
  const ovl = $("#ovl");
  $("#planOpts").innerHTML = T.paket.map(p =>
    `<label class="opt"><input type="radio" name="plan" value="${esc(p.id)}"><span>${esc(p.nama)}<small>${rp(p.harga)}</small></span></label>`).join("");
  const planOf = id => T.paket.find(p => p.id === id) || T.paket[0];
  if (T.paket.length === 1) $("#fPlan").hidden = true;
  const curPlan = () => planOf((document.querySelector('input[name=plan]:checked') || {}).value);
  const isBaru = () => (document.querySelector('input[name=jenis]:checked') || {}).value === "baru";
  const hargaFor = p => (isBaru() && p.promoPertama) ? hargaPromo(p) : p.harga;
  function syncSum(){
    const p = curPlan();
    $("#promoLbl").textContent = p.promoPertama ? "Hemat " + p.promoPertama + "% bulan pertama" : "Belum pernah berlangganan";
    $("#renewLbl").textContent = p.promoPertama ? rp(p.harga) + " " + p.periode : "Sudah pernah berlangganan";
    $("#jenisNote").hidden = !!p.promoPertama || !T.paket.some(x => x.promoPertama);
    const promo = isBaru() && p.promoPertama;
    const coret = promo ? p.harga : (normalOf(p) > p.harga ? normalOf(p) : 0);
    $("#sumNama").innerHTML = "Paket " + esc(p.nama) + (promo ? " · bulan pertama" : " " + esc(p.periode));
    $("#sumHarga").innerHTML = (coret ? `<s class="muted" style="font-weight:500;margin-right:6px">${rp(coret)}</s>` : "") + rp(hargaFor(p));
  }
  $("#s1").addEventListener("change", syncSum);

  function go(step){
    [1,2,3].forEach(i => { $("#s"+i).classList.toggle("on", i===step); $("#p"+i).classList.toggle("on", i<=step); });
    $("#shTitle").textContent = ["Data pemesan","Pembayaran","Konfirmasi"][step-1];
    ovl.querySelector(".sheet").scrollTop = 0;
    if (order) { order.step = step; store.set(order); }
  }
  let lastFocus = null;
  function open(planId){
    lastFocus = document.activeElement;
    const saved = store.get();
    if (!planId && saved) { order = saved; renderPay(); go(saved.step || 2); }
    else {
      order = null;
      const r = document.querySelector(`input[name=plan][value="${planId}"]`) || document.querySelector("input[name=plan]");
      r.checked = true; syncSum(); go(1);
      setTimeout(() => $("#nama").focus(), 60);
    }
    ovl.classList.add("open"); document.body.style.overflow = "hidden";
    $("#resume").classList.remove("show");
  }
  function close(){
    ovl.classList.remove("open"); document.body.style.overflow = "";
    showResume();
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-buy]"); if (b) open(b.dataset.buy);
    if (e.target.closest("[data-back]")) go(order && order.step === 3 ? 2 : 1);
  });
  $("#close").onclick = close;
  ovl.addEventListener("click", e => { if (e.target === ovl) close(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && ovl.classList.contains("open")) close(); });

  function valid(){
    let ok = true;
    const set = (id, bad) => { $(id).classList.toggle("invalid", bad); if (bad) ok = false; };
    set("#fNama", $("#nama").value.trim().length < 2);
    set("#fWa", $("#wa").value.replace(/\D/g,"").length < 10);
    const em = $("#email").value.trim();
    set("#fEmail", em !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em));
    const dv = $("#dev").value.replace(/[^a-z0-9]/gi,"");
    set("#fDev", dv !== "" && dv.length !== 16);
    if (!ok) { const f = $("#s1 .field.invalid input"); if (f) f.focus(); }
    return ok;
  }
  ["#dev","#cDev"].forEach(id => $(id).addEventListener("blur", e => {
    const v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"");
    if (v.length === 16) e.target.value = v.match(/.{4}/g).join("-");
  }));
  ["#nama","#wa","#email","#dev","#cNama","#cDev"].forEach(id => $(id).addEventListener("input", e => e.target.closest(".field").classList.remove("invalid")));

  // ---- coba gratis ----
  (() => {
    const ua = navigator.userAgent, hp = /Android|iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const mac = /Macintosh/.test(ua) && !hp;
    const opsi = [["Windows", T.linkUnduhWindows], ["Mac (Apple M1–M4)", T.linkUnduhMac], ["Mac (Intel)", T.linkUnduhMacIntel]].filter(o => o[1]);
    const link = location.origin + location.pathname + "#coba";
    $("#cBantu").href = "https://wa.me/" + T.whatsapp + "?text=" + encodeURIComponent("Halo, saya mau coba gratis " + T.cobaGratisHari + " hari " + T.namaProduk + ", tapi belum memasang aplikasinya. Mohon dibantu.\n\nNama: \nKomputer saya (Windows / Mac): ");
    $("#hpNote").hidden = !hp;
    $("#hpKirim").href = "https://wa.me/?text=" + encodeURIComponent("Buka di komputer untuk coba gratis " + T.namaProduk + ": " + link);
    $("#hpSalin").onclick = () => copyText(link);
    if (!opsi.length) { $("#cDlAlt").innerHTML = 'Link unduh dikirim lewat WhatsApp.'; return; }
    // Windows jadi tombol utama; pengguna Mac melihat kedua pilihan Mac karena jenis chip tidak bisa dideteksi dengan pasti
    const utama = opsi.find(o => mac ? /Apple/.test(o[0]) : o[0] === "Windows") || opsi[0];
    $("#cDl1").textContent = "Unduh untuk " + utama[0]; $("#cDl1").href = utama[1]; $("#cDl1").hidden = false;
    if (hp) $("#cDl1").className = "btn btn-ghost";
    $("#cDlAlt").innerHTML = opsi.filter(o => o !== utama).map(o => `<a href="${esc(o[1])}">${esc(o[0])}</a>`).join(" · ");
    if ($("#cDlAlt").innerHTML) $("#cDlAlt").innerHTML = "Atau: " + $("#cDlAlt").innerHTML;
  })();
  $("#fCoba").addEventListener("submit", e => {
    e.preventDefault();
    const nama = $("#cNama").value.trim(), dv = $("#cDev").value.toUpperCase().replace(/[^A-Z0-9]/g,"");
    $("#cNama").closest(".field").classList.toggle("invalid", nama.length < 2);
    $("#cDev").closest(".field").classList.toggle("invalid", dv.length !== 16);
    const bad = $("#fCoba .field.invalid input");
    if (bad) { bad.focus(); return; }
    const url = "https://wa.me/" + T.whatsapp + "?text=" + encodeURIComponent(
`Halo, saya mau coba gratis ${T.cobaGratisHari} hari ${T.namaProduk}.

Nama: ${nama}
Kode Perangkat: ${dv.match(/.{4}/g).join("-")}

Terima kasih!`);
    if (!window.open(url, "_blank")) location.href = url;
  });

  $("#s1").addEventListener("submit", e => {
    e.preventDefault();
    if (!valid()) return;
    const p = planOf(document.querySelector("input[name=plan]:checked").value);
    const now = new Date();
    const kode = T.pakaiKodeUnik ? Math.floor(Math.random()*899)+101 : 0;
    const pad = n => String(n).padStart(2,"0");
    order = {
      id: "WPS-" + String(now.getFullYear()).slice(2) + pad(now.getMonth()+1) + pad(now.getDate()) + "-" + Math.random().toString(36).slice(2,6).toUpperCase(),
      plan: p.id, nama: $("#nama").value.trim(), wa: $("#wa").value.trim(), email: $("#email").value.trim(),
      os: document.querySelector("input[name=os]:checked").value,
      dev: (v => v.length === 16 ? v.match(/.{4}/g).join("-") : "")($("#dev").value.toUpperCase().replace(/[^A-Z0-9]/g,"")),
      jenis: isBaru() ? (p.promoPertama ? "Langganan pertama (promo " + p.promoPertama + "%)" : "Langganan pertama") : "Perpanjangan",
      harga: hargaFor(p), kode, total: hargaFor(p) + kode,
      batas: now.getTime() + T.batasBayarJam*3600e3, metode: null, step: 2
    };
    store.set(order); renderPay(); go(2);
  });

  function accounts(){ return tab === "bank" ? T.bank : T.ewallet; }
  function renderPay(){
    $("#amt").textContent = rp(order.total);
    // tampilkan total dengan 3 digit terakhir disorot
    if (order.kode) { const s = rp(order.total); $("#amt").innerHTML = esc(s.slice(0,-3)) + "<u>" + esc(s.slice(-3)) + "</u>"; }
    $("#amtHint").textContent = order.kode
      ? "Termasuk kode unik " + order.kode + " supaya transfer Anda cepat dikenali. Mohon transfer sampai 3 digit terakhir."
      : "Mohon transfer sesuai nominal.";
    $("#oid1").textContent = order.id;
    $("#deadline").textContent = new Date(order.batas).toLocaleString("id-ID",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
    if (order.metode) tab = [...T.bank].some(a => a.nama === order.metode) ? "bank" : "ewallet";
    if (!T.ewallet.length) tab = "bank";
    $$(".tabs button").forEach(b => { b.classList.toggle("on", b.dataset.tab === tab); b.hidden = (b.dataset.tab === "ewallet" ? !T.ewallet.length : !T.bank.length); });
    renderAcc();
    if (T.qris) { $("#qrisBox").hidden = tab !== "ewallet"; $("#qrisImg").src = T.qris; }
  }
  function renderAcc(){
    const list = accounts();
    if (!order.metode || !list.some(a => a.nama === order.metode)) order.metode = list[0] && list[0].nama;
    $("#accList").innerHTML = list.map((a,i) => `
      <label class="acct${a.nama===order.metode?" sel":""}">
        <input type="radio" name="acct" value="${esc(a.nama)}" ${a.nama===order.metode?"checked":""}>
        <span class="logo" style="background:${brandColor[a.nama]||"#1d1a16"}">${esc(({ShopeePay:"SPay",GoPay:"GoPay",LinkAja:"Link",Mandiri:"MDR"})[a.nama] || a.nama.slice(0,4).toUpperCase())}</span>
        <span class="acct-info"><b>${esc(a.nama)}</b><span class="no">${esc(a.nomor)}</span>${a.atasNama ? `<small>a.n. ${esc(a.atasNama)}</small>` : ""}</span>
        <button type="button" class="copy" data-copy="${esc(a.nomor.replace(/\s/g,""))}">Salin</button>
      </label>`).join("");
  }
  $(".tabs").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    tab = b.dataset.tab; order.metode = null; renderPay(); store.set(order);
  });
  $("#accList").addEventListener("change", e => { order.metode = e.target.value; store.set(order); renderAcc(); });

  function toast(msg){ const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 1800); }
  async function copyText(txt, btn){
    try { await navigator.clipboard.writeText(txt); }
    catch(e){ const ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
    if (btn){ btn.textContent = "Tersalin ✓"; btn.classList.add("done"); setTimeout(() => { btn.textContent = "Salin"; btn.classList.remove("done"); }, 1600); }
    toast("Tersalin: " + txt);
  }
  document.addEventListener("click", e => {
    const c = e.target.closest("[data-copy]"); if (c){ e.preventDefault(); copyText(c.dataset.copy, c); }
    const a = e.target.closest("[data-copy-amt]"); if (a) copyText(String(order.total), a);
  });

  $("#paid").onclick = () => {
    const p = planOf(order.plan);
    const acc = [...T.bank, ...T.ewallet].find(a => a.nama === order.metode) || {};
    const msg =
`Halo, saya sudah transfer untuk langganan ${T.namaProduk}.

No. pesanan: ${order.id}
Paket: ${p.nama} (${p.bulan || 1} bulan) — ${order.jenis}
Harga: ${rp(order.harga)}
Total transfer: ${rp(order.total)}
Ke: ${acc.nama || "-"} ${acc.nomor || ""}
Nama: ${order.nama}
WhatsApp: ${order.wa}${order.email ? "\nEmail: " + order.email : ""}
Komputer: ${order.os}
Kode Perangkat: ${order.dev || "(belum pasang aplikasi — mohon kirim link unduh)"}

Bukti transfer saya lampirkan. Terima kasih!`;
    $("#waBtn").href = "https://wa.me/" + T.whatsapp + "?text=" + encodeURIComponent(msg);
    $("#recap").innerHTML = `Pesanan <span class="order-id">${esc(order.id)}</span> · ${esc(p.nama)} · <b>${rp(order.total)}</b> ke ${esc(acc.nama||"-")}`;
    go(3);
  };
  $("#waBtn").addEventListener("click", () => { setTimeout(() => { store.del(); }, 500); });

  // ---- pengingat pesanan yang belum selesai ----
  function showResume(){
    const o = store.get();
    if (o && o.batas > Date.now()) { $("#resumeId").textContent = o.id; $("#resume").classList.add("show"); }
    else { if (o) store.del(); $("#resume").classList.remove("show"); }
  }
  $("#resumeBtn").onclick = () => open();
  $("#resumeX").onclick = () => { $("#resume").classList.remove("show"); };
  showResume();
})();
