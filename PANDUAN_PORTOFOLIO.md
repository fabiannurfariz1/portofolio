# Panduan Lengkap Portofolio & CV Online — Fabian Nur Fariz

> **Lokasi folder proyek di komputer Anda:**  
> `C:\Users\FABIAN\.gemini\antigravity\scratch\portfolio-website`  
> *(Tips: Anda dapat membuka folder ini sebagai **Active Workspace** di editor kode, atau menyalinnya ke folder `Documents` jika ingin lebih mudah ditemukan.)*

Dokumen ini disusun sebagai **lanjutan langsung** dari pekerjaan yang sudah Anda mulai di `portfolio-update-2.zip` (`data.js` dan `app.js`), tanpa mengulang dari awal. Seluruh panduan di sini ditulis dalam Bahasa Indonesia yang sederhana agar mudah diikuti walaupun ini proyek website pertama Anda.

---

## 1. Ringkasan Audit `portfolio-update-2.zip`

Sebelum melanjutkan pembangunan website, isi arsip `portfolio-update-2.zip` diperiksa terlebih dahulu. Di dalam arsip tersebut terdapat dua file inti: **`data.js`** (219 baris) dan **`app.js`** (49 baris).

### A. Kekuatan yang Sudah Sangat Bagus dan Dipertahankan
1. **Satu sumber data terpusat (`data.js`)**: Semua fakta tentang profil, pendidikan (`Undergraduate in Mathematics, Universitas Sebelas Maret (UNS)`, IPK `3.21/4.00`, `Bekasi, Indonesia`, `2024–2028 (expected)`), 5 mata kuliah relevan, pengalaman organisasi (`Tenka Community`), pelatihan (`Future Leader School, UNS`), 2 proyek utama (`harga-rumah` dan `payung`), serta 5 karya akademik tambahan (`data.lain`) tersimpan rapi dalam satu objek JavaScript `const data`.
2. **Penjelasan dua lapis untuk HRD dan pewawancara teknis**: Setiap proyek utama dibuka dengan ringkasan bahasa awam (`awam`: pertanyaan utama, peran pribadi, visual utama, dan 3 poin hasil) agar HRD non-teknis langsung paham, lalu diikuti bagian buka-tutup `<details>` (*Technical details*) untuk pewawancara teknis.
3. **Filter peran berbasis URL hash**: Tombol filter peran (`All`, `Data Analyst` / `#analis`, `AI / Machine Learning` / `#ai`) mengubah ringkasan dan urutan proyek secara otomatis serta menjaga status `aria-pressed`.
4. **Nada ilmiah yang jujur dan anti-hiperbola**: Ukuran data disebut jelas (`1,579 observations`, `757 observations`), metrik evaluasi apa adanya (`RMSLE 0.353`, `R² 0.634`, `recall 0.807 ± 0.119`), dan keterbatasan proyek (`keterbatasan`) dijelaskan secara terbuka.

### B. Kekurangan yang Ditemukan & Telah Diperbaiki pada Website Lanjutan
1. **File tampilan belum ada**: Di dalam zip belum ada `index.html`, `cv.html` (padahal `app.js` sudah mengarahkan ke `cv.html`), `cv.js`, dan `styles.css`. Semuanya sekarang sudah dibuat dan saling terhubung.
2. **6 file gambar belum ada di folder `gambar/`**: `data.js` merujuk ke 6 file `.png`, tetapi file fisiknya belum ikut masuk ke arsip. Untuk sementara, dibuat **6 gambar placeholder yang jelas bertanda `PLACEHOLDER`** agar layout tidak rusak saat dibuka, sekaligus menjadi pengingat file mana saja yang perlu Anda ganti dengan gambar asli.
3. **Tautan proyek `payung` masih kosong**: `tautan.demo` dan `tautan.kode` pada proyek *Weather Prediction and Umbrella Recommendation Using Perceptron* bernilai `""`. Sesuai prinsip kejujuran, tautan tersebut **tidak dikarang**—website menampilkan catatan halus bahwa kode/rancangan tersedia atas permintaan atau belum dipublikasikan, dan akan otomatis berubah menjadi tombol tautan begitu Anda mengisi URL-nya nanti.
4. **Data bagus di `data.js` yang sebelumnya belum ditampilkan oleh `app.js`**:
   - `profil.kota` dan `profil.ipk` belum muncul di halaman utama.
   - `bidang[k].skill` (daftar keahlian seperti Python, pandas, NumPy, scikit-learn, XGBoost) belum ditampilkan.
   - `proyek[].status` dan `proyek[].poinCV` belum terpakai (sekarang `status` tampil di kartu proyek dan `poinCV` otomatis mengisi halaman `cv.html`).
   - `lain[].isi` dan `lain[].bidang` belum dimanfaatkan; sekarang metode teknisnya tampil rapi dan terhubung dengan filter peran.
5. **Perbaikan teknis & keamanan pada `app.js`**:
   - Menambahkan pelindung teks (`escapeHtml`) dan validasi alamat tautan (`safeUrl`) agar HTML tidak rusak jika ada karakter khusus (`<`, `>`, `&`) atau URL tidak aman.
   - Memperbaiki logika pengurutan proyek (`sort`) agar proyek yang tidak tercantum di `urutan` diletakkan di belakang (bukan di paling depan akibat `indexOf === -1`).
   - Menambahkan `target="_blank" rel="noopener noreferrer"` untuk tautan eksternal, tombol pengaman jika gambar gagal dimuat (`onerror`), struktur HTML semantik (`<header>`, `<main>`, `<nav>`, `<section>`, `<footer>`), serta mengganti label `"Create CV"` menjadi `"View / Print CV"` dengan penerusan filter peran (`cv.html#analis` / `cv.html#ai`).
   - Menyediakan kolom opsional siap pakai di `data.js` yang dibiarkan kosong terlebih dahulu (`profil.linkedin`, `profil.ketersediaan`, dan `lain[].tautan`): jika Anda isi nanti, otomatis tampil; jika dibiarkan `""`, tidak muncul berantakan.

---

## 2. Catatan Progres dari Tautan Claude Anda (`#063b4d81`)

Isi lengkap 22 pesan dari tautan catatan Claude Anda (`https://claude.ai/share/063b4d81-acb8-496c-bb1c-047862e5dec8`) sudah ditinjau langsung dan digabungkan dengan progres terbaru di `portfolio-update-2.zip`.

### A. Ringkasan Keputusan di Catatan Claude (Pesan 1–22)
1. **Konsep Utama ("Satu Data, Banyak Versi CV"):** Anda memilih arsitektur sederhana tanpa server berbayar dan tanpa database (menolak database gratis seperti Supabase karena limit *pause* 7 hari tidak aktif), dengan menyimpan semua data di `data.js` lalu memfilternya per bidang kerja dan mencetak CV lewat fitur print browser.
2. **Pemisahan Pengunjung & Admin (Bertahap):** Diputuskan mulai **tanpa login** (Tahap 1: edit `data.js` langsung di GitHub), dan baru mempertimbangkan login admin (**Firebase Auth + Firestore**) nanti jika benar-benar diperlukan.
3. **Hosting Pilihan Anda — Vercel:** Di tengah chat (Pesan 9–22), Anda beralih dari GitHub Pages ke **Vercel** (`Framework Preset: Other`), membuat repository publik bernama **`portofolio`**, menghubungkannya ke Vercel, dan sudah sempat men-deploy halaman awal ke `https://portofolio-azure-kappa-63.vercel.app/`.
4. **Rencana Pengembangan Lanjutan yang Dicatat:**
   - Menambahkan **simulator Perceptron interaktif** di browser pada proyek `payung` (Pesan 12, 14, 22).
   - Menjaga privasi & etika tim (tidak mencantumkan alamat rumah/nomor HP di web publik, dan tidak mengunggah PDF laporan mentah yang memuat NIM anggota tim).
   - Menyiapkan potensi bidang/proyek tambahan untuk masa depan seperti materi mengajar matematika kelas 7 (**Pendidikan**) atau proyek **IoT budidaya sidat** (dengan status *"sedang dikembangkan"*).

### B. Progres yang Sudah Anda Selesaikan Setelah Chat Claude Tersebut
Saat membandingkan catatan Claude dengan `portfolio-update-2.zip`, terlihat Anda sudah langsung menindaklanjuti beberapa PR penting:
- **Email & GitHub profesional:** Anda sudah mengganti email lama (`xhandernepurin@gmail.com`) menjadi **`fabiannurfariz1@gmail.com`** dan memperbarui GitHub ke **`fabiannurfariz1`**.
- **Peran proyek `harga-rumah` sudah dikonfirmasi:** Anda sudah menuliskan peran pribadi secara jelas (*Linear Regression, Gradient Boosting, XGBoost, dan persiapan data*).
- **Konten diperkaya:** Anda sudah menambahkan narasi dua lapis (`awam`), organisasi (`Tenka Community`), pelatihan (`Future Leader School, UNS`), 5 mata kuliah, dan 5 karya akademik di `data.lain`.

---

## 3. Rekomendasi Teknologi & Bahasa Website

### A. Teknologi yang Dipilih: HTML5 + CSS3 + Vanilla JavaScript (Tanpa Build Tools)
Website Anda dilanjutkan dengan **HTML, CSS, dan JavaScript murni** (`index.html`, `cv.html`, `styles.css`, `data.js`, `app.js`, `cv.js`) tanpa framework berat seperti React atau Next.js (selaras dengan keputusan di catatan Claude Anda). Alasannya untuk kondisi Anda saat ini:
- **Melanjutkan aset yang sudah ada**: Langsung menyambung `data.js` dan `app.js` dari `portfolio-update-2.zip` tanpa perlu menulis ulang.
- **Tidak perlu instalasi rumit**: Tidak butuh `npm install`, Node bundler, atau proses *build*. File bisa langsung dilihat dengan klik dua kali (`file://`) karena skrip dimuat sebagai `<script>` klasik (bukan ES module).
- **Mudah diedit pemula**: Untuk memperbarui proyek atau IPK, Anda cukup mengedit satu file (`data.js`) di Notepad, VS Code, atau bahkan langsung di halaman web GitHub.
- **Cocok dengan Vercel maupun GitHub Pages (Gratis 100%)**: Tinggal unggah file ke repository GitHub `portofolio` milik Anda, dan Vercel (atau GitHub Pages) otomatis menayangkan perubahannya tanpa biaya server.

> *Catatan lingkungan komputer Anda:* Di komputer ini sudah terpasang `Python 3` (yang bisa dipakai untuk simulasi server lokal), sedangkan program perintah `git` belum terpasang. Karena itu, bagian publikasi di panduan ini mengutamakan cara **unggah langsung lewat browser di GitHub**, yang paling ramah bagi pemula.

### B. Bahasa Tampilan Website: Tetap Bahasa Inggris (Sementara Panduan Ini Berbahasa Indonesia)
- **Website & CV (`index.html`, `cv.html`) dipertahankan dalam Bahasa Inggris**, mengikuti teks `data.js` Anda yang sudah rapi, lugas, dan alami. Untuk posisi **Data Analyst** dan **AI / Machine Learning**, mayoritas HRD perusahaan teknologi maupun sistem penyaringan CV (ATS) di Indonesia maupun luar negeri lebih terbiasa menilai portofolio dan CV berbahasa Inggris.
- **Seluruh panduan, checklist, dan penjelasan teknis untuk Anda ditulis dalam Bahasa Indonesia** agar tidak ada hambatan saat mempelajari cara mengelola dan mempublikasikan proyek pertama Anda.

---

## 4. Rencana Perbaikan Portofolio (Sebelum vs Sesudah & Tahap Lanjutan)

### Sebelum vs Sesudah Perbaikan Saat Ini

| Aspek | Kondisi Awal (`portfolio-update-2.zip`) | Kondisi Setelah Dilanjutkan Sekarang |
| :--- | :--- | :--- |
| **Halaman Web** | Hanya ada `app.js` & `data.js`; belum bisa dibuka di browser. | Lengkap: `index.html` (dashboard interaktif utama) + `cv.html` (CV siap cetak A4). |
| **Tampilan & Gaya** | Belum ada `styles.css`. | **Dark Mode Atmosferik (*Deep Navy & Ocean Teal*)** dengan *floating pill navbar*, slider pencahayaan **`Glow`** interaktif, kanvas gelombang/koordinat matematika halus, foto kubah `1:1` berpendar, dan efek *spotlight/3D tilt* halus (otomatis mati saat simulator dibuka). |
| **Struktur Keilmuan & Interaktivitas** | Hanya daftar kartu proyek dasar. | Dilengkapi **4 Core Capability Pillars** (bisa diklik untuk memfilter peran), **2 Hidden Interactive Simulators** (prediksi harga rumah Yogyakarta & rekomendasi payung Perceptron), **4-Step Analytical Workflow**, dan **Connected Journey Timeline**. |
| **Kesiapan HRD** | IPK, kota, skill per bidang, dan status proyek belum tampil; belum ada footer ajakan menghubungi. | Header langsung menampilkan identitas, kampus, `Surakarta, Jawa Tengah`, IPK, lencana ketersediaan magang, filter peran ketat (`harga-rumah` = `Data Analyst`, `payung` = `AI / ML`), serta badge logo+username sosmed di footer. |
| **Kualitas Anti-AI-Slop** | Teks proyek di `data.js` sudah jujur dan solid. | Bebas dari gradasi ungu-neon klise AI, bar persentase skill palsu, maupun animasi *scroll-reveal* yang membuat halaman tampak kosong; grafik putih diberi bingkai *soft matted* agar nyaman dilihat di mode gelap. |
| **CV Siap Kirim** | Tombol `"Create CV"` mengarah ke file kosong. | `cv.html` memiliki latar studio gelap senada dashboard namun **lembar kertas CV A4 di tengah tetap putih bersih** agar 100% ramah ATS dan hemat tinta saat dicetak PDF. |
| **Aset Gambar** | 6 file gambar tidak ada (broken image jika dibuka). | 6 gambar penelitian asli + foto profil `profil-fabian.jpg` terpasang lengkap dengan fitur *lightbox* klik-untuk-perbesar. |

### Peta Jalan Perbaikan Berikutnya (Selaras Catatan Claude & Bertahap)
1. **Tahap 1 — Lengkapi Aset Asli & Update Live Site (Prioritas Terdekat):** Ganti 6 gambar placeholder, tambahkan tautan kode untuk proyek `payung`, isi LinkedIn serta status ketersediaan magang/kerja, lalu perbarui repo `portofolio` di GitHub agar deployment Vercel Anda ikut ter-update (serta rapikan subdomain menjadi misal `fabiannurfariz.vercel.app`).
2. **Tahap 2 — Perkaya Bukti Proyek & Fitur Interaktif:**
   - Tambahkan tautan repository/laporan bersih untuk 5 proyek di `data.lain` (`Smart Traffic Prototype`, `Student Food Budget Optimisation`, dll.) bila sudah rapi.
   - Sesuai ide di catatan Claude Anda, tambahkan **simulator Perceptron interaktif** langsung di browser untuk proyek `payung` agar HRD/pewawancara bisa menguji prediksi hujan secara langsung.
3. **Tahap 3 — Ekspansi Bidang & Pembaruan per Semester:** Setiap selesai proyek mata kuliah baru, lomba data, magang, atau ingin membuka bidang baru dari catatan Claude (misalnya materi ajar **Pendidikan** atau proyek **IoT budidaya sidat** berstatus *in development*), cukup tambahkan ke `data.js` dengan pola yang sama (masalah -> proses -> hasil terukur -> keterbatasan jujur).
4. **Tahap 4 *(Opsional Jangka Panjang)* — Admin Dashboard:** Hanya jika suatu saat Anda merasa perlu mengedit isi tanpa lewat GitHub, Anda bisa menambahkan **Firebase Authentication + Firestore** seperti rencana cadangan di catatan Claude Anda.

---

## 5. Daftar Hal yang Harus Disiapkan Pengguna (Checklist Konkret)

Berikut adalah daftar hal nyata yang perlu Anda siapkan agar portofolio ini berubah dari versi siap-pakai menjadi versi 100% otentik milik Anda:

### A. 6 File Gambar Asli untuk Folder `gambar/` *(Sudah Terpasang)*
Semua 6 file gambar `.png` asli dari Anda sudah dimasukkan ke folder `gambar/` dengan nama yang persis sesuai `data.js`:
- [x] `gambar/rumah-aplikasi-streamlit.png`
- [x] `gambar/rumah-harga-per-kabupaten.png`
- [x] `gambar/rumah-korelasi.png`
- [x] `gambar/hujan-matriks-konfusi.png`
- [x] `gambar/hujan-bobot-fitur.png`
- [x] `gambar/hujan-rancangan-aplikasi.png`

### B. Tautan Proyek (`harga-rumah` dan `payung` — *Opsional, Saat Ini Disembunyikan*)
Atas pilihan Anda, tautan Demo & Code proyek sengaja tidak ditampilkan di portofolio maupun CV (`tautan.demo` dan `tautan.kode` dikosongkan, dan catatan *"repository not yet public"* tidak dimunculkan agar tampilan CV tetap ringkas dan rapi).
- Jika suatu saat Anda berubah pikiran dan ingin menampilkan tautan repo pribadi (misalnya untuk `analisis_perceptron.py` atau proyek `harga-rumah`), Anda cukup mengisinya kembali di `tautan.demo` atau `tautan.kode` pada `data.js`.
- **Catatan wawancara:** Pastikan asal data `dataprojekai_fixx.csv` dan penjelasan mengapa *recall* naik (`0.330` -> `0.807`) sementara akurasi total turun setelah *class weighting* tetap siap Anda jelaskan secara lisan bila ditanya pewawancara teknis. **Jangan unggah file PDF laporan mentah** ke tempat publik tanpa izin anggota tim lainnya.

### C. Tautan Opsional untuk 3 Karya di `data.lain`
Jika Anda punya laporan PDF, slide presentasi, atau repository kode yang rapi untuk karya-karya berikut, Anda dapat menambahkan properti `"tautan": "https://..."` di masing-masing objek pada `data.lain`:
- [ ] *Student Food Budget Optimisation*
- [ ] *Smart Traffic Prototype, Surakarta*
- [ ] *Surakarta Population Growth Modelling*

### D. Kelengkapan Profil HRD & Verifikasi Data Diri
- [x] **`profil.linkedin`**: Sudah diisi `https://www.linkedin.com/in/fabian-nur-fariz`.
- [x] **`profil.instagram`**: Sudah diisi `https://www.instagram.com/otoshiro.o`.
- [x] **`profil.foto`**: Sudah dipasang `gambar/profil-fabian.jpg` (rasio `1:1` bentuk kubah di sisi kanan header).
- [x] **`profil.kota`**: Sudah diperbarui ke `Surakarta, Jawa Tengah`.
- [x] **`profil.ketersediaan`**: Sudah diisi `"Open to Data Analyst / AI-ML internships (2026)"`.
- [ ] **Verifikasi berkala**: Pastikan email (`fabiannurfariz1@gmail.com`), akun GitHub (`https://github.com/fabiannurfariz1`), dan IPK terakhir (`3.21/4.00`) selalu diperbarui setiap semester.

### E. Akses Akun Vercel & GitHub untuk Update Online
- [ ] Pastikan Anda masih bisa login ke akun **GitHub (`fabiannurfariz1`)** yang memiliki repository **`portofolio`**, serta login ke **Vercel** yang terhubung dengan proyek `https://portofolio-azure-kappa-63.vercel.app/` (sesuai langkah terakhir di catatan Claude Anda).

---

## 6. Panduan Langkah Demi Langkah untuk Pemula

Ikuti urutan langkah berikut satu per satu dari awal hingga website Anda online.

### Langkah 1: Mengenal Fungsi Setiap File
Di dalam folder `C:\Users\FABIAN\.gemini\antigravity\scratch\portfolio-website`, susunan filenya adalah:

| Nama File / Folder | Fungsinya | Perlu Anda Edit? |
| :--- | :--- | :--- |
| **`data.js`** | Menyimpan seluruh isi teks portofolio & CV (profil, proyek, skill, `pilar`, `alurKerja`, `perjalanan`, organisasi, tautan). | **Ya (paling sering)** setiap ada data/proyek/tonggak perjalanan baru. |
| **`gambar/`** | Tempat menyimpan 6 file gambar PNG proyek + `profil-fabian.jpg`. | **Ya**, bila menambah gambar proyek baru atau mengganti foto profil. |
| **`index.html`** | Kerangka halaman utama website portofolio. | Jarang (hanya jika ingin mengubah judul tab browser/struktur besar). |
| **`cv.html`** | Kerangka halaman CV yang dirancang khusus untuk dicetak ke PDF A4. | Jarang. |
| **`styles.css`** | Mengatur warna, jenis huruf, jarak, tata letak HP/laptop, dan format cetak PDF. | Jarang. |
| **`app.js`** | Mesin kecil yang mengambil isi dari `data.js` lalu menampilkannya ke `index.html` (termasuk filter peran). | Tidak perlu disentuh untuk pembaruan data rutin. |
| **`cv.js`** | Mesin kecil yang mengambil isi dari `data.js` lalu menyusunnya menjadi CV di `cv.html`. | Tidak perlu disentuh untuk pembaruan data rutin. |
| **`PANDUAN_PORTOFOLIO.md`** | File panduan yang sedang Anda baca ini (tidak perlu tampil di menu website). | Hanya untuk referensi Anda. |

---

### Langkah 2: Cara Membuka & Mengecek Website Secara Lokal di Windows
Anda punya dua cara mudah untuk melihat hasil website sebelum diunggah ke internet:

**Cara A — Paling Cepat (Klik Dua Kali):**
1. Buka **File Explorer** dan masuk ke `C:\Users\FABIAN\.gemini\antigravity\scratch\portfolio-website`.
2. Klik dua kali file **`index.html`** (akan terbuka di browser seperti Chrome/Edge).
3. Coba klik tombol filter **`All`**, **`Data Analyst`**, dan **`AI / Machine Learning`**. Perhatikan bahwa alamat di browser berubah menjadi `#analis` atau `#ai`, dan urutan proyek ikut menyesuaikan.
4. Klik **`View / Print CV`** untuk mengecek tampilan halaman CV (`cv.html`).

**Cara B — Simulasi Server Lokal (Disarankan sebelum upload ke GitHub):**  
Karena Python 3 sudah terpasang di laptop Anda, cara ini meniru cara kerja server web asli:
1. Buka **PowerShell** (klik kanan di dalam folder `portfolio-website` -> *Open in Terminal*, atau buka PowerShell lalu ketik perintah di bawah):
   ```powershell
   cd C:\Users\FABIAN\.gemini\antigravity\scratch\portfolio-website
   python -m http.server 8000
   ```
2. Buka browser dan kunjungi alamat: **`http://localhost:8000`**
3. Untuk menghentikannya setelah selesai mengecek, kembali ke jendela PowerShell lalu tekan **`Ctrl + C`**.

---

### Langkah 3: Cara Mengganti 6 Gambar Placeholder dengan Gambar Asli
1. Siapkan 6 gambar asli sesuai daftar di **Bagian 5A**.
2. Pastikan formatnya **`.png`** (jika gambar masih `.jpg`, konversi atau *Save As* sebagai `.png` terlebih dahulu—jangan sekadar mengganti nama ekstensi secara paksa).
3. Pastikan **nama file persis sama** (huruf kecil semua, tanpa spasi, menggunakan tanda hubung `-`), yaitu:
   - `rumah-aplikasi-streamlit.png`
   - `rumah-harga-per-kabupaten.png`
   - `rumah-korelasi.png`
   - `hujan-matriks-konfusi.png`
   - `hujan-bobot-fitur.png`
   - `hujan-rancangan-aplikasi.png`
4. Salin dan timpa (*Replace*) 6 file di dalam folder `gambar\`.
5. Buka ulang `index.html` di browser dan tekan **`Ctrl + F5`** (muat ulang paksa agar gambar lama tidak tersimpan di cache browser).

---

### Langkah 4: Cara Mengedit `data.js` dengan Aman
Anda bisa membuka `data.js` menggunakan **Notepad**, **Notepad++**, atau **VS Code**. Karena `data.js` berbentuk kode JavaScript, perhatikan **3 aturan emas** ini agar website tidak mendadak kosong:
1. **Jangan hapus tanda kutip `"..."`** di awal dan akhir setiap kalimat. Jika di dalam kalimat Bahasa Inggris Anda perlu memakai tanda kutip tunggal seperti `I'm`, itu aman selama pembungkus luarnya memakai tanda kutip ganda `"..."`. Jika ingin memakai tanda kutip ganda di dalam teks, tulis `\"` atau gunakan tanda kutip tunggal `'...'`.
2. **Perhatikan tanda koma `,`** di akhir setiap baris properti (kecuali baris terakhir sebelum kurung kurawal tutup `}` atau kurung siku tutup `]`).
3. **Jangan ubah nama kunci (*key*)** seperti `"nama"`, `"email"`, `"linkedin"`, `"ketersediaan"`, `"tautan"`, `"demo"`, `"kode"`—cukup ubah bagian nilainya di sebelah kanan titik dua `:`.

**Contoh cara mengisi LinkedIn & ketersediaan di bagian `profil`:**
```js
    "nama": "Fabian Nur Fariz",
    "email": "fabiannurfariz1@gmail.com",
    "github": "https://github.com/fabiannurfariz1",
    "linkedin": "https://www.linkedin.com/in/username-anda",
    "ketersediaan": "Open to Data Analyst / AI-ML internships (2026)",
```

**Contoh cara mengisi tautan kode proyek `payung`:**
```js
      "tautan": {
        "demo": "",
        "kode": "https://github.com/fabiannurfariz1/prediksi-hujan-perceptron"
      },
```

**Contoh cara menambah tautan pada salah satu karya di `data.lain`:**
```js
    {
      "judul": "Student Food Budget Optimisation",
      "isi": "Group paper using linear programming (two-phase Simplex) on 12 food items with Surakarta prices, checked with SciPy.",
      "bidang": [
        "analis",
        "ai"
      ],
      "awam": "A group paper on how students can meet their daily nutrition needs at the lowest cost.",
      "tautan": "https://github.com/fabiannurfariz1/optimasi-anggaran-makan"
    },
```

**Jika setelah mengedit halaman mendadak terlihat kosong:**  
- Di browser, tekan **`F12`** -> buka tab **`Console`**. Jika ada tulisan merah *SyntaxError*, berarti ada tanda koma atau tanda kutip yang tertinggal pada baris yang disebutkan di pesan error tersebut.  
- Atau di PowerShell di dalam folder proyek, jalankan `node --check data.js`. Jika tidak keluar pesan error sama sekali, artinya penulisan `data.js` sudah valid.

---

### Langkah 5: Cara Mencetak `cv.html` Menjadi PDF Siap Kirim HRD
Halaman `cv.html` dirancang agar Anda tidak perlu mengetik ulang CV di Word atau Canva setiap kali memperbarui `data.js`:
1. Buka `cv.html` di Chrome atau Edge (atau klik tombol **`View / Print CV`** dari halaman utama).
2. Pilih fokus CV sesuai posisi yang ingin Anda lamar:
   - Klik **`Data Analyst`** (`cv.html#analis`) jika melamar posisi Data Analyst.
   - Klik **`AI / Machine Learning`** (`cv.html#ai`) jika melamar posisi AI / ML.
   - Klik **`All`** jika ingin menampilkan semua karya secara lengkap.
   *(Saat mode `#analis` atau `#ai` aktif, daftar karya tambahan di bagian bawah otomatis disaring ke karya yang relevan agar CV tetap ringkas dan pas untuk 1 halaman A4!)*
3. Klik tombol **`Print / Save as PDF`** di bagian atas (atau tekan **`Ctrl + P`**).
4. Atur jendela cetak browser seperti berikut:
   - **Destination (Tujuan):** `Save as PDF`
   - **Paper size (Ukuran kertas):** `A4`
   - **Margins:** `Default` (karena `styles.css` sudah mengatur margin cetak `@page` secara otomatis)
   - **Headers and footers:** **Matikan / hilangkan centang** agar tanggal dan alamat file komputer tidak ikut tercetak di atas dan bawah kertas PDF.
5. Klik **Save**, lalu beri nama file yang rapi untuk HRD, misalnya: `CV_Fabian_Nur_Fariz_Data_Analyst.pdf`.

---

### Langkah 6: Cara Publikasi & Update Online Gratis (Vercel / GitHub Pages via Browser)
Di catatan Claude Anda (Pesan 17–22), Anda sudah membuat repository GitHub bernama **`portofolio`** dan menghubungkannya ke **Vercel** (`https://portofolio-azure-kappa-63.vercel.app/`). Karena perintah `git` belum terpasang di komputer Anda, cara termudah dan paling aman untuk pemula adalah memperbarui file langsung melalui browser di GitHub—Vercel akan otomatis membangun ulang situs Anda setiap kali ada perubahan.

#### Cara Utama (Disarankan — Melanjutkan Repo `portofolio` + Vercel Anda):
1. **Login ke GitHub** menggunakan akun Anda (`https://github.com/fabiannurfariz1`) lalu buka repository **`portofolio`** yang sudah Anda buat sebelumnya.
2. **Unggah File Website Terbaru**:
   - Klik **`Add file`** -> **`Upload files`**.
   - Buka File Explorer ke folder `C:\Users\FABIAN\.gemini\antigravity\scratch\portfolio-website`.
   - Pilih file-file website (`index.html`, `cv.html`, `styles.css`, `data.js`, `app.js`, `cv.js`) **beserta folder `gambar`** sekaligus, lalu seret (*drag and drop*) ke kotak unggahan di browser GitHub (file dengan nama sama seperti `index.html` akan otomatis diperbarui).  
     *(Catatan: `PANDUAN_PORTOFOLIO.md` tidak wajib diunggah ke web publik, boleh disisihkan saja agar repository tetap bersih.)*
   - Pastikan semua file dan isi folder `gambar/` terlihat dalam daftar unggahan.
   - Di bagian bawah (*Commit changes*), ketik pesan singkat seperti `Update portfolio with CV page, styles, and modular JS`, lalu klik **`Commit changes`**.
3. **Cek Deploy Otomatis di Vercel**:
   - Tunggu sekitar 30–60 detik; Vercel otomatis mengambil versi terbaru dari GitHub dan menayangkannya di `https://portofolio-azure-kappa-63.vercel.app/`.
   - *(Tips dari catatan Claude Anda):* Jika ingin alamat link lebih profesional untuk CV, masuk ke dashboard proyek di Vercel -> **`Settings`** -> **`Domains`**, lalu edit domain `.vercel.app` Anda menjadi nama yang lebih rapi seperti **`fabiannurfariz.vercel.app`** (jika masih tersedia).

#### Cara Alternatif (Jika Ingin Pakai GitHub Pages):
1. Jika Anda ingin memakai GitHub Pages (misalnya di repository `fabiannurfariz1.github.io` atau repo `portofolio`), buka tab **`Settings`** -> **`Pages`** di GitHub.
2. Pada **Source**, pilih **`Deploy from a branch`**, lalu pilih branch **`main`** dan folder **`/ (root)`**, kemudian klik **`Save`**.
3. Tunggu 1–3 menit hingga muncul alamat *"Your site is live at ..."*.

> *Opsi lanjutan di masa depan:* Jika nanti Anda sering memperbarui proyek dan bosan mengunggah lewat browser, Anda dapat memasang **GitHub Desktop** (aplikasi gratis dengan tampilan tombol visual, tanpa perlu menghafal perintah terminal) atau menginstal **Git for Windows** (`git` CLI).

---

### Langkah 7: Checklist Akhir Sebelum Membagikan Link ke HRD / LinkedIn
Sebelum mencantumkan link portofolio Anda di CV, lamaran magang, atau profil LinkedIn, periksa seluruh poin ini satu per satu:

- [x] Tidak ada lagi gambar yang masih bertuliskan **`PLACEHOLDER`** (semua 6 gambar di `gambar/` sudah diganti visual asli proyek Anda).
- [x] Seluruh gambar terbaca jelas, tidak terpotong, dan label grafik (sumbu X/Y, angka) terlihat tajam.
- [x] Tautan Demo & Code proyek sudah dibersihkan dari halaman utama dan CV sesuai pilihan Anda.
- [ ] Halaman utama sudah dicek di ukuran layar HP (lewat *Inspect Element* di browser atau dibuka langsung di HP setelah publish) dan tidak ada teks yang meluber ke samping.
- [ ] File PDF hasil cetak dari `cv.html` sudah dibuka dan dibaca ulang: margin rapi, tautan panjang tidak terpotong keluar halaman A4, dan tidak ada teks tanggal/path komputer di pinggir halaman.
- [x] `profil.linkedin` (`https://www.linkedin.com/in/fabian-nur-fariz`) dan `profil.ketersediaan` (`Open to Data Analyst / AI-ML internships (2026)`) sudah diisi; pastikan email (`fabiannurfariz1@gmail.com`) aktif dan siap menerima pesan dari HRD.
- [ ] Anda sudah mengecek link Vercel (`https://portofolio-azure-kappa-63.vercel.app/` atau subdomain pilihan Anda) maupun GitHub Pages dalam mode **Incognito / Private Browser** untuk memastikan orang lain (HRD) melihat tampilan yang persis sama tanpa perlu login.
