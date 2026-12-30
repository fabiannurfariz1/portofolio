const el = (id) => document.getElementById(id);
const p = data.profil;
el("nama").textContent = p.nama;
el("ringkasan").textContent = p.ringkasan;
el("kontak").innerHTML = [
  p.email && `<a href="mailto:${p.email}">${p.email}</a>`,
  `<a href="${p.github}">GitHub</a>`,
  `<a href="cv.html">Create CV</a>`
].filter(Boolean).join(" · ");

const daftar = (a) => `<ul>${a.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const gambar = (b) => `<figure><a href="${b.gambar}"><img src="${b.gambar}" alt="${b.keterangan}" loading="lazy"></a><figcaption>${b.keterangan}</figcaption></figure>`;

function tampil() {
  const pilihan = location.hash.slice(1);
  const aktif = data.bidang[pilihan] ? pilihan : "";
  el("bidang").innerHTML = [["", "All"], ...Object.entries(data.bidang)]
    .map(([k, v]) => `<button data-k="${k}" aria-pressed="${k === aktif}">${v.nama || v}</button>`).join("");
  const b = data.bidang[aktif];
  el("ringkasan").textContent = b ? b.ringkasan : p.ringkasan;
  const urut = b ? b.urutan : [];
  el("proyek").innerHTML = [...data.proyek].sort((a, c) => urut.indexOf(a.id) - urut.indexOf(c.id))
    .filter((x) => !aktif || x.bidang.includes(aktif))
    .map((x) => `<article>
      <h2>${x.judul}</h2>
      <p class="meta">${x.tim}. ${x.awam.peran}</p>
      <p><b>${x.awam.soal}</b></p>
      ${gambar(x.bukti[x.awam.gambar])}
      ${daftar(x.awam.hasil)}
      <p>${[["demo", "Try the demo"], ["kode", "View code"]].filter(([k]) => x.tautan[k]).map(([k, t]) => `<a class="tombol" href="${x.tautan[k]}">${t}</a>`).join(" ")}</p>
      <details><summary>Technical details</summary>
        <p>My role: ${x.peran}</p><p>${x.masalah}</p>
        ${daftar(x.proses)}${daftar(x.hasil)}<p>${x.keterbatasan}</p><p>Tools: ${x.alat.join(", ")}</p>
        ${x.bukti.filter((b, n) => n !== x.awam.gambar).map(gambar).join("")}
      </details>
    </article>`).join("");
}
el("tentang").innerHTML = `<h2>About me</h2>${p.tentang.map((t) => `<p>${t}</p>`).join("")}`;
el("lain").innerHTML = `<article><h2>More work</h2>${data.lain.map((w) => `<p><b>${w.judul}</b><br>${w.awam}</p>`).join("")}</article>
  <article><h2>Education and activities</h2>
  <p>${p.pendidikan}, ${p.masa}</p><p class="meta">Relevant courses: ${p.matakuliah.join(", ")}</p>
  ${p.organisasi.map((o) => `<p><b>${o.peran}, ${o.nama}</b> (${o.periode})<br>${o.poin}</p>`).join("")}
  <p>Training: ${p.pelatihan.join(", ")}</p><p>Languages: ${p.bahasa}</p></article>`;
el("bidang").onclick = (e) => {
  if (e.target.tagName === "BUTTON") location.hash = e.target.dataset.k;
};
onhashchange = tampil;
tampil();
