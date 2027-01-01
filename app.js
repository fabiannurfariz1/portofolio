(function () {
  "use strict";

  const el = (id) => document.getElementById(id);

  const escapeHtml = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const safeUrl = (raw) => {
    const url = String(raw ?? "").trim();
    if (!url) return "";
    if (/^#[a-zA-Z0-9_-]*$/.test(url)) return url;
    if (/^(index|cv)\.html(#[-a-zA-Z0-9_]*)?$/.test(url)) return url;
    if (/^gambar\/[a-zA-Z0-9._\-\/]+$/.test(url) && !url.includes("..")) return url;
    if (/^mailto:[^\s<>"']+$/i.test(url)) return url;
    try {
      const parsed = new URL(url);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.href;
      }
    } catch (_) {
      return "";
    }
    return "";
  };

  const FALLBACK_SVG =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">' +
        '<rect width="800" height="450" fill="#0f1b2e" stroke="#38bdf8" stroke-width="2"/>' +
        '<text x="400" y="215" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="600" fill="#f1f5f9">Image unavailable</text>' +
        '<text x="400" y="248" text-anchor="middle" font-family="monospace" font-size="14" fill="#94a3b8">Check file path in gambar/</text>' +
      "</svg>"
    );

  if (typeof window !== "undefined") {
    window.__portfolioFallbackImg = FALLBACK_SVG;
  }

  if (typeof data === "undefined" || !data || !data.profil) {
    return;
  }

  const p = data.profil;

  const setText = (id, text) => {
    const node = el(id);
    if (node) node.textContent = text;
  };

  const setHtml = (id, html) => {
    const node = el(id);
    if (node) node.innerHTML = html;
  };

  const daftarHtml = (items) => {
    if (!Array.isArray(items) || items.length === 0) return "";
    return `<ul>${items.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>`;
  };

  const gambarHtml = (b) => {
    if (!b) return "";
    const src = safeUrl(b.gambar) || FALLBACK_SVG;
    const rawCaption = b.keterangan || "Project visual";
    const alt = escapeHtml(rawCaption);
    const imgTag = `<img src="${escapeHtml(src)}" alt="${alt}" loading="lazy" onerror="this.onerror=null;this.src=window.__portfolioFallbackImg;">`;
    const body = safeUrl(b.gambar)
      ? `<button type="button" class="figure-zoom-btn" data-lightbox-src="${escapeHtml(src)}" data-lightbox-caption="${alt}">${imgTag}</button>`
      : imgTag;
    return `<figure class="project-figure">${body}<figcaption>${alt}</figcaption></figure>`;
  };

  const thumbHtml = (b) => {
    if (!b) return "";
    const src = safeUrl(b.gambar) || FALLBACK_SVG;
    const alt = escapeHtml(b.keterangan || "Project visual");
    return `<button type="button" class="thumb-btn" data-lightbox-src="${escapeHtml(src)}" data-lightbox-caption="${alt}">
      <img src="${escapeHtml(src)}" alt="${alt}" loading="lazy" onerror="this.onerror=null;this.src=window.__portfolioFallbackImg;">
      <span class="thumb-caption">${alt}</span>
    </button>`;
  };

  const getActiveRole = () => {
    const rawHash = (typeof location !== "undefined" ? location.hash : "").slice(1);
    return data.bidang && Object.prototype.hasOwnProperty.call(data.bidang, rawHash)
      ? rawHash
      : "";
  };

  const buildCvHref = (aktif) => (aktif ? `cv.html#${aktif}` : "cv.html");

  const getCvLabel = (aktif) => {
    if (aktif === "analis") return "View Data Analyst CV";
    if (aktif === "ai") return "View AI / ML CV";
    return "View / Print CV";
  };

  // Interactive Perceptron simulator state & parameters (weights measured from hujan-bobot-fitur.png)
  const SIM_WEIGHTS = {
    Humidity3pm: 0.824,
    Rainfall: 0.318,
    Temp3pm: 0.184,
    WindSpeed3pm: 0.143,
    RainToday: -0.007,
    Humidity9am: -0.085,
    WindSpeed9am: -0.130,
    RentangSuhu: -0.150,
    Pressure3pm: -0.186,
    dPressure: -0.287
  };

  const SIM_SCALES = {
    Humidity3pm: [52, 20],
    Rainfall: [2.5, 6.0],
    Temp3pm: [27.0, 4.5],
    WindSpeed3pm: [18.0, 7.5],
    RainToday: [0.2, 0.4],
    Humidity9am: [72.0, 15.0],
    WindSpeed9am: [14.0, 7.0],
    RentangSuhu: [6.0, 3.2],
    Pressure3pm: [1013.0, 5.5],
    dPressure: [-1.5, 2.5]
  };

  const SIM_BIAS = 0.05;

  const SIM_PRESETS = {
    rainy: {
      Rainfall: 6.4,
      RainToday: 1,
      WindSpeed9am: 20.0,
      WindSpeed3pm: 25.0,
      Humidity9am: 82.0,
      Humidity3pm: 80.0,
      Pressure9am: 1013.8,
      Pressure3pm: 1009.0,
      Temp9am: 19.8,
      Temp3pm: 24.5
    },
    sunny: {
      Rainfall: 0.0,
      RainToday: 0,
      WindSpeed9am: 10.0,
      WindSpeed3pm: 14.0,
      Humidity9am: 55.0,
      Humidity3pm: 42.0,
      Pressure9am: 1016.0,
      Pressure3pm: 1016.5,
      Temp9am: 21.0,
      Temp3pm: 30.5
    },
    humid: {
      Rainfall: 0.0,
      RainToday: 0,
      WindSpeed9am: 12.0,
      WindSpeed3pm: 18.0,
      Humidity9am: 74.0,
      Humidity3pm: 76.0,
      Pressure9am: 1013.0,
      Pressure3pm: 1010.5,
      Temp9am: 22.0,
      Temp3pm: 27.0
    }
  };

  let simState = { ...SIM_PRESETS.rainy };

  const evaluateSimulator = (s) => {
    const derived = {
      Rainfall: Number(s.Rainfall) || 0,
      RainToday: Number(s.RainToday) ? 1 : 0,
      WindSpeed9am: Number(s.WindSpeed9am) || 0,
      WindSpeed3pm: Number(s.WindSpeed3pm) || 0,
      Humidity9am: Number(s.Humidity9am) || 0,
      Humidity3pm: Number(s.Humidity3pm) || 0,
      Pressure3pm: Number(s.Pressure3pm) || 1013,
      dPressure: (Number(s.Pressure3pm) || 1013) - (Number(s.Pressure9am) || 1013),
      Temp3pm: Number(s.Temp3pm) || 27,
      RentangSuhu: (Number(s.Temp3pm) || 27) - (Number(s.Temp9am) || 21)
    };

    const contribs = Object.keys(SIM_WEIGHTS).map((key) => {
      const [mu, sd] = SIM_SCALES[key];
      const z = (derived[key] - mu) / sd;
      const val = SIM_WEIGHTS[key] * z;
      return { key, val };
    });

    const score = contribs.reduce((acc, item) => acc + item.val, SIM_BIAS);
    contribs.sort((a, b) => Math.abs(b.val) - Math.abs(a.val));
    return { score, takeUmbrella: score >= 0, top: contribs.slice(0, 5) };
  };

  const renderRainSimulatorHtml = () => `
    <details class="sim-details no-print" id="rain-simulator">
      <summary class="sim-summary">Try interactive rain prediction simulator</summary>
      <div class="sim-box">
        <div class="sim-head">
          <p class="sim-title">Perceptron Umbrella Recommendation</p>
          <div class="sim-presets">
            <button type="button" class="sim-preset-btn" data-sim-preset="rainy">Sample rainy day</button>
            <button type="button" class="sim-preset-btn" data-sim-preset="sunny">Dry sunny day</button>
            <button type="button" class="sim-preset-btn" data-sim-preset="humid">Humid afternoon</button>
          </div>
        </div>
        <div class="sim-layout">
          <div class="sim-inputs">
            <div class="sim-field">
              <label for="sim-Rainfall">Rainfall today (mm)</label>
              <input id="sim-Rainfall" data-sim-key="Rainfall" type="number" step="0.5" min="0" value="${escapeHtml(simState.Rainfall)}">
            </div>
            <div class="sim-field">
              <label for="sim-RainToday">Rain today?</label>
              <select id="sim-RainToday" data-sim-key="RainToday">
                <option value="1"${Number(simState.RainToday) === 1 ? " selected" : ""}>Yes</option>
                <option value="0"${Number(simState.RainToday) === 0 ? " selected" : ""}>No</option>
              </select>
            </div>
            <div class="sim-field">
              <label for="sim-Humidity9am">Humidity 09:00 (%)</label>
              <input id="sim-Humidity9am" data-sim-key="Humidity9am" type="number" step="1" min="0" max="100" value="${escapeHtml(simState.Humidity9am)}">
            </div>
            <div class="sim-field">
              <label for="sim-Humidity3pm">Humidity 15:00 (%)</label>
              <input id="sim-Humidity3pm" data-sim-key="Humidity3pm" type="number" step="1" min="0" max="100" value="${escapeHtml(simState.Humidity3pm)}">
            </div>
            <div class="sim-field">
              <label for="sim-Pressure9am">Pressure 09:00 (hPa)</label>
              <input id="sim-Pressure9am" data-sim-key="Pressure9am" type="number" step="0.5" value="${escapeHtml(simState.Pressure9am)}">
            </div>
            <div class="sim-field">
              <label for="sim-Pressure3pm">Pressure 15:00 (hPa)</label>
              <input id="sim-Pressure3pm" data-sim-key="Pressure3pm" type="number" step="0.5" value="${escapeHtml(simState.Pressure3pm)}">
            </div>
            <div class="sim-field">
              <label for="sim-WindSpeed9am">Wind 09:00 (km/h)</label>
              <input id="sim-WindSpeed9am" data-sim-key="WindSpeed9am" type="number" step="1" min="0" value="${escapeHtml(simState.WindSpeed9am)}">
            </div>
            <div class="sim-field">
              <label for="sim-WindSpeed3pm">Wind 15:00 (km/h)</label>
              <input id="sim-WindSpeed3pm" data-sim-key="WindSpeed3pm" type="number" step="1" min="0" value="${escapeHtml(simState.WindSpeed3pm)}">
            </div>
            <div class="sim-field">
              <label for="sim-Temp9am">Temp 09:00 (°C)</label>
              <input id="sim-Temp9am" data-sim-key="Temp9am" type="number" step="0.5" value="${escapeHtml(simState.Temp9am)}">
            </div>
            <div class="sim-field">
              <label for="sim-Temp3pm">Temp 15:00 (°C)</label>
              <input id="sim-Temp3pm" data-sim-key="Temp3pm" type="number" step="0.5" value="${escapeHtml(simState.Temp3pm)}">
            </div>
          </div>
          <div class="sim-output" id="sim-output" aria-live="polite"></div>
        </div>
        <p class="sim-note">Browser exploration using the normalised feature weights from our Perceptron plot (<code>Humidity3pm = 0.824</code>, <code>Rainfall = 0.318</code>, <code>dPressure = -0.287</code>, etc.) and reference weather scales.</p>
      </div>
    </details>`;

  const updateRainSimulator = () => {
    const out = el("sim-output");
    if (!out) return;
    const res = evaluateSimulator(simState);
    const maxAbs = Math.max(0.15, ...res.top.map((t) => Math.abs(t.val)));
    const barsHtml = res.top
      .map((item) => {
        const pct = Math.min(100, Math.round((Math.abs(item.val) / maxAbs) * 100));
        const cls = item.val >= 0 ? "pos" : "neg";
        const sign = item.val >= 0 ? "+" : "";
        return `<div class="sim-bar-row">
          <span class="sim-bar-name">${escapeHtml(item.key)}</span>
          <span class="sim-bar-track"><span class="sim-bar-fill ${cls}" style="width:${pct}%"></span></span>
          <span class="sim-bar-val">${escapeHtml(sign + item.val.toFixed(2))}</span>
        </div>`;
      })
      .join("");

    out.innerHTML = `
      <div class="sim-decision ${res.takeUmbrella ? "is-rain" : "is-dry"}">
        <span class="sim-decision-label">${res.takeUmbrella ? "TAKE AN UMBRELLA" : "NO UMBRELLA NEEDED"}</span>
        <span class="sim-decision-score">Decision score s = ${escapeHtml(res.score.toFixed(2))} (${res.takeUmbrella ? ">= 0" : "< 0"})</span>
      </div>
      <p class="sim-bars-title">Top feature contributions (red: rain, blue: dry)</p>
      ${barsHtml}
    `;
  };

  const syncSimInputs = () => {
    Object.keys(simState).forEach((key) => {
      const input = el(`sim-${key}`);
      if (input) input.value = String(simState[key]);
    });
  };

  // Interactive Yogyakarta House Price Estimator (anchored to regional medians & feature importance from the study)
  const HOUSE_DISTRICTS = {
    Sleman: [
      ["Berbah / Other Sleman", 1310],
      ["Mlati", 2290],
      ["Depok", 1900],
      ["Ngaglik", 1650],
      ["Condong Catur", 1600],
      ["Maguwoharjo", 1500],
      ["Sleman", 1380],
      ["Gamping", 1350],
      ["Godean", 870],
      ["Ngemplak", 835],
      ["Purwomartani", 765],
      ["Kalasan", 675]
    ],
    Yogyakarta: [
      ["City Center / Other Yogyakarta", 1490],
      ["Umbulharjo", 1150]
    ],
    Bantul: [
      ["Banguntapan", 920],
      ["Other Bantul", 675],
      ["Kasihan", 610]
    ],
    "Gunung Kidul": [["Gunung Kidul (General)", 312]],
    "Kulon Progo": [["Kulon Progo (General)", 278]]
  };

  const HOUSE_PRESETS = {
    sleman: {
      kabupaten: "Sleman",
      kecamatan: "Berbah / Other Sleman",
      tanah: 120,
      bangunan: 100,
      kamarTidur: 3,
      kamarMandi: 2,
      carport: 1
    },
    depok: {
      kabupaten: "Sleman",
      kecamatan: "Depok",
      tanah: 200,
      bangunan: 180,
      kamarTidur: 4,
      kamarMandi: 3,
      carport: 2
    },
    bantul: {
      kabupaten: "Bantul",
      kecamatan: "Kasihan",
      tanah: 90,
      bangunan: 65,
      kamarTidur: 2,
      kamarMandi: 1,
      carport: 0
    }
  };

  let houseState = { ...HOUSE_PRESETS.sleman };

  const getDistrictMedian = (kab, kec) => {
    const list = HOUSE_DISTRICTS[kab] || HOUSE_DISTRICTS.Sleman;
    const found = list.find(([name]) => name === kec);
    return found ? found[1] : list[0][1];
  };

  const formatIdrMillion = (millionVal) => {
    if (millionVal >= 1000) {
      return `IDR ${(millionVal / 1000).toFixed(2)} billion`;
    }
    return `IDR ${Math.round(millionVal).toLocaleString("en-US")} million`;
  };

  const evaluateHouse = (h) => {
    const base = getDistrictMedian(h.kabupaten, h.kecamatan);
    const land = Math.max(20, Number(h.tanah) || 125);
    const build = Math.max(20, Number(h.bangunan) || 110);
    const bed = Math.max(1, Number(h.kamarTidur) || 3);
    const bath = Math.max(1, Number(h.kamarMandi) || 2);
    const carport = Math.max(0, Number(h.carport) || 0);

    const landFactor = Math.pow(land / 125, 0.52);
    const buildFactor = Math.pow(build / 110, 0.50);
    const bathFactor = Math.min(1.8, Math.max(0.84, 1 + 0.08 * (bath - 2)));
    const bedFactor = Math.min(1.4, Math.max(0.9, 1 + 0.03 * (bed - 3)));
    const carportFactor = 1 + 0.02 * (Math.min(carport, 4) - 1);

    const estimate = base * landFactor * buildFactor * bathFactor * bedFactor * carportFactor;
    const low = Math.max(100, estimate * 0.753);
    const high = estimate * 1.247;

    const drivers = [
      { key: "Land area", pct: (landFactor - 1) * 100 },
      { key: "Building area", pct: (buildFactor - 1) * 100 },
      { key: "Bathrooms", pct: (bathFactor - 1) * 100 },
      { key: "Bedrooms", pct: (bedFactor - 1) * 100 }
    ].sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct));

    return { estimate, low, high, base, drivers };
  };

  const renderDistrictOptionsHtml = (kab, selectedKec) => {
    const list = HOUSE_DISTRICTS[kab] || HOUSE_DISTRICTS.Sleman;
    return list
      .map(
        ([name]) =>
          `<option value="${escapeHtml(name)}"${name === selectedKec ? " selected" : ""}>${escapeHtml(name)}</option>`
      )
      .join("");
  };

  const renderHouseSimulatorHtml = () => {
    const kabOptions = Object.keys(HOUSE_DISTRICTS)
      .map(
        (k) =>
          `<option value="${escapeHtml(k)}"${k === houseState.kabupaten ? " selected" : ""}>${escapeHtml(k)}</option>`
      )
      .join("");
    const kecOptions = renderDistrictOptionsHtml(houseState.kabupaten, houseState.kecamatan);

    return `
      <details class="sim-details no-print" id="house-simulator">
        <summary class="sim-summary">Try interactive Yogyakarta house price estimator</summary>
        <div class="sim-box">
          <div class="sim-head">
            <p class="sim-title">Asking-Price Estimator (Based on Study Medians)</p>
            <div class="sim-presets">
              <button type="button" class="sim-preset-btn" data-house-preset="sleman">Sleman standard</button>
              <button type="button" class="sim-preset-btn" data-house-preset="depok">Depok larger home</button>
              <button type="button" class="sim-preset-btn" data-house-preset="bantul">Bantul starter</button>
            </div>
          </div>
          <div class="sim-layout">
            <div class="sim-inputs">
              <div class="sim-field">
                <label for="house-kabupaten">Regency / City</label>
                <select id="house-kabupaten" data-house-key="kabupaten">${kabOptions}</select>
              </div>
              <div class="sim-field">
                <label for="house-kecamatan">District (Kecamatan)</label>
                <select id="house-kecamatan" data-house-key="kecamatan">${kecOptions}</select>
              </div>
              <div class="sim-field">
                <label for="house-tanah">Land area (m²)</label>
                <input id="house-tanah" data-house-key="tanah" type="number" step="5" min="20" max="5000" value="${escapeHtml(houseState.tanah)}">
              </div>
              <div class="sim-field">
                <label for="house-bangunan">Building area (m²)</label>
                <input id="house-bangunan" data-house-key="bangunan" type="number" step="5" min="20" max="3000" value="${escapeHtml(houseState.bangunan)}">
              </div>
              <div class="sim-field">
                <label for="house-kamarTidur">Bedrooms</label>
                <input id="house-kamarTidur" data-house-key="kamarTidur" type="number" step="1" min="1" max="20" value="${escapeHtml(houseState.kamarTidur)}">
              </div>
              <div class="sim-field">
                <label for="house-kamarMandi">Bathrooms</label>
                <input id="house-kamarMandi" data-house-key="kamarMandi" type="number" step="1" min="1" max="20" value="${escapeHtml(houseState.kamarMandi)}">
              </div>
              <div class="sim-field">
                <label for="house-carport">Carport slots</label>
                <input id="house-carport" data-house-key="carport" type="number" step="1" min="0" max="10" value="${escapeHtml(houseState.carport)}">
              </div>
            </div>
            <div class="sim-output" id="house-output" aria-live="polite"></div>
          </div>
          <p class="sim-note">Interactive browser estimator calibrated to the study's regional medians (Table 4.3 &amp; 4.4) and permutation importance ranking (<code>land</code>, <code>building</code>, <code>bathrooms</code>). Intended as an exploratory demo rather than the live XGBoost backend.</p>
        </div>
      </details>`;
  };

  const updateHouseSimulator = () => {
    const out = el("house-output");
    if (!out) return;
    const res = evaluateHouse(houseState);
    const maxAbs = Math.max(15, ...res.drivers.map((d) => Math.abs(d.pct)));
    const barsHtml = res.drivers
      .map((d) => {
        const pct = Math.min(100, Math.round((Math.abs(d.pct) / maxAbs) * 100));
        const cls = d.pct >= 0 ? "pos" : "neg";
        const sign = d.pct >= 0 ? "+" : "";
        return `<div class="sim-bar-row">
          <span class="sim-bar-name">${escapeHtml(d.key)}</span>
          <span class="sim-bar-track"><span class="sim-bar-fill ${cls}" style="width:${pct}%"></span></span>
          <span class="sim-bar-val">${escapeHtml(sign + Math.round(d.pct) + "%")}</span>
        </div>`;
      })
      .join("");

    const highEndWarn =
      res.estimate > 5000
        ? `<p class="house-warn">Above IDR 5 billion: model error is substantially larger in this price tier (only 18 test houses in the study).</p>`
        : "";

    out.innerHTML = `
      <div class="house-price-card">
        <span class="house-price-label">Estimated Asking Price (${escapeHtml(houseState.kecamatan)})</span>
        <span class="house-price-value">${escapeHtml(formatIdrMillion(res.estimate))}</span>
        <span class="house-price-range">Typical MAPE band (±24.7%): ${escapeHtml(formatIdrMillion(res.low))} – ${escapeHtml(formatIdrMillion(res.high))}</span>
      </div>
      <p class="sim-bars-title">Adjustment vs. district median (${escapeHtml(formatIdrMillion(res.base))})</p>
      ${barsHtml}
      ${highEndWarn}
    `;
  };

  const syncHouseInputs = () => {
    const kecSelect = el("house-kecamatan");
    if (kecSelect) {
      kecSelect.innerHTML = renderDistrictOptionsHtml(houseState.kabupaten, houseState.kecamatan);
    }
    Object.keys(houseState).forEach((key) => {
      const input = el(`house-${key}`);
      if (input) input.value = String(houseState[key]);
    });
  };

  const renderStaticHeader = () => {
    setText("nama", p.nama);
    const photoWrap = el("foto-wrap");
    const photoEl = el("foto-profil");
    const photoSrc = safeUrl(p.foto);
    if (photoEl) {
      if (photoSrc) {
        photoEl.onerror = () => {
          if (photoWrap) photoWrap.hidden = true;
          photoEl.hidden = true;
        };
        photoEl.src = photoSrc;
        photoEl.alt = `${p.nama || "Profile"} photo`;
        photoEl.hidden = false;
        if (photoWrap) photoWrap.hidden = false;
      } else {
        photoEl.removeAttribute("src");
        photoEl.hidden = true;
        if (photoWrap) photoWrap.hidden = true;
      }
    }

    const heroChips = [
      "UNS Math '24",
      p.ipk ? `GPA ${p.ipk}` : "",
      p.kota ? p.kota.split(",")[0].trim() : ""
    ].filter(Boolean);
    setHtml(
      "hero-chips",
      heroChips.map((c) => `<span class="hero-float-chip">${escapeHtml(c)}</span>`).join("")
    );

    const subParts = [
      p.pendidikan,
      p.kota,
      p.ipk ? `GPA ${p.ipk}` : ""
    ].filter(Boolean);
    setText("subjudul", subParts.join(" · "));

    const availEl = el("ketersediaan");
    const availText = String(p.ketersediaan || "").trim();
    if (availEl) {
      if (availText) {
        availEl.textContent = availText;
        availEl.hidden = false;
      } else {
        availEl.textContent = "";
        availEl.hidden = true;
      }
    }

    const aboutHtml = [
      '<h2 id="judul-tentang">About me</h2>',
      ...(Array.isArray(p.tentang) ? p.tentang.map((t) => `<p>${escapeHtml(t)}</p>`) : [])
    ].join("");
    setHtml("tentang", aboutHtml);
  };

  const renderPillarsAndJourney = () => {
    const pillars = Array.isArray(data.pilar) ? data.pilar : [];
    const pillarsHtml = pillars
      .map((pl) => {
        const roleAttr = pl.fokus ? ` data-pillar-role="${escapeHtml(pl.fokus)}"` : "";
        const targetAttr = pl.target ? ` data-pillar-target="${escapeHtml(pl.target)}"` : "";
        return `<article class="pillar-card interactive-card">
          <div>
            <div class="pillar-top">
              <span class="pillar-num">${escapeHtml(pl.kode)}</span>
              <h3 class="pillar-title">${escapeHtml(pl.judul)}</h3>
            </div>
            <p class="pillar-desc">${escapeHtml(pl.isi)}</p>
          </div>
          <button type="button" class="pillar-action"${roleAttr}${targetAttr}>
            <span>${escapeHtml(pl.aksi || "Explore section")}</span>
            <span aria-hidden="true">&rarr;</span>
          </button>
        </article>`;
      })
      .join("");
    setHtml("pillars-grid", pillarsHtml);

    const steps = Array.isArray(data.alurKerja) ? data.alurKerja : [];
    const workflowHtml = steps
      .map(
        (st) => `<article class="workflow-step interactive-card">
          <span class="workflow-num">STEP ${escapeHtml(st.langkah)}</span>
          <h3 class="workflow-title">${escapeHtml(st.judul)}</h3>
          <p class="workflow-desc">${escapeHtml(st.isi)}</p>
        </article>`
      )
      .join("");
    setHtml("workflow-grid", workflowHtml);

    const milestones = Array.isArray(data.perjalanan) ? data.perjalanan : [];
    const journeyHtml = milestones
      .map(
        (m) => `<div class="journey-item">
          <span class="journey-dot" aria-hidden="true"></span>
          <article class="journey-card interactive-card">
            <div class="journey-head">
              <h3 class="journey-title">${escapeHtml(m.judul)}</h3>
              <span class="journey-meta">${escapeHtml(m.kategori)} &middot; ${escapeHtml(m.periode)}</span>
            </div>
            <p class="journey-desc">${escapeHtml(m.isi)}</p>
          </article>
        </div>`
      )
      .join("");
    setHtml("journey-list", journeyHtml);
  };

  const renderContacts = (aktif) => {
    const cvHref = safeUrl(buildCvHref(aktif));
    const cvLabel = getCvLabel(aktif);

    const navCv = el("nav-cv-link");
    if (navCv && cvHref) {
      navCv.setAttribute("href", cvHref);
      navCv.textContent = cvLabel;
    }

    const navCvMobile = el("nav-cv-link-mobile");
    if (navCvMobile && cvHref) {
      navCvMobile.setAttribute("href", cvHref);
      navCvMobile.textContent = aktif === "analis" ? "Data CV" : aktif === "ai" ? "AI CV" : "View CV";
    }

    setHtml(
      "kontak",
      cvHref ? `<a class="btn-secondary" href="${escapeHtml(cvHref)}">${escapeHtml(cvLabel)}</a>` : ""
    );
  };

  const renderSkills = (aktif) => {
    const roleObj = aktif ? data.bidang[aktif] : null;
    let skills = [];
    if (roleObj && Array.isArray(roleObj.skill)) {
      skills = roleObj.skill;
    } else if (data.bidang) {
      const seen = new Set();
      Object.values(data.bidang).forEach((b) => {
        if (Array.isArray(b.skill)) {
          b.skill.forEach((s) => {
            if (!seen.has(s)) {
              seen.add(s);
              skills.push(s);
            }
          });
        }
      });
    }

    const label = roleObj ? `Core skills (${roleObj.nama}):` : "Core skills:";
    const chips = skills.map((s) => `<span class="chip">${escapeHtml(s)}</span>`).join("");
    setHtml("skills-strip", `<span class="skills-label">${escapeHtml(label)}</span><div class="chips">${chips}</div>`);
  };

  const renderProjects = (aktif) => {
    const roleObj = aktif ? data.bidang[aktif] : null;
    const urut = roleObj && Array.isArray(roleObj.urutan) ? roleObj.urutan : [];
    const orderIndex = (id) => {
      const idx = urut.indexOf(id);
      return idx === -1 ? Number.MAX_SAFE_INTEGER : idx;
    };

    const items = [...(Array.isArray(data.proyek) ? data.proyek : [])]
      .sort((a, b) => orderIndex(a.id) - orderIndex(b.id))
      .filter((x) => !aktif || (Array.isArray(x.bidang) && x.bidang.includes(aktif)));

    const html = items
      .map((x) => {
        const awam = x.awam || {};
        const buktiList = Array.isArray(x.bukti) ? x.bukti : [];
        const primaryIdx = typeof awam.gambar === "number" ? awam.gambar : 0;
        const primaryVisual = buktiList[primaryIdx] || buktiList[0];
        const secondaryVisuals = buktiList.filter((_, n) => n !== primaryIdx);

        const tautan = x.tautan || {};
        const actionLinks = [
          ["demo", "Try the demo"],
          ["kode", "View code"]
        ]
          .map(([key, label]) => {
            const href = safeUrl(tautan[key]);
            if (!href) return "";
            return `<a class="btn-action" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
          })
          .filter(Boolean);

        const actionsHtml =
          actionLinks.length > 0
            ? `<div class="project-actions">${actionLinks.join("")}</div>`
            : "";

        const statusHtml = x.status
          ? `<span class="status-badge">${escapeHtml(x.status)}</span>`
          : "";

        const metricsHtml =
          Array.isArray(x.sorotan) && x.sorotan.length > 0
            ? `<div class="metric-strip">${x.sorotan.map((m) => `<span class="metric-pill">${escapeHtml(m)}</span>`).join("")}</div>`
            : "";

        const thumbsHtml =
          secondaryVisuals.length > 0
            ? `<div class="thumb-grid">${secondaryVisuals.map(thumbHtml).join("")}</div>`
            : "";

        const simHtml =
          x.id === "payung"
            ? renderRainSimulatorHtml()
            : x.id === "harga-rumah"
              ? renderHouseSimulatorHtml()
              : "";

        return `<article class="card project-card interactive-card">
          <div class="project-head">
            <h3>${escapeHtml(x.judul)}</h3>
            ${statusHtml}
          </div>
          <p class="meta">${escapeHtml(x.tim)} · ${escapeHtml(awam.peran)}</p>
          ${x.ringkasan ? `<p class="project-summary">${escapeHtml(x.ringkasan)}</p>` : ""}
          ${metricsHtml}
          <p class="awam-question"><strong>${escapeHtml(awam.soal)}</strong></p>
          ${gambarHtml(primaryVisual)}
          ${thumbsHtml}
          ${daftarHtml(awam.hasil)}
          ${simHtml}
          ${actionsHtml}
          <details class="tech-details">
            <summary>Technical details</summary>
            <div class="tech-details-body">
              <p><strong>My role:</strong> ${escapeHtml(x.peran)}</p>
              <p><strong>Problem:</strong> ${escapeHtml(x.masalah)}</p>
              <p class="tech-subhead">Process</p>
              ${daftarHtml(x.proses)}
              <p class="tech-subhead">Key results</p>
              ${daftarHtml(x.hasil)}
              <p><strong>Limitations:</strong> ${escapeHtml(x.keterbatasan)}</p>
              <p><strong>Tools:</strong> ${escapeHtml(Array.isArray(x.alat) ? x.alat.join(", ") : "")}</p>
            </div>
          </details>
        </article>`;
      })
      .join("");

    setHtml("proyek", html);
    updateRainSimulator();
    updateHouseSimulator();
  };

  const renderMoreAndEducation = (aktif) => {
    const lainItems = Array.isArray(data.lain) ? data.lain : [];
    const lainListHtml = lainItems
      .map((w) => {
        const roles = Array.isArray(w.bidang) ? w.bidang : [];
        const matchesActive = Boolean(aktif && roles.includes(aktif));
        const roleBadges = roles
          .map((r) => {
            const label = data.bidang && data.bidang[r] ? data.bidang[r].nama : r;
            const cls = r === aktif ? "tag tag-active" : "tag";
            return `<span class="${cls}">${escapeHtml(label)}</span>`;
          })
          .join("");
        const linkHref = safeUrl(w.tautan);
        const linkHtml = linkHref
          ? ` <a class="inline-link" href="${escapeHtml(linkHref)}" target="_blank" rel="noopener noreferrer">View work</a>`
          : "";

        return `<li class="more-item${matchesActive ? " more-item-match" : ""}">
          <div class="more-item-head">
            <strong>${escapeHtml(w.judul)}</strong>
            ${roleBadges ? `<span class="tag-row">${roleBadges}</span>` : ""}
          </div>
          <p class="more-awam">${escapeHtml(w.awam)}</p>
          ${w.isi ? `<p class="more-tech">${escapeHtml(w.isi)}${linkHtml}</p>` : ""}
        </li>`;
      })
      .join("");

    const orgHtml = (Array.isArray(p.organisasi) ? p.organisasi : [])
      .map(
        (o) =>
          `<p><strong>${escapeHtml(o.peran)}, ${escapeHtml(o.nama)}</strong> (${escapeHtml(o.periode)})<br>${escapeHtml(o.poin)}</p>`
      )
      .join("");

    const html = `
      <article id="more-work" class="card interactive-card">
        <h2>More work</h2>
        <ul class="more-list">${lainListHtml}</ul>
      </article>
      <article id="education" class="card interactive-card">
        <h2>Education and activities</h2>
        <p><strong>${escapeHtml(p.pendidikan)}</strong><br>
        <span class="meta">${escapeHtml(p.masa)}${p.kota ? ` · ${escapeHtml(p.kota)}` : ""}${p.ipk ? ` · GPA ${escapeHtml(p.ipk)}` : ""}</span></p>
        <p class="meta"><strong>Relevant courses:</strong> ${escapeHtml(Array.isArray(p.matakuliah) ? p.matakuliah.join(", ") : "")}</p>
        ${orgHtml}
        <p><strong>Training:</strong> ${escapeHtml(Array.isArray(p.pelatihan) ? p.pelatihan.join(", ") : "")}</p>
        <p><strong>Languages:</strong> ${escapeHtml(p.bahasa)}</p>
      </article>
    `;
    setHtml("lain", html);
  };

  const extractHandle = (raw) => {
    const url = String(raw ?? "").trim();
    if (!url) return "";
    try {
      const parsed = new URL(url);
      const parts = parsed.pathname.split("/").filter(Boolean);
      return parts.length > 0 ? parts[parts.length - 1] : url;
    } catch (_) {
      return url.replace(/^@/, "");
    }
  };

  const SOCIAL_ICONS = {
    github:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>',
    linkedin:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>',
    instagram:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>'
  };

  const socialPillHtml = (platform, rawUrl, prefix = "") => {
    const href = safeUrl(rawUrl);
    if (!href) return "";
    const handle = extractHandle(rawUrl);
    const label = prefix ? `${prefix}${handle}` : handle;
    const title = platform.charAt(0).toUpperCase() + platform.slice(1);
    return `<a class="social-pill social-${escapeHtml(platform)}" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(title)}: ${escapeHtml(label)}">
      <span class="social-icon">${SOCIAL_ICONS[platform] || ""}</span>
      <span class="social-username">${escapeHtml(label)}</span>
    </a>`;
  };

  const renderFooter = (aktif) => {
    const emailHref = safeUrl(p.email ? `mailto:${p.email}` : "");
    const cvHref = safeUrl(buildCvHref(aktif));
    const cvLabel = getCvLabel(aktif);

    const primaryActions = [
      emailHref && `<a class="btn-action" href="${escapeHtml(emailHref)}">Email ${escapeHtml(p.email)}</a>`,
      p.email && `<button type="button" class="copy-email-btn" data-copy-email="${escapeHtml(p.email)}">Copy email</button>`,
      cvHref && `<a class="btn-secondary" href="${escapeHtml(cvHref)}">${escapeHtml(cvLabel)}</a>`
    ].filter(Boolean);

    const socialLinks = [
      socialPillHtml("github", p.github),
      socialPillHtml("linkedin", p.linkedin),
      socialPillHtml("instagram", p.instagram, "@")
    ].filter(Boolean);

    const html = `
      <div class="footer-cta">
        <p class="footer-title">Open to Data Analyst and AI / Machine Learning internship or entry-level opportunities.</p>
        <div class="footer-actions">${primaryActions.join("")}</div>
        ${socialLinks.length > 0 ? `<div class="footer-socials" aria-label="Social media">${socialLinks.join("")}</div>` : ""}
      </div>
      <p class="footer-meta">${escapeHtml(p.nama)} · ${escapeHtml(p.kota)}</p>
    `;
    setHtml("site-footer", html);
  };

  let refreshPop = null;

  function tampil() {
    const aktif = getActiveRole();
    const roleButtons = [["", "All"], ...Object.entries(data.bidang || {})]
      .map(([k, v]) => {
        const label = typeof v === "string" ? v : v.nama;
        return `<button type="button" class="role-btn" data-k="${escapeHtml(k)}" aria-pressed="${k === aktif}">${escapeHtml(label)}</button>`;
      })
      .join("");
    setHtml("bidang", roleButtons);

    const roleObj = aktif ? data.bidang[aktif] : null;
    setText("ringkasan", roleObj ? roleObj.ringkasan : p.ringkasan);

    renderContacts(aktif);
    renderSkills(aktif);
    renderProjects(aktif);
    renderMoreAndEducation(aktif);
    renderFooter(aktif);
    if (refreshPop) refreshPop();
  }

  renderStaticHeader();
  renderPillarsAndJourney();

  // Ambient Lighting Controller ("Glow" slider + quick dim toggle)
  let glowValue = 68;
  let savedGlowBeforeDim = 68;

  const applyGlow = (val, persist = true) => {
    const clamped = Math.min(100, Math.max(8, Number(val) || 8));
    glowValue = clamped;
    const alpha = (clamped / 100).toFixed(2);
    if (typeof document !== "undefined" && document.documentElement && document.documentElement.style) {
      document.documentElement.style.setProperty("--glow-alpha", alpha);
    }
    const slider = el("glow-slider");
    if (slider && Number(slider.value) !== clamped) {
      slider.value = String(clamped);
    }
    const toggleBtn = el("glow-toggle");
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-pressed", clamped > 18 ? "true" : "false");
    }
    if (persist) {
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem("fnf_glow", String(clamped));
        }
      } catch (_) {}
    }
  };

  try {
    if (typeof localStorage !== "undefined") {
      const stored = localStorage.getItem("fnf_glow");
      if (stored !== null && !Number.isNaN(Number(stored))) {
        glowValue = Number(stored);
      }
    }
  } catch (_) {}
  applyGlow(glowValue, false);

  let flashFloatingScrollbar = null;
  let refreshScrollbarMetrics = null;

  const glowSlider = el("glow-slider");
  if (glowSlider && glowSlider.addEventListener) {
    glowSlider.addEventListener("input", () => {
      applyGlow(Number(glowSlider.value), true);
      if (typeof flashFloatingScrollbar === "function") flashFloatingScrollbar();
    });
  }

  const glowToggle = el("glow-toggle");
  if (glowToggle && glowToggle.addEventListener) {
    glowToggle.addEventListener("click", () => {
      if (glowValue > 18) {
        savedGlowBeforeDim = glowValue;
        applyGlow(12, true);
      } else {
        applyGlow(savedGlowBeforeDim > 18 ? savedGlowBeforeDim : 68, true);
      }
      if (typeof flashFloatingScrollbar === "function") flashFloatingScrollbar();
    });
  }

  // Overlay Floating Scrollbar (cached layout metrics + rAF throttle to prevent scroll layout thrashing)
  const initFloatingScrollbar = () => {
    const bar = el("floating-scrollbar");
    const thumb = el("floating-scrollbar-thumb");
    if (!bar || !thumb || typeof window === "undefined" || typeof document === "undefined") return;

    let hideTimer = null;
    let isDragging = false;
    let dragStartY = 0;
    let dragStartScroll = 0;
    let pendingRaf = false;
    let metrics = { viewH: 800, scrollH: 800, trackH: 784, scrollable: false, thumbH: 784, maxScroll: 1, maxThumbTop: 1 };

    const measureMetrics = () => {
      const docEl = document.documentElement || {};
      const body = document.body || {};
      const viewH = Number(window.innerHeight || docEl.clientHeight) || 800;
      const scrollH = Math.max(
        Number(docEl.scrollHeight) || 0,
        Number(body.scrollHeight) || 0,
        viewH
      );
      const trackH = Math.max(80, viewH - 16);
      const scrollable = scrollH > viewH + 4;
      const thumbH = scrollable
        ? Math.max(44, Math.min(trackH, Math.round((viewH / scrollH) * trackH)))
        : trackH;
      const maxScroll = Math.max(1, scrollH - viewH);
      const maxThumbTop = Math.max(1, trackH - thumbH);
      metrics = { viewH, scrollH, trackH, scrollable, thumbH, maxScroll, maxThumbTop };
      if (thumb.style) {
        thumb.style.height = `${metrics.thumbH}px`;
      }
    };

    const syncThumbPosition = () => {
      pendingRaf = false;
      if (!metrics.scrollable) {
        if (bar.classList) bar.classList.remove("is-visible");
        return false;
      }
      const curScroll = Math.min(
        metrics.maxScroll,
        Math.max(0, Number(window.scrollY || window.pageYOffset) || 0)
      );
      const topPx = Math.round((curScroll / metrics.maxScroll) * metrics.maxThumbTop);
      if (thumb.style) {
        thumb.style.transform = `translate3d(0, ${topPx}px, 0)`;
      }
      return true;
    };

    const revealTemporarily = () => {
      if (!metrics.scrollable) return;
      if (!pendingRaf && typeof window.requestAnimationFrame === "function") {
        pendingRaf = true;
        window.requestAnimationFrame(syncThumbPosition);
      } else {
        syncThumbPosition();
      }
      if (bar.classList) bar.classList.add("is-visible");
      if (hideTimer) clearTimeout(hideTimer);
      if (!isDragging) {
        hideTimer = setTimeout(() => {
          if (!isDragging && bar.classList) {
            bar.classList.remove("is-visible");
          }
        }, 900);
      }
    };

    refreshScrollbarMetrics = () => {
      measureMetrics();
      syncThumbPosition();
    };
    flashFloatingScrollbar = () => {
      measureMetrics();
      revealTemporarily();
    };

    if (window.addEventListener) {
      window.addEventListener("scroll", revealTemporarily, { passive: true });
      window.addEventListener("resize", refreshScrollbarMetrics, { passive: true });
    }
    if (typeof document.addEventListener === "function") {
      document.addEventListener("toggle", refreshScrollbarMetrics, true);
    }

    if (thumb.addEventListener) {
      thumb.addEventListener("pointerdown", (e) => {
        measureMetrics();
        isDragging = true;
        dragStartY = e.clientY;
        dragStartScroll = Number(window.scrollY || window.pageYOffset) || 0;
        if (bar.classList) {
          bar.classList.add("is-visible");
          bar.classList.add("is-dragging");
        }
        if (hideTimer) clearTimeout(hideTimer);
        if (thumb.setPointerCapture && e.pointerId !== undefined) {
          try {
            thumb.setPointerCapture(e.pointerId);
          } catch (_) {}
        }
        e.preventDefault();
      });

      thumb.addEventListener("pointermove", (e) => {
        if (!isDragging) return;
        const deltaY = e.clientY - dragStartY;
        const nextScroll = dragStartScroll + (deltaY / metrics.maxThumbTop) * metrics.maxScroll;
        if (typeof window.scrollTo === "function") {
          window.scrollTo(0, Math.min(metrics.maxScroll, Math.max(0, nextScroll)));
        }
      });

      const endDrag = () => {
        if (!isDragging) return;
        isDragging = false;
        if (bar.classList) bar.classList.remove("is-dragging");
        revealTemporarily();
      };
      thumb.addEventListener("pointerup", endDrag);
      thumb.addEventListener("pointercancel", endDrag);
    }

    refreshScrollbarMetrics();
  };

  initFloatingScrollbar();

  // Living Deep-Space Starfield + Moving & Scroll-Parallax Mathematical Formulas & Diagrams Canvas
  const initMathCanvas = () => {
    const canvas = el("math-canvas");
    if (!canvas || typeof canvas.getContext !== "function" || typeof window === "undefined") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    const stars = [];
    const STAR_COUNT = 156;

    const FORMULAS = [
      "ŷ = H(w · z + b)",
      "w ← w + η cₖ(y − ŷ)z",
      "min cᵀx ,  Ax ≤ b",
      "dP/dt = rP(1 − P/K)",
      "log(1 + y) = β₀ + ∑ βᵢxᵢ",
      "max ∑ f(s,v) = min c(S,T)",
      "R² = 1 − SSᵣₑₛ / SSₜₒₜ",
      "f(z) = (2π)⁻¹ᐟ² e^(−z²/2)",
      "P(A|B) = P(B|A)P(A) / P(B)",
      "e^(iπ) + 1 = 0",
      "∇L(θ) = 0 ,  ‖w‖₂ = 1",
      "RMSLE = √(1/n ∑ Δlog² y)",
      "∫₋∞^∞ e^(−x²) dx = √π",
      "Var(X) = E[X²] − (E[X])²"
    ];

    const DIAGRAMS = [
      "unitCircle",
      "gaussian",
      "hyperplane",
      "lissajous",
      "flowGraph",
      "spiral",
      "convexLoss",
      "harmonicWave"
    ];

    const DECK = [];
    const maxLen = Math.max(FORMULAS.length, DIAGRAMS.length);
    for (let i = 0; i < maxLen; i += 1) {
      if (i < DIAGRAMS.length) DECK.push({ kind: "diagram", value: DIAGRAMS[i] });
      if (i < FORMULAS.length) DECK.push({ kind: "formula", value: FORMULAS[i] });
    }

    let deckCursor = 0;
    let rngSeed = 20261231;
    const nextRand = () => {
      rngSeed = (rngSeed * 1664525 + 1013904223) >>> 0;
      return rngSeed / 4294967296;
    };

    const wrap = (val, span) => {
      if (span <= 0) return 0;
      const m = val % span;
      return m < 0 ? m + span : m;
    };

    const nextDeckItem = () => {
      const item = DECK[deckCursor % DECK.length];
      deckCursor += 1;
      return item;
    };

    // Scroll & pointer parallax state
    let targetScrollY = Number(window.scrollY || window.pageYOffset) || 0;
    let smoothScrollY = targetScrollY;
    let targetPtrX = 0;
    let targetPtrY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;

    const ephemerals = [];
    const EPHEMERAL_COUNT = 11;

    const pickPosition = (existing, entry) => {
      const w = Math.max(320, width);
      const h = Math.max(480, height);
      const halfSpan =
        entry && entry.kind === "formula"
          ? Math.min(130, Math.round(entry.value.length * 4.1) + 14)
          : 52;
      const minX = Math.min(w * 0.45, halfSpan + 16);
      const maxX = Math.max(w * 0.55, w - halfSpan - 16);
      const clampX = (rawX) => Math.min(maxX, Math.max(minX, rawX));

      for (let attempt = 0; attempt < 18; attempt += 1) {
        const band = nextRand();
        let x;
        if (w > 1180 && band < 0.72) {
          const gutterW = Math.max(halfSpan + 28, (w - 1010) / 2);
          x =
            band < 0.36
              ? clampX(minX + nextRand() * Math.max(14, gutterW - minX))
              : clampX(w - gutterW + nextRand() * Math.max(14, maxX - (w - gutterW)));
        } else {
          x = clampX(w * (0.1 + nextRand() * 0.8));
        }
        const y = h * (0.06 + nextRand() * 0.88);
        let tooClose = false;
        for (let i = 0; i < existing.length; i += 1) {
          const other = existing[i];
          if (!other) continue;
          const dx = other.baseX - x;
          const dy = other.baseY - y;
          if (dx * dx + dy * dy < 24000) {
            tooClose = true;
            break;
          }
        }
        if (!tooClose) return { x, y, minX, maxX };
      }
      return {
        x: clampX(w * (0.14 + nextRand() * 0.72)),
        y: h * (0.1 + nextRand() * 0.8),
        minX,
        maxX
      };
    };

    const spawnEphemeral = (now, staggerFrac, slotIndex) => {
      const entry = nextDeckItem();
      const duration = 6800 + nextRand() * 3600;
      const pos = pickPosition(ephemerals, entry);
      const angle = nextRand() * Math.PI * 2;
      const speed = 13 + nextRand() * 15; // px per second continuous motion
      const depth = 0.18 + nextRand() * 0.28; // scroll parallax multiplier
      return {
        slot: slotIndex,
        kind: entry.kind,
        value: entry.value,
        baseX: pos.x,
        baseY: pos.y + smoothScrollY * depth,
        minX: pos.minX,
        maxX: pos.maxX,
        vx: Math.cos(angle) * speed * 0.55,
        vy: -Math.abs(Math.sin(angle) * speed) - 6, // steady upward/diagonal cosmic drift
        swayAmp: 6 + nextRand() * 10,
        swayFreq: 0.0009 + nextRand() * 0.0011,
        swayPhase: nextRand() * Math.PI * 2,
        rotSpeed: (nextRand() - 0.5) * 0.18, // gentle rotation for diagrams
        depth,
        born: now - staggerFrac * duration,
        duration,
        hue: nextRand() < 0.54 ? "teal" : "sky"
      };
    };

    let meteor = { active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, nextAt: 2600 };

    const initScene = () => {
      if (stars.length === 0) {
        const starColors = [
          "241, 245, 249",
          "186, 230, 253",
          "153, 246, 228",
          "125, 211, 252"
        ];
        for (let i = 0; i < STAR_COUNT; i += 1) {
          const tier = nextRand();
          const isSparkle = tier > 0.91;
          const isMedium = !isSparkle && tier > 0.62;
          const depth = isSparkle ? 0.34 : isMedium ? 0.2 : 0.09;
          stars.push({
            x: nextRand(),
            y: nextRand(),
            r: isSparkle ? 2.0 + nextRand() * 0.85 : isMedium ? 1.2 + nextRand() * 0.7 : 0.6 + nextRand() * 0.55,
            sparkle: isSparkle,
            halo: isSparkle || isMedium,
            depth,
            vx: (nextRand() - 0.35) * (4 + depth * 28), // px/sec horizontal space drift
            vy: -(5 + depth * 36), // px/sec upward space drift
            twinkleSpeed: 0.0016 + nextRand() * 0.0032,
            phase: nextRand() * Math.PI * 2,
            rgb: starColors[i % starColors.length]
          });
        }
      }
      if (ephemerals.length === 0) {
        for (let i = 0; i < EPHEMERAL_COUNT; i += 1) {
          ephemerals.push(spawnEphemeral(0, i / EPHEMERAL_COUNT, i));
        }
      }
    };

    const resize = () => {
      width = window.innerWidth || 1024;
      height = window.innerHeight || 768;
      const isNarrow = width <= 768;
      const dpr = isNarrow ? 1 : Math.min(1.5, Number(window.devicePixelRatio) || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      if (typeof ctx.setTransform === "function") {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      initScene();
    };

    const drawDiagram = (type, alpha, rgb, pulse) => {
      const strokeMain = `rgba(${rgb}, ${alpha.toFixed(3)})`;
      const strokeAxis = `rgba(148, 163, 184, ${(alpha * 0.52).toFixed(3)})`;
      ctx.lineWidth = 1.35;

      if (type === "unitCircle") {
        ctx.strokeStyle = strokeAxis;
        ctx.beginPath();
        ctx.moveTo(-36, 0);
        ctx.lineTo(36, 0);
        ctx.moveTo(0, -36);
        ctx.lineTo(0, 36);
        ctx.stroke();

        ctx.strokeStyle = strokeMain;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.stroke();

        const ang = -0.68 - pulse * 0.55;
        const px = Math.cos(ang) * 26;
        const py = Math.sin(ang) * 26;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(px, py);
        ctx.lineTo(px, 0);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, 9, ang, 0);
        ctx.stroke();

        ctx.fillStyle = strokeMain;
        ctx.beginPath();
        ctx.arc(px, py, 2.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === "gaussian") {
        ctx.strokeStyle = strokeAxis;
        ctx.beginPath();
        ctx.moveTo(-42, 18);
        ctx.lineTo(42, 18);
        ctx.moveTo(0, 21);
        ctx.lineTo(0, -24);
        ctx.stroke();

        ctx.strokeStyle = strokeMain;
        ctx.beginPath();
        const spread = 13.5 + Math.sin(pulse * Math.PI * 2) * 1.8;
        for (let i = -40; i <= 40; i += 2) {
          const z = i / spread;
          const y = 18 - Math.exp(-0.5 * z * z) * 36;
          if (i === -40) ctx.moveTo(i, y);
          else ctx.lineTo(i, y);
        }
        ctx.stroke();
      } else if (type === "hyperplane") {
        ctx.strokeStyle = strokeAxis;
        ctx.beginPath();
        ctx.moveTo(-34, 26);
        ctx.lineTo(36, 26);
        ctx.moveTo(-34, 26);
        ctx.lineTo(-34, -28);
        ctx.stroke();

        ctx.strokeStyle = strokeMain;
        const tilt = Math.sin(pulse * Math.PI * 2) * 3.5;
        ctx.beginPath();
        ctx.moveTo(-30, 18 + tilt);
        ctx.lineTo(30, -22 - tilt);
        ctx.stroke();

        const circles = [[-20, -12], [-8, -18], [-22, 2]];
        circles.forEach(([cx, cy]) => {
          ctx.beginPath();
          ctx.arc(cx, cy, 2.6, 0, Math.PI * 2);
          ctx.stroke();
        });

        const crosses = [[8, 12], [20, 4], [16, 18]];
        crosses.forEach(([cx, cy]) => {
          ctx.beginPath();
          ctx.moveTo(cx - 2.8, cy);
          ctx.lineTo(cx + 2.8, cy);
          ctx.moveTo(cx, cy - 2.8);
          ctx.lineTo(cx, cy + 2.8);
          ctx.stroke();
        });
      } else if (type === "lissajous") {
        ctx.strokeStyle = strokeMain;
        ctx.beginPath();
        const phaseShift = Math.PI / 4 + pulse * 0.9;
        for (let step = 0; step <= 96; step += 1) {
          const u = (step / 96) * Math.PI * 2;
          const x = Math.sin(3 * u + phaseShift) * 30;
          const y = Math.sin(2 * u) * 22;
          if (step === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (type === "flowGraph") {
        const pts = [[-32, 0], [0, -19], [0, 19], [32, 0]];
        const edges = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3]];
        ctx.strokeStyle = strokeAxis;
        edges.forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(pts[a][0], pts[a][1]);
          ctx.lineTo(pts[b][0], pts[b][1]);
          ctx.stroke();
        });
        // Travelling flow packet along s -> u -> t
        const packetT = (pulse * 2) % 1;
        const seg = pulse < 0.5 ? [pts[0], pts[1]] : [pts[1], pts[3]];
        const fx = seg[0][0] + (seg[1][0] - seg[0][0]) * packetT;
        const fy = seg[0][1] + (seg[1][1] - seg[0][1]) * packetT;
        ctx.fillStyle = strokeMain;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
        ctx.fill();

        pts.forEach(([px, py]) => {
          ctx.beginPath();
          ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (type === "spiral") {
        ctx.strokeStyle = strokeAxis;
        ctx.beginPath();
        ctx.moveTo(-28, 0);
        ctx.lineTo(28, 0);
        ctx.moveTo(0, -28);
        ctx.lineTo(0, 28);
        ctx.stroke();

        ctx.strokeStyle = strokeMain;
        ctx.beginPath();
        const rot = pulse * 1.1;
        for (let step = 0; step <= 80; step += 1) {
          const th = (step / 80) * Math.PI * 3.4;
          const r = 2.2 * Math.exp(0.24 * th);
          const x = Math.cos(th + rot) * r;
          const y = Math.sin(th + rot) * r;
          if (step === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (type === "convexLoss") {
        ctx.strokeStyle = strokeAxis;
        ctx.beginPath();
        ctx.moveTo(-34, 20);
        ctx.lineTo(34, 20);
        ctx.stroke();

        ctx.strokeStyle = strokeMain;
        ctx.beginPath();
        for (let x = -28; x <= 28; x += 2) {
          const y = 18 - (x * x) / 24;
          if (x === -28) ctx.moveTo(x, -y + 12);
          else ctx.lineTo(x, -y + 12);
        }
        ctx.stroke();

        // Gradient descent ball rolling toward minimum w* = 0
        const bx = -22 * (1 - Math.min(1, pulse * 1.25));
        const by = -(18 - (bx * bx) / 24) + 12;
        ctx.fillStyle = strokeMain;
        ctx.beginPath();
        ctx.arc(bx, by, 3.0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = strokeAxis;
        ctx.beginPath();
        ctx.moveTo(-38, 0);
        ctx.lineTo(38, 0);
        ctx.stroke();

        ctx.strokeStyle = strokeMain;
        ctx.beginPath();
        const shift = pulse * Math.PI * 3;
        for (let x = -36; x <= 36; x += 2) {
          const u = (x / 36) * Math.PI * 2;
          const y = Math.sin(u + shift) * 14 + Math.cos(u * 2 - shift) * 5;
          if (x === -36) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    let lastTime = 0;
    let lastDrawStamp = 0;

    const drawFrame = (t) => {
      const isNarrow = width <= 768;
      if (!reducedMotion && isNarrow && lastDrawStamp && t - lastDrawStamp < 32) {
        if (typeof window.requestAnimationFrame === "function") {
          window.requestAnimationFrame(drawFrame);
        }
        return;
      }
      lastDrawStamp = t;

      const dt = lastTime ? Math.min(0.06, Math.max(0.001, (t - lastTime) / 1000)) : 0.016;
      lastTime = t;

      targetScrollY = Number(window.scrollY || window.pageYOffset) || 0;
      const scrollDelta = targetScrollY - smoothScrollY;
      smoothScrollY += reducedMotion ? scrollDelta : scrollDelta * (isNarrow ? 0.28 : 0.14);
      const scrollVel = reducedMotion ? 0 : scrollDelta;

      smoothPtrX += (targetPtrX - smoothPtrX) * 0.08;
      smoothPtrY += (targetPtrY - smoothPtrY) * 0.08;

      ctx.clearRect(0, 0, width, height);
      const intensity = Math.max(0.14, glowValue / 100);
      const activeStarLimit = isNarrow ? Math.min(58, stars.length) : stars.length;
      const activeEphemeralLimit = isNarrow ? Math.min(5, ephemerals.length) : ephemerals.length;

      // 1. Living 3D Starfield (continuous drift + scroll parallax + warp streak + constellations)
      const brightCoords = [];
      for (let i = 0; i < activeStarLimit; i += 1) {
        const st = stars[i];
        if (!reducedMotion) {
          st.x = wrap(st.x + (st.vx * dt) / Math.max(320, width), 1);
          st.y = wrap(st.y + (st.vy * dt) / Math.max(480, height), 1);
        }

        const sx = wrap(st.x * width + smoothPtrX * st.depth * 24, width);
        const sy = wrap(st.y * height - smoothScrollY * st.depth + smoothPtrY * st.depth * 24, height);

        const twinkle = reducedMotion
          ? 0.8
          : 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(t * st.twinkleSpeed + st.phase));
        const alpha = Math.min(1, twinkle * (0.48 + 0.56 * intensity));

        if (st.halo) {
          if (!isNarrow) brightCoords.push({ x: sx, y: sy, alpha });
          ctx.beginPath();
          ctx.arc(sx, sy, st.r * 3.3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${st.rgb}, ${(alpha * 0.18).toFixed(3)})`;
          ctx.fill();
        }

        // Scroll-velocity warp streak when user scrolls dashboard
        const streak = Math.max(-28, Math.min(28, scrollVel * st.depth * 0.42));
        if (Math.abs(streak) > 1.2) {
          ctx.strokeStyle = `rgba(${st.rgb}, ${(alpha * 0.65).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, st.r * 0.9);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx, sy + streak);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${st.rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();

        if (st.sparkle && alpha > 0.48) {
          const arm = st.r * (3.0 + twinkle * 2.1);
          ctx.strokeStyle = `rgba(${st.rgb}, ${(alpha * 0.62).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(sx - arm, sy);
          ctx.lineTo(sx + arm, sy);
          ctx.moveTo(sx, sy - arm);
          ctx.lineTo(sx, sy + arm);
          ctx.stroke();
        }
      }

      // Dynamic constellation threads between nearby bright stars (desktop only to keep mobile GPU fast)
      if (!isNarrow) {
        for (let i = 0; i < brightCoords.length; i += 1) {
          const a = brightCoords[i];
          for (let j = i + 1; j < brightCoords.length; j += 1) {
            const b = brightCoords[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 12500) {
              const lineAlpha = (1 - d2 / 12500) * 0.16 * intensity;
              ctx.strokeStyle = `rgba(56, 189, 248, ${lineAlpha.toFixed(3)})`;
              ctx.lineWidth = 0.75;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      // 2. Shooting stars across space
      if (!reducedMotion) {
        if (!meteor.active && t > meteor.nextAt) {
          meteor.active = true;
          meteor.x = width * (0.12 + nextRand() * 0.65);
          meteor.y = height * (0.04 + nextRand() * 0.36);
          meteor.vx = 7.2 + nextRand() * 4.0;
          meteor.vy = 2.6 + nextRand() * 2.0;
          meteor.life = 0;
          meteor.maxLife = 42;
        }
        if (meteor.active) {
          meteor.x += meteor.vx;
          meteor.y += meteor.vy;
          meteor.life += 1;
          const mProg = meteor.life / meteor.maxLife;
          const mAlpha = Math.sin(Math.PI * mProg) * 0.78 * intensity;
          ctx.strokeStyle = `rgba(186, 230, 253, ${mAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(meteor.x, meteor.y);
          ctx.lineTo(meteor.x - meteor.vx * 7.5, meteor.y - meteor.vy * 7.5);
          ctx.stroke();
          if (meteor.life >= meteor.maxLife) {
            meteor.active = false;
            meteor.nextAt = t + 4500 + nextRand() * 5500;
          }
        }
      }

      // 3. Moving, animated mathematical formulas & geometric diagrams (idle drift + scroll parallax)
      for (let i = 0; i < activeEphemeralLimit; i += 1) {
        let item = ephemerals[i];
        let progress = reducedMotion ? 0.5 : (t - item.born) / item.duration;
        if (!reducedMotion && progress >= 1) {
          ephemerals[i] = null;
          item = spawnEphemeral(t, 0, i);
          ephemerals[i] = item;
          progress = 0;
        }
        if (progress < 0) continue;

        if (!reducedMotion) {
          item.baseX += item.vx * dt;
          item.baseY += item.vy * dt;
          if (item.baseX < item.minX || item.baseX > item.maxX) {
            item.vx = -item.vx;
            item.baseX = Math.min(item.maxX, Math.max(item.minX, item.baseX));
          }
        }

        const env = Math.sin(Math.PI * Math.min(1, Math.max(0, progress)));
        const eased = env * env * (3 - 2 * env);
        const alpha = eased * (0.24 + 0.56 * intensity);
        if (alpha <= 0.01) continue;

        const swayX = reducedMotion
          ? 0
          : Math.sin(t * item.swayFreq + item.swayPhase) * item.swayAmp;
        const drawX = Math.min(
          item.maxX,
          Math.max(item.minX, item.baseX + swayX + smoothPtrX * item.depth * 30)
        );
        const drawY = wrap(
          item.baseY - smoothScrollY * item.depth + smoothPtrY * item.depth * 30,
          Math.max(480, height)
        );

        const rgb = item.hue === "teal" ? "94, 234, 212" : "125, 211, 252";

        if (typeof ctx.save === "function") ctx.save();
        if (typeof ctx.translate === "function") {
          ctx.translate(drawX, drawY);
        }
        if (!reducedMotion && item.kind === "diagram" && typeof ctx.rotate === "function") {
          ctx.rotate((progress - 0.5) * item.rotSpeed);
        }

        if (item.kind === "formula" && typeof ctx.fillText === "function") {
          ctx.font = 'italic 15.5px "Cambria Math", "Georgia", "Times New Roman", serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.fillText(item.value, 0, 0);
        } else {
          drawDiagram(item.value, alpha, rgb, progress);
        }

        if (typeof ctx.restore === "function") ctx.restore();
      }

      if (!reducedMotion && typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame((nextT) => {
          if (typeof document !== "undefined" && document.hidden) {
            setTimeout(() => window.requestAnimationFrame(drawFrame), 400);
          } else {
            drawFrame(nextT);
          }
        });
      }
    };

    resize();
    if (window.addEventListener) {
      window.addEventListener("resize", resize);
      window.addEventListener(
        "scroll",
        () => {
          targetScrollY = Number(window.scrollY || window.pageYOffset) || 0;
        },
        { passive: true }
      );
      window.addEventListener(
        "pointermove",
        (e) => {
          if (!width || !height) return;
          targetPtrX = (e.clientX / width) - 0.5;
          targetPtrY = (e.clientY / height) - 0.5;
        },
        { passive: true }
      );
    }
    drawFrame(0);
  };

  initMathCanvas();

  // Mobile drawer menu toggle + auto-close on navigation or outside tap
  const initMobileNavDrawer = () => {
    const nav = el("pill-nav");
    const toggleBtn = el("nav-menu-toggle");
    if (!nav || !toggleBtn || !toggleBtn.addEventListener) return;

    const setMenuOpen = (open) => {
      if (nav.classList) {
        if (open) nav.classList.add("is-menu-open");
        else nav.classList.remove("is-menu-open");
      }
      if (toggleBtn.setAttribute) {
        toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
        toggleBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      }
    };

    toggleBtn.addEventListener("click", (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
      const isOpen = nav.classList && nav.classList.contains("is-menu-open");
      setMenuOpen(!isOpen);
    });

    if (typeof document !== "undefined" && document.addEventListener) {
      document.addEventListener("click", (e) => {
        if (!nav.classList || !nav.classList.contains("is-menu-open")) return;
        const t = e.target;
        if (t && t.closest && t.closest("[data-nav-sec]")) {
          setMenuOpen(false);
          return;
        }
        if (nav.contains && !nav.contains(t)) {
          setMenuOpen(false);
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && nav.classList && nav.classList.contains("is-menu-open")) {
          setMenuOpen(false);
        }
      });
    }
  };

  initMobileNavDrawer();

  // Navbar frosted background appears only after scrolling (floating at the very top)
  const initNavScrollState = () => {
    const nav = el("pill-nav");
    if (!nav || !nav.classList || typeof window === "undefined" || !window.addEventListener) return;
    let scrolledState = null;
    const update = () => {
      const y = Number(window.scrollY || window.pageYOffset) || 0;
      const next = y > 24;
      if (next === scrolledState) return;
      scrolledState = next;
      if (next) nav.classList.add("is-scrolled");
      else nav.classList.remove("is-scrolled");
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  };

  // Pop-up entrance animation per section/card (desktop repeats on re-entry; mobile reveals once for 60fps scroll)
  const initPopAnimations = () => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    if (!document.documentElement || !document.querySelectorAll) return;
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof window.IntersectionObserver !== "function") return;

    const isTouchOrNarrow =
      (Number(window.innerWidth) || 1280) <= 768 ||
      (typeof window.matchMedia === "function" && window.matchMedia("(hover: none)").matches);

    const SELECTORS = [
      ".hero-card",
      ".section-head",
      ".pillar-card",
      ".project-card",
      ".workflow-step",
      ".journey-item",
      ".about-section",
      "#more-work",
      "#education",
      ".footer-cta"
    ].join(",");

    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const node = entry.target;
          if (!node || !node.classList) return;
          if (entry.isIntersecting && (entry.intersectionRatio === undefined || entry.intersectionRatio >= 0.05)) {
            if (!node.classList.contains("is-in")) {
              node.classList.remove("pop-replay");
              node.classList.add("is-in");
            }
            if (isTouchOrNarrow && typeof observer.unobserve === "function") {
              observer.unobserve(node);
            }
          } else if (!isTouchOrNarrow && !entry.isIntersecting) {
            node.classList.remove("is-in");
            node.classList.remove("pop-replay");
          }
        });
      },
      { threshold: isTouchOrNarrow ? 0.05 : [0, 0.05], rootMargin: "0px 0px -6% 0px" }
    );

    refreshPop = () => {
      const nodes = Array.from(document.querySelectorAll(SELECTORS));
      const groupCount = new Map();
      nodes.forEach((node) => {
        if (!node.classList || node.classList.contains("reveal-pop")) return;
        node.classList.add("reveal-pop");
        const parent = node.parentElement;
        const idx = groupCount.get(parent) || 0;
        groupCount.set(parent, idx + 1);
        const delayMs = isTouchOrNarrow ? Math.min(idx, 3) * 45 : Math.min(idx, 5) * 90;
        if (node.style) node.style.setProperty("--pop-delay", `${delayMs}ms`);
        observer.observe(node);
      });
      document.documentElement.classList.add("js-pop");
      if (typeof refreshScrollbarMetrics === "function") refreshScrollbarMetrics();
    };

    // Replay the pop animation on the destination section when a navbar link is clicked
    document.addEventListener("click", (e) => {
      const link = e.target && e.target.closest ? e.target.closest("[data-nav-sec]") : null;
      if (!link || !link.dataset) return;
      const sec = el(link.dataset.navSec);
      if (!sec) return;
      setTimeout(() => {
        const targets = Array.from(sec.querySelectorAll(".reveal-pop"));
        if (sec.classList && sec.classList.contains("reveal-pop")) targets.unshift(sec);
        targets.forEach((node, i) => {
          node.classList.add("is-in");
          node.classList.remove("pop-replay");
          void node.offsetWidth;
          if (node.style) node.style.setProperty("--pop-delay", `${Math.min(i, 6) * 80}ms`);
          node.classList.add("pop-replay");
        });
      }, 420);
    });
  };

  // Active section indicator in Floating Pill Navbar (never hides content)
  const initActiveNavObserver = () => {
    if (typeof window === "undefined" || typeof window.IntersectionObserver !== "function") return;
    if (typeof document === "undefined" || !document.querySelectorAll) return;

    const navLinks = Array.from(document.querySelectorAll("[data-nav-sec]"));
    if (navLinks.length === 0) return;

    const setActive = (secId) => {
      navLinks.forEach((link) => {
        if (link.dataset && link.dataset.navSec === secId) {
          link.classList.add("is-active");
        } else {
          link.classList.remove("is-active");
        }
      });
    };

    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target && entry.target.id) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: "-22% 0px -62% 0px", threshold: 0.05 }
    );

    ["pillars-section", "proyek-section", "journey-section", "more-work"].forEach((id) => {
      const sec = el(id);
      if (sec) observer.observe(sec);
    });
  };

  const bidangContainer = el("bidang");
  if (bidangContainer && bidangContainer.addEventListener) {
    bidangContainer.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest ? e.target.closest("button[data-k]") : null;
      if (!btn) return;
      const nextKey = btn.dataset.k || "";
      if (typeof location !== "undefined") {
        location.hash = nextKey;
      }
    });
  }

  const openLightbox = (src, caption) => {
    const box = el("lightbox");
    const img = el("lightbox-img");
    const cap = el("lightbox-caption");
    const safe = safeUrl(src);
    if (!box || !img || !safe) return;
    img.src = safe;
    img.alt = caption || "Image preview";
    if (cap) cap.textContent = caption || "";
    box.hidden = false;
  };

  const closeLightbox = () => {
    const box = el("lightbox");
    const img = el("lightbox-img");
    if (box) box.hidden = true;
    if (img) img.removeAttribute("src");
  };

  const copyText = (text, btn) => {
    const markCopied = () => {
      const orig = btn.textContent;
      btn.textContent = "Copied!";
      btn.classList.add("is-copied");
      setTimeout(() => {
        btn.textContent = orig;
        btn.classList.remove("is-copied");
      }, 1800);
    };
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(() => {});
      return;
    }
    if (typeof document !== "undefined" && document.createElement) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "absolute";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        markCopied();
      } catch (_) {}
      document.body.removeChild(ta);
    }
  };

  // Interactive Card Spotlight & Subtle 3D Tilt (disabled on touch devices or when simulator is open)
  const initInteractiveCards = () => {
    if (typeof document === "undefined" || !document.addEventListener) return;
    const isTouchOrReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.matchMedia("(hover: none)").matches);

    if (isTouchOrReduced) return;

    const reducedMotion = false;

    let activeCard = null;

    const resetCard = (card) => {
      if (!card || !card.style) return;
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
    };

    document.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const card = e.target && e.target.closest ? e.target.closest(".interactive-card") : null;
      if (activeCard && activeCard !== card) {
        resetCard(activeCard);
      }
      activeCard = card;
      if (!card || !card.getBoundingClientRect || !card.style) return;

      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--spot-x", `${Math.round(x)}px`);
      card.style.setProperty("--spot-y", `${Math.round(y)}px`);

      const hasOpenSim = card.querySelector && card.querySelector(".sim-details[open]");
      if (hasOpenSim) {
        card.classList.add("has-open-sim");
        resetCard(card);
        return;
      }
      card.classList.remove("has-open-sim");

      if (!reducedMotion) {
        const nx = (x / rect.width) - 0.5;
        const ny = (y / rect.height) - 0.5;
        const maxDeg = card.classList.contains("project-card") || card.classList.contains("hero-card") ? 1.4 : 3.2;
        const tiltX = (-ny * maxDeg).toFixed(2);
        const tiltY = (nx * maxDeg).toFixed(2);
        card.style.setProperty("--tilt-x", `${tiltX}deg`);
        card.style.setProperty("--tilt-y", `${tiltY}deg`);
      }
    });

    document.addEventListener(
      "toggle",
      (e) => {
        const det = e.target;
        if (!det || !det.classList || !det.classList.contains("sim-details")) return;
        const parentCard = det.closest ? det.closest(".interactive-card") : null;
        if (!parentCard) return;
        if (det.open) {
          parentCard.classList.add("has-open-sim");
          resetCard(parentCard);
        } else {
          parentCard.classList.remove("has-open-sim");
        }
      },
      true
    );
  };

  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("click", (e) => {
      const target = e.target;
      if (!target || !target.closest) return;

      const pillarBtn = target.closest(".pillar-action");
      if (pillarBtn) {
        const role = pillarBtn.dataset ? pillarBtn.dataset.pillarRole : "";
        const dest = pillarBtn.dataset ? pillarBtn.dataset.pillarTarget : "";
        if (role && typeof location !== "undefined") {
          if (location.hash !== `#${role}`) {
            location.hash = role;
          } else {
            tampil();
          }
        }
        if (dest && dest.startsWith("#")) {
          const sec = el(dest.slice(1));
          if (sec && typeof sec.scrollIntoView === "function") {
            sec.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
        return;
      }

      const copyBtn = target.closest("[data-copy-email]");
      if (copyBtn) {
        copyText(copyBtn.dataset.copyEmail || "", copyBtn);
        return;
      }

      const zoomBtn = target.closest("[data-lightbox-src]");
      if (zoomBtn) {
        openLightbox(zoomBtn.dataset.lightboxSrc, zoomBtn.dataset.lightboxCaption);
        return;
      }

      if (target.closest("#lightbox-close") || target.closest("[data-close-lightbox]")) {
        closeLightbox();
        return;
      }

      const presetBtn = target.closest("[data-sim-preset]");
      if (presetBtn) {
        const name = presetBtn.dataset.simPreset;
        if (SIM_PRESETS[name]) {
          simState = { ...SIM_PRESETS[name] };
          syncSimInputs();
          updateRainSimulator();
        }
        return;
      }

      const housePresetBtn = target.closest("[data-house-preset]");
      if (housePresetBtn) {
        const name = housePresetBtn.dataset.housePreset;
        if (HOUSE_PRESETS[name]) {
          houseState = { ...HOUSE_PRESETS[name] };
          syncHouseInputs();
          updateHouseSimulator();
        }
      }
    });

    const handleSimChange = (e) => {
      const simInput = e.target && e.target.closest ? e.target.closest("[data-sim-key]") : null;
      if (simInput) {
        const key = simInput.dataset.simKey;
        simState[key] = Number(simInput.value);
        updateRainSimulator();
        return;
      }

      const houseInput = e.target && e.target.closest ? e.target.closest("[data-house-key]") : null;
      if (houseInput) {
        const key = houseInput.dataset.houseKey;
        if (key === "kabupaten") {
          houseState.kabupaten = houseInput.value;
          const list = HOUSE_DISTRICTS[houseState.kabupaten] || HOUSE_DISTRICTS.Sleman;
          houseState.kecamatan = list[0][0];
          const kecSelect = el("house-kecamatan");
          if (kecSelect) {
            kecSelect.innerHTML = renderDistrictOptionsHtml(houseState.kabupaten, houseState.kecamatan);
            kecSelect.value = houseState.kecamatan;
          }
        } else if (key === "kecamatan") {
          houseState.kecamatan = houseInput.value;
        } else {
          houseState[key] = Number(houseInput.value);
        }
        updateHouseSimulator();
      }
    };
    document.addEventListener("input", handleSimChange);
    document.addEventListener("change", handleSimChange);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
    });
  }

  if (typeof window !== "undefined") {
    window.addEventListener("hashchange", tampil);
  }

  initNavScrollState();
  initPopAnimations();
  tampil();
  initActiveNavObserver();
  initInteractiveCards();
})();
