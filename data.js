// All portfolio and CV content lives in this file.
const data = {
  "profil": {
    "nama": "Fabian Nur Fariz",
    "email": "fabiannurfariz1@gmail.com",
    "github": "https://github.com/fabiannurfariz1",
    "ringkasan": "Mathematics undergraduate turning real questions into data and AI projects.",
    "pendidikan": "Undergraduate in Mathematics, Universitas Sebelas Maret (UNS)",
    "kota": "Bekasi, Indonesia",
    "masa": "2024–2028 (expected)",
    "ipk": "3.21/4.00",
    "matakuliah": [
      "Data Science",
      "Python Programming",
      "Logic and Set Theory",
      "Mathematical Modelling",
      "Forecasting Mathematics"
    ],
    "organisasi": [
      {
        "nama": "Tenka Community",
        "peran": "Event Organizer",
        "periode": "2025",
        "poin": "Planned and ran Japanese pop-culture events throughout 2025."
      }
    ],
    "pelatihan": [
      "Future Leader School, UNS (Sep – Dec 2024)"
    ],
    "bahasa": "Indonesian; English (good comprehension); Japanese (beginner)",
    "tentang": [
      "I'm Fabian Nur Fariz, a Mathematics undergraduate at Universitas Sebelas Maret (class of 2024) with a strong pull towards technology, AI and data analysis. What is a house in Yogyakarta worth? Should you carry an umbrella tomorrow? I like taking questions like these apart with a mathematician's habits: define the problem, build a model, test it honestly, and say where it fails.",
      "My work spans machine learning, mathematical modelling, forecasting and optimisation. That range lets me look at one problem from several angles instead of reaching for the same tool every time.",
      "I'm a team player who works towards clear solutions, in research projects as well as in organising events. Outside mathematics, I'm learning Japanese."
    ]
  },
  "bidang": {
    "analis": {
      "nama": "Data Analyst",
      "ringkasan": "Aspiring Data Analyst with a mathematics foundation: preparing data, comparing models and turning results into decisions.",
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
      "ringkasan": "Aspiring AI / Machine Learning practitioner who has coded a rain prediction model and built price estimation models in team projects.",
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
      "status": "completed",
      "tim": "Team project, 6 members",
      "peran": "Prepared the modelling data (train/test split, imputation) and built the Linear Regression, Gradient Boosting and XGBoost models.",
      "ringkasan": "Asking-price estimates for houses in Yogyakarta through a web app.",
      "masalah": "House pricing is often subjective, and prices in the data range from IDR 130 million to IDR 42.1 billion.",
      "proses": [
        "Cleaned 2,048 rumah123.com listings (March to May 2024) into 1,579 observations",
        "Exploratory analysis, one-hot encoding and log transformation of price",
        "Compared six regression algorithms with RandomizedSearchCV (25 iterations, 5-fold)",
        "Analysed overfitting and permutation importance",
        "Deployed the XGBoost model as a Streamlit app"
      ],
      "hasil": [
        "XGBoost selected: cross-validation RMSLE 0.353",
        "Test set: R² 0.634, MAE about IDR 587 million, MAPE 24.7%",
        "Land area and building area matter most"
      ],
      "keterbatasan": "Uses listing prices, not transaction prices. The lead over Random Forest (0.354) is very small, and accuracy drops for houses above IDR 5 billion.",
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
          "keterangan": "Price estimation app"
        },
        {
          "gambar": "gambar/rumah-harga-per-kabupaten.png",
          "keterangan": "Price distribution by regency/city"
        },
        {
          "gambar": "gambar/rumah-korelasi.png",
          "keterangan": "Building area has the strongest correlation with price (0.73)"
        }
      ],
      "tautan": {
        "demo": "https://prediksi-harga-rumah-yogyakarta-final-tqx5yqcpdnztrnjq7h9dzx.streamlit.app/",
        "kode": "https://github.com/yasminriyantika-boop/prediksi-harga-rumah-yogyakarta-final"
      },
      "poinCV": [
        "Built Linear Regression, Gradient Boosting and XGBoost models to predict house prices in Yogyakarta (1,579 observations).",
        "The team selected XGBoost as the final model: cross-validation RMSLE 0.353, test R² 0.634."
      ],
      "awam": {
        "soal": "How much is a house in Yogyakarta worth?",
        "peran": "I prepared the data and built three of the price models.",
        "gambar": 0,
        "hasil": [
          "Enter a home's size, rooms and location, and the app gives a rough price.",
          "Land size and building size influence the price the most.",
          "On average, estimates were off by about IDR 590 million, and by more for expensive homes. Treat the result as a starting point."
        ]
      }
    },
    {
      "id": "payung",
      "judul": "Weather Prediction and Umbrella Recommendation Using Perceptron",
      "bidang": [
        "analis",
        "ai"
      ],
      "status": "analysis completed, app is a design",
      "tim": "Team project, 5 members",
      "peran": "Wrote the Perceptron model code.",
      "ringkasan": "Decides whether it will rain tomorrow and advises on taking an umbrella.",
      "masalah": "Only 8.5% of days were followed by rain. A model that always says no rain scores 91.5% accuracy without detecting a single rainy day.",
      "proses": [
        "Cleaned 761 daily weather records into 757 observations",
        "Engineered pressure-change and temperature-range features, standardised with training statistics",
        "Compared standard, Pocket and class-weighted Pocket Perceptrons",
        "Tested with 5-fold cross-validation (20 repeats) and a time-based split",
        "Designed the app architecture and wireframes"
      ],
      "hasil": [
        "Cross-validation: recall 0.807 ± 0.119, balanced accuracy 0.827 ± 0.057, F1 0.471 ± 0.071",
        "Chronological test: recall 0.857, balanced accuracy 0.878",
        "3 p.m. humidity is the dominant feature (normalised weight 0.824)"
      ],
      "keterbatasan": "Precision is 0.336: about one in three umbrella suggestions is followed by rain. Data comes from a single station over about two years.",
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
          "keterangan": "Random test set: 10 of 13 rainy days detected, 14 false alarms"
        },
        {
          "gambar": "gambar/hujan-bobot-fitur.png",
          "keterangan": "Weight of each weather variable"
        },
        {
          "gambar": "gambar/hujan-rancangan-aplikasi.png",
          "keterangan": "Three-screen design, not yet a built app"
        }
      ],
      "tautan": {
        "demo": "",
        "kode": ""
      },
      "poinCV": [
        "Wrote the Perceptron model code to predict rain on imbalanced data (8.5% rainy days).",
        "In the team project, class weighting reached recall 0.807 and balanced accuracy 0.827 in cross-validation."
      ],
      "awam": {
        "soal": "Should you take an umbrella tomorrow?",
        "peran": "I wrote the code for the rain model.",
        "gambar": 2,
        "hasil": [
          "The model catches about 8 out of 10 rainy days.",
          "The trade-off: many of its umbrella warnings turn out to be dry days.",
          "Afternoon humidity was the strongest sign of rain the next day."
        ]
      }
    }
  ],
  "lain": [
    {
      "judul": "Student Food Budget Optimisation",
      "isi": "Group paper using linear programming (two-phase Simplex) on 12 food items with Surakarta prices, checked with SciPy.",
      "bidang": [
        "analis",
        "ai"
      ],
      "awam": "A group paper on how students can meet their daily nutrition needs at the lowest cost."
    },
    {
      "judul": "Smart Traffic Prototype, Surakarta",
      "isi": "Research project linking CCTV vehicle detection (YOLOv8s), a road graph and maximum-flow analysis.",
      "bidang": [
        "ai"
      ],
      "awam": "A research project that uses CCTV to detect vehicles and estimates how much traffic the road network can carry."
    },
    {
      "judul": "Surakarta Population Growth Modelling",
      "isi": "Group study comparing exponential and logistic models on 2019–2025 data, evaluated with MAPE.",
      "bidang": [
        "analis",
        "ai"
      ],
      "awam": "A group study of how Surakarta's population is growing, comparing two ways of projecting it."
    },
    {
      "judul": "Rubber Production Forecasting",
      "isi": "Time series analysis of Indonesian rubber plantation production, comparing forecasting methods.",
      "bidang": [
        "analis"
      ],
      "awam": "A comparison of ways to forecast Indonesian rubber plantation output."
    },
    {
      "judul": "Rice Production Modelling",
      "isi": "Research presentation using a system of differential equations.",
      "bidang": [],
      "awam": "A research presentation on how rice production changes over time."
    }
  ]
};
