const el = (id) => document.getElementById(id);
const p = data.profil;
el("nama").textContent = p.nama;
el("ringkasan").textContent = p.ringkasan;
el("kontak").innerHTML = [
  p.email && `<a href="mailto:${p.email}">${p.email}</a>`,
  `<a href="${p.github}">GitHub</a>`,
  `<a href="cv.html">Buat CV</a>`
].filter(Boolean).join(" · ");

const daftar = (a) => `<ul>${a.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const gambar = (b) => `<figure><a href="${b.gambar}"><img src="${b.gambar}" alt="${b.keterangan}" loading="lazy"></a><figcaption>${b.keterangan}</figcaption></figure>`;

function tampil() {
  const pilihan = location.hash.slice(1);
  const aktif = data.bidang[pilihan] ? pilihan : "";
  el("bidang").innerHTML = [["", "Semua"], ...Object.entries(data.bidang)]
    .map(([k, v]) => `<button data-k="${k}" aria-pressed="${k === aktif}">${v.nama || v}</button>`).join("");
  const b = data.bidang[aktif];
  el("ringkasan").textContent = b ? b.ringkasan : p.ringkasan;
  const urut = b ? b.urutan : [];
  el("proyek").innerHTML = [...data.proyek].sort((a, c) => urut.indexOf(a.id) - urut.indexOf(c.id))
    .filter((x) => !aktif || x.bidang.includes(aktif))
    .map((x) => `<article>
      <h2>${x.judul}</h2>
      <p class="meta">${x.tim}. Peran saya: ${x.peran}</p>
      <p>${x.masalah}</p>
      ${gambar(x.bukti[0])}
      ${daftar(x.hasil)}
      <details><summary>Proses, keterbatasan, dan bukti lain</summary>
        ${daftar(x.proses)}<p>${x.keterbatasan}</p>${x.bukti.slice(1).map(gambar).join("")}
      </details>
      <p>${x.alat.join(", ")}</p>
      <p>${[["demo", "Coba demo"], ["kode", "Lihat kode"]].filter(([k]) => x.tautan[k]).map(([k, t]) => `<a class="tombol" href="${x.tautan[k]}">${t}</a>`).join(" ")}</p>
    </article>`).join("");
}
el("lain").innerHTML = `<article><h2>Pendidikan dan kegiatan</h2>
  <p>${p.pendidikan}, ${p.masa}</p><p class="meta">Mata kuliah relevan: ${p.matakuliah.join(", ")}</p>
  ${p.organisasi.map((o) => `<p><b>${o.peran}, ${o.nama}</b> (${o.periode})<br>${o.poin}</p>`).join("")}
  <p>Pelatihan: ${p.pelatihan.join(", ")}</p><p>Bahasa: ${p.bahasa}</p></article>`;
el("bidang").onclick = (e) => {
  if (e.target.tagName === "BUTTON") location.hash = e.target.dataset.k;
};
onhashchange = tampil;
tampil();
