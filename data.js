// Semua isi portofolio dan CV ada di file ini.
const data = {
  "profil": {
    "nama": "Fabian Nur Fariz",
    "email": "fabiannurfariz1@gmail.com",
    "github": "https://github.com/fabiannurfariz1",
    "ringkasan": "Mahasiswa S1 Matematika UNS angkatan 2024 yang tertarik pada teknologi, AI, dan analisis data. Terbiasa bekerja dalam tim untuk memahami masalah dan menentukan solusinya.",
    "pendidikan": "S1 Matematika, FMIPA Universitas Sebelas Maret",
    "kota": "Bekasi",
    "masa": "2024–2028 (perkiraan)",
    "ipk": "3,21/4,00",
    "matakuliah": [
      "Data Sains",
      "Pemrograman dengan Python",
      "Logika Himpunan",
      "Pemodelan Matematika",
      "Matematika Peramalan"
    ],
    "organisasi": [
      {
        "nama": "Tenka Community",
        "peran": "Event Organizer",
        "periode": "2025",
        "poin": "Merencanakan dan menjalankan rangkaian acara bertema Jepang sepanjang 2025."
      }
    ],
    "pelatihan": [
      "Future Leader School UNS"
    ],
    "bahasa": "Indonesia; Inggris (memahami cukup baik); Jepang (mulai belajar)"
  },
  "bidang": {
    "analis": {
      "nama": "Data Analyst",
      "ringkasan": "Mahasiswa S1 Matematika UNS angkatan 2024 yang tertarik pada analisis data. Terbiasa bekerja dalam tim menyiapkan data, membandingkan model, dan menentukan solusi dari hasilnya.",
      "urutan": [
        "harga-rumah",
        "payung"
      ],
      "skill": [
        "Python",
        "pandas",
        "NumPy",
        "Matplotlib",
        "scikit-learn"
      ]
    },
    "ai": {
      "nama": "AI / Machine Learning",
      "ringkasan": "Mahasiswa S1 Matematika UNS angkatan 2024 yang tertarik pada AI. Dalam proyek tim, menulis kode model Perceptron dan membangun model regresi.",
      "urutan": [
        "payung",
        "harga-rumah"
      ],
      "skill": [
        "Python",
        "scikit-learn",
        "XGBoost",
        "NumPy",
        "pandas"
      ]
    }
  },
  "proyek": [
    {
      "id": "harga-rumah",
      "judul": "Yogyakarta House Price Prediction Using Machine Learning",
      "bidang": [
        "analis",
        "ai"
      ],
      "status": "selesai",
      "tim": "Proyek kelompok, 6 orang",
      "peran": "Menyiapkan data pemodelan (pembagian latih/uji, imputasi) serta membangun Linear Regression, Gradient Boosting, dan XGBoost.",
      "ringkasan": "Perkiraan harga penawaran rumah di DI Yogyakarta lewat aplikasi web.",
      "masalah": "Penentuan harga rumah sering subjektif, sementara harga di data berkisar dari Rp130 juta sampai Rp42,1 miliar.",
      "proses": [
        "Membersihkan 2.048 baris iklan rumah123.com (Maret sampai Mei 2024) menjadi 1.579 observasi",
        "Analisis eksploratif, one-hot encoding, dan transformasi logaritmik pada harga",
        "Membandingkan enam algoritma regresi dengan RandomizedSearchCV (25 iterasi, 5-fold)",
        "Menganalisis overfitting dan Permutation Importance",
        "Memasang model XGBoost ke aplikasi Streamlit"
      ],
      "hasil": [
        "XGBoost dipilih: RMSLE validasi silang 0,353",
        "Pada data uji: R² 0,634, MAE sekitar Rp587 juta, MAPE 24,7%",
        "Luas tanah dan luas bangunan paling berpengaruh"
      ],
      "keterbatasan": "Memakai harga iklan, bukan harga transaksi. Unggul sangat tipis dari Random Forest (0,354) dan kurang akurat untuk rumah di atas Rp5 miliar.",
      "alat": [
        "Python",
        "pandas",
        "NumPy",
        "scikit-learn",
        "XGBoost",
        "Matplotlib",
        "Seaborn",
        "Streamlit"
      ],
      "bukti": [
        {
          "gambar": "gambar/rumah-aplikasi-streamlit.png",
          "keterangan": "Aplikasi estimasi harga"
        },
        {
          "gambar": "gambar/rumah-harga-per-kabupaten.png",
          "keterangan": "Sebaran harga per kabupaten/kota"
        },
        {
          "gambar": "gambar/rumah-korelasi.png",
          "keterangan": "Luas bangunan berkorelasi paling kuat dengan harga (0,73)"
        }
      ],
      "tautan": {
        "demo": "https://prediksi-harga-rumah-yogyakarta-final-tqx5yqcpdnztrnjq7h9dzx.streamlit.app/",
        "kode": "https://github.com/yasminriyantika-boop/prediksi-harga-rumah-yogyakarta-final"
      },
      "poinCV": [
        "Membangun model Linear Regression, Gradient Boosting, dan XGBoost untuk prediksi harga rumah di DI Yogyakarta (1.579 observasi).",
        "XGBoost terpilih sebagai model akhir tim dengan RMSLE validasi silang 0,353 dan R² uji 0,634."
      ]
    },
    {
      "id": "payung",
      "judul": "Weather Prediction and Umbrella Recommendation Using Perceptron",
      "bidang": [
        "analis",
        "ai"
      ],
      "status": "analisis selesai, aplikasi masih rancangan",
      "tim": "Proyek kelompok, 5 orang",
      "peran": "Menulis kode model Perceptron.",
      "ringkasan": "Menentukan apakah besok hujan, lalu menyarankan perlu tidaknya membawa payung.",
      "masalah": "Hanya 8,5% hari yang diikuti hujan. Model yang selalu menebak tidak hujan berakurasi 91,5% tanpa mendeteksi satu pun hari hujan.",
      "proses": [
        "Membersihkan 761 catatan cuaca harian menjadi 757 observasi",
        "Membuat fitur dPressure dan RentangSuhu, lalu standardisasi memakai statistik data latih",
        "Membandingkan Perceptron standar, Pocket, dan Pocket dengan pembobotan kelas",
        "Menguji dengan validasi silang 5-fold (20 ulangan) dan pembagian berdasarkan waktu",
        "Merancang arsitektur dan wireframe aplikasi"
      ],
      "hasil": [
        "Validasi silang: recall 0,807 ± 0,119, akurasi seimbang 0,827 ± 0,057, F1 0,471 ± 0,071",
        "Uji kronologis: recall 0,857, akurasi seimbang 0,878",
        "Kelembapan pukul 15.00 paling dominan (bobot ternormalisasi 0,824)"
      ],
      "keterbatasan": "Presisi 0,336: sekitar satu dari tiga saran membawa payung diikuti hujan. Data hanya dari satu stasiun selama sekitar dua tahun.",
      "alat": [
        "Python",
        "NumPy",
        "pandas",
        "scikit-learn",
        "Matplotlib"
      ],
      "bukti": [
        {
          "gambar": "gambar/hujan-matriks-konfusi.png",
          "keterangan": "Data uji acak: 10 dari 13 hari hujan terdeteksi, 14 alarm palsu"
        },
        {
          "gambar": "gambar/hujan-bobot-fitur.png",
          "keterangan": "Bobot tiap variabel cuaca"
        },
        {
          "gambar": "gambar/hujan-rancangan-aplikasi.png",
          "keterangan": "Rancangan tiga layar, belum menjadi aplikasi"
        }
      ],
      "tautan": {
        "demo": "",
        "kode": ""
      },
      "poinCV": [
        "Menulis kode model Perceptron untuk prediksi hujan pada data yang tidak seimbang (8,5% hari hujan).",
        "Dalam proyek tim, pembobotan kelas menghasilkan recall 0,807 dan akurasi seimbang 0,827 pada validasi silang."
      ]
    }
  ]
};
