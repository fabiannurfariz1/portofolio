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
        '<rect width="800" height="450" fill="#0e1729" stroke="#60a5fa" stroke-opacity="0.45" stroke-width="2"/>' +
        '<text x="400" y="215" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="500" fill="#f1f5f9">Image unavailable</text>' +
        '<text x="400" y="246" text-anchor="middle" font-family="monospace" font-size="13" fill="#7f91ab">Check file path in gambar/</text>' +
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

  const parseStatHighlight = (raw, index) => {
    const str = String(raw ?? "").trim();
    const fallbackLabels = ["Sample", "Method", "Validation", "Evaluation"];

    const leadingNum = str.match(/^([0-9][0-9.,%±]*)\s+(.+)$/);
    if (leadingNum) {
      return { label: leadingNum[2], figure: leadingNum[1], isKey: index === 2 };
    }

    const trailingNum = str.match(/^(.+?)\s+([0-9][0-9.,%±]*)$/);
    if (trailingNum) {
      return { label: trailingNum[1], figure: trailingNum[2], isKey: index === 2 };
    }

    return { label: fallbackLabels[index] || "Detail", figure: str, isKey: false };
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
          <p class="sim-title">Perceptron umbrella recommendation</p>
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
              <label for="sim-RainToday">Rain today</label>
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
        <span class="sim-decision-label">${res.takeUmbrella ? "Take an umbrella" : "No umbrella needed"}</span>
        <span class="sim-decision-score">Decision score s = ${escapeHtml(res.score.toFixed(2))} (${res.takeUmbrella ? ">= 0" : "< 0"})</span>
      </div>
      <p class="sim-bars-title">Top feature contributions (blue: toward rain, slate: toward dry)</p>
      ${barsHtml}
    `;
  };

  const syncSimInputs = () => {
    Object.keys(simState).forEach((key) => {
      const input = el(`sim-${key}`);
      if (input) input.value = String(simState[key]);
    });
  };

  // Interactive Yogyakarta House Price Estimator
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
      return `IDR ${(millionVal / 1000).toFixed(2)}B`;
    }
    return `IDR ${Math.round(millionVal).toLocaleString("en-US")}M`;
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
            <p class="sim-title">Asking-price estimator calibrated to study medians</p>
            <div class="sim-presets">
              <button type="button" class="sim-preset-btn" data-house-preset="sleman">Sleman standard</button>
              <button type="button" class="sim-preset-btn" data-house-preset="depok">Depok larger home</button>
              <button type="button" class="sim-preset-btn" data-house-preset="bantul">Bantul starter</button>
            </div>
          </div>
          <div class="sim-layout">
            <div class="sim-inputs">
              <div class="sim-field">
                <label for="house-kabupaten">Regency / city</label>
                <select id="house-kabupaten" data-house-key="kabupaten">${kabOptions}</select>
              </div>
              <div class="sim-field">
                <label for="house-kecamatan">District (kecamatan)</label>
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
        <span class="house-price-label">Estimated asking price (${escapeHtml(houseState.kecamatan)})</span>
        <span class="house-price-value">${escapeHtml(formatIdrMillion(res.estimate))}</span>
        <span class="house-price-range">Typical ±24.7% MAPE band: ${escapeHtml(formatIdrMillion(res.low))} – ${escapeHtml(formatIdrMillion(res.high))}</span>
      </div>
      <p class="sim-bars-title">Adjustment vs district median (${escapeHtml(formatIdrMillion(res.base))})</p>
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
        photoEl.alt = `${p.nama || "Profile"} portrait`;
        photoEl.hidden = false;
        if (photoWrap) photoWrap.hidden = false;
      } else {
        photoEl.removeAttribute("src");
        photoEl.hidden = true;
        if (photoWrap) photoWrap.hidden = true;
      }
    }

    const subParts = [p.pendidikan, p.kota].filter(Boolean);
    setText("subjudul", subParts.join(" · "));

    const portraitMetaParts = ["UNS Math '24", p.ipk ? `GPA ${p.ipk}` : ""].filter(Boolean);
    setText("foto-meta", portraitMetaParts.join(" · "));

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
        return `<article class="pillar-item">
          <div class="pillar-head">
            <span class="pillar-num">${escapeHtml(pl.kode)}</span>
            <h3 class="pillar-title">${escapeHtml(pl.judul)}</h3>
          </div>
          <p class="pillar-desc">${escapeHtml(pl.isi)}</p>
          <button type="button" class="pillar-action"${roleAttr}${targetAttr}>
            <span>${escapeHtml(pl.aksi || "Explore section")}</span>
            <span class="pillar-action-arrow" aria-hidden="true">&rarr;</span>
          </button>
        </article>`;
      })
      .join("");
    setHtml("pillars-grid", pillarsHtml);

    const steps = Array.isArray(data.alurKerja) ? data.alurKerja : [];
    const workflowHtml = steps
      .map(
        (st) => `<article class="workflow-step">
          <span class="workflow-num">${escapeHtml(st.langkah)}</span>
          <h3 class="workflow-title">${escapeHtml(st.judul)}</h3>
          <p class="workflow-desc">${escapeHtml(st.isi)}</p>
        </article>`
      )
      .join("");
    setHtml("workflow-grid", workflowHtml);

    const milestones = Array.isArray(data.perjalanan) ? data.perjalanan : [];
    const journeyHtml = milestones
      .map(
        (m) => `<div class="journey-row">
          <div class="journey-time">
            <span class="journey-period">${escapeHtml(m.periode)}</span>
            <span class="journey-cat">${escapeHtml(m.kategori)}</span>
          </div>
          <div class="journey-body">
            <h3 class="journey-title">${escapeHtml(m.judul)}</h3>
            <p class="journey-desc">${escapeHtml(m.isi)}</p>
          </div>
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

    const actions = [
      '<a class="btn-primary" href="#proyek-section">Explore case studies</a>',
      cvHref ? `<a class="btn-secondary" href="${escapeHtml(cvHref)}">${escapeHtml(cvLabel)}</a>` : ""
    ].filter(Boolean);
    setHtml("kontak", actions.join(""));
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

    const label = roleObj ? `Core skills (${roleObj.nama})` : "Core skills";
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

        const statusText = x.status
          ? x.status.charAt(0).toUpperCase() + x.status.slice(1)
          : "";
        const statusHtml = statusText
          ? `<span class="status-badge">${escapeHtml(statusText)}</span>`
          : "";

        const statsHtml =
          Array.isArray(x.sorotan) && x.sorotan.length > 0
            ? `<div class="stat-strip">${x.sorotan
                .map((m, idx) => {
                  const st = parseStatHighlight(m, idx);
                  return `<div class="stat-cell${st.isKey ? " is-key" : ""}">
                    <span class="stat-label">${escapeHtml(st.label)}</span>
                    <span class="stat-figure">${escapeHtml(st.figure)}</span>
                  </div>`;
                })
                .join("")}</div>`
            : "";

        const orderedVisuals = [primaryVisual, ...secondaryVisuals].filter(Boolean);
        const galleryHtml =
          orderedVisuals.length > 0
            ? `<div class="evidence-gallery">${orderedVisuals
                .map((v, i) => {
                  const src = safeUrl(v.gambar) || FALLBACK_SVG;
                  const alt = escapeHtml(v.keterangan || "Project visual");
                  return `<figure class="evidence-item${i === 0 ? " is-primary" : ""}">
                    <button type="button" class="evidence-zoom-btn" data-lightbox-src="${escapeHtml(src)}" data-lightbox-caption="${alt}">
                      <img src="${escapeHtml(src)}" alt="${alt}" loading="lazy" onerror="this.onerror=null;this.src=window.__portfolioFallbackImg;">
                    </button>
                    <figcaption>${alt}</figcaption>
                  </figure>`;
                })
                .join("")}</div>`
            : "";

        const simHtml =
          x.id === "payung"
            ? renderRainSimulatorHtml()
            : x.id === "harga-rumah"
              ? renderHouseSimulatorHtml()
              : "";

        return `<article class="case-study">
          <div class="project-head">
            <h3>${escapeHtml(x.judul)}</h3>
            ${statusHtml}
          </div>
          <p class="meta">${escapeHtml(x.tim)} &middot; ${escapeHtml(awam.peran)}</p>
          ${statsHtml}
          <div class="case-narrative">
            <div class="case-question-col">
              <p class="awam-question">${escapeHtml(awam.soal)}</p>
              ${x.ringkasan ? `<p class="project-summary">${escapeHtml(x.ringkasan)}</p>` : ""}
              ${actionsHtml}
            </div>
            <div class="case-findings-col">
              ${daftarHtml(awam.hasil)}
            </div>
          </div>
          ${galleryHtml}
          ${simHtml}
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
      <article id="more-work" class="editorial-col">
        <h2>More work</h2>
        <ul class="more-list">${lainListHtml}</ul>
      </article>
      <article id="education" class="editorial-col">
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
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',
    linkedin:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
    instagram:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>'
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
        <p class="footer-title">Open to Data Analyst and AI / Machine Learning internship or entry-level opportunities</p>
        <div class="footer-actions">${primaryActions.join("")}</div>
        ${socialLinks.length > 0 ? `<div class="footer-socials" aria-label="Social media">${socialLinks.join("")}</div>` : ""}
      </div>
      <p class="footer-meta">${escapeHtml(p.nama)} &middot; ${escapeHtml(p.kota)}</p>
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

  // Clear Math FX Toggle (visibly toggles both coordinate grid plane and animated math formulas/diagrams)
  let fxEnabled = true;
  let kickCanvasRender = null;

  const applyFxState = (enabled, persist = true) => {
    fxEnabled = Boolean(enabled);
    if (typeof document !== "undefined" && document.documentElement && document.documentElement.style) {
      document.documentElement.style.setProperty("--fx-opacity", fxEnabled ? "1" : "0");
    }
    const toggleBtn = el("canvas-toggle");
    if (toggleBtn && toggleBtn.setAttribute) {
      toggleBtn.setAttribute("aria-pressed", fxEnabled ? "true" : "false");
    }
    setText("canvas-toggle-label", fxEnabled ? "Math FX: On" : "Math FX: Off");
    if (fxEnabled && typeof kickCanvasRender === "function") {
      kickCanvasRender();
    }
    if (persist) {
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem("fnf_math_fx", fxEnabled ? "1" : "0");
        }
      } catch (_) {}
    }
  };

  try {
    if (typeof localStorage !== "undefined") {
      const stored = localStorage.getItem("fnf_math_fx");
      if (stored === "0") fxEnabled = false;
    }
  } catch (_) {}
  applyFxState(fxEnabled, false);

  const canvasToggle = el("canvas-toggle");
  if (canvasToggle && canvasToggle.addEventListener) {
    canvasToggle.addEventListener("click", () => {
      applyFxState(!fxEnabled, true);
    });
  }

  let refreshScrollbarMetrics = null;

  // Overlay Floating Scrollbar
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

  // Clearly Visible, Living Mathematical Formulas & Animated Geometric Plots Canvas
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
    const nodes = [];
    const NODE_COUNT = 96;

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
      "∇L(θ) = 0 ,  ‖w‖₂ = 1",
      "RMSLE = √(1/n ∑ Δlog² y)",
      "Var(X) = E[X²] − (E[X])²"
    ];

    const DIAGRAMS = [
      "unitCircle",
      "gaussian",
      "hyperplane",
      "flowGraph",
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
    let rngSeed = 20270101;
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

    let targetScrollY = Number(window.scrollY || window.pageYOffset) || 0;
    let smoothScrollY = targetScrollY;

    const ephemerals = [];
    const EPHEMERAL_COUNT = 12;

    const pickPosition = (existing, entry) => {
      const w = Math.max(320, width);
      const h = Math.max(480, height);
      const halfSpan =
        entry && entry.kind === "formula"
          ? Math.min(130, Math.round(entry.value.length * 4.2) + 16)
          : 52;
      const minX = Math.min(w * 0.45, halfSpan + 16);
      const maxX = Math.max(w * 0.55, w - halfSpan - 16);
      const clampX = (rawX) => Math.min(maxX, Math.max(minX, rawX));

      for (let attempt = 0; attempt < 16; attempt += 1) {
        const side = nextRand();
        let x;
        if (w > 1180) {
          // Keep formulas & diagrams cleanly in the outer left/right wings flanking the 1120px architectural sheet
          const wingW = Math.max(80, (w - 1120) / 2);
          x =
            side < 0.5
              ? clampX(16 + nextRand() * Math.max(16, wingW - 32))
              : clampX(w - wingW + 16 + nextRand() * Math.max(16, wingW - 32));
        } else {
          x = clampX(w * (0.08 + nextRand() * 0.84));
        }
        const y = h * (0.08 + nextRand() * 0.84);
        let tooClose = false;
        for (let i = 0; i < existing.length; i += 1) {
          const other = existing[i];
          if (!other) continue;
          const dx = other.baseX - x;
          const dy = other.baseY - y;
          if (dx * dx + dy * dy < 22000) {
            tooClose = true;
            break;
          }
        }
        if (!tooClose) return { x, y, minX, maxX };
      }
      return {
        x: clampX(w * (0.12 + nextRand() * 0.76)),
        y: h * (0.1 + nextRand() * 0.8),
        minX,
        maxX
      };
    };

    const spawnEphemeral = (now, staggerFrac, slotIndex) => {
      const entry = nextDeckItem();
      const duration = 7600 + nextRand() * 3800;
      const pos = pickPosition(ephemerals, entry);
      const depth = 0.14 + nextRand() * 0.22;
      return {
        slot: slotIndex,
        kind: entry.kind,
        value: entry.value,
        baseX: pos.x,
        baseY: pos.y + smoothScrollY * depth,
        minX: pos.minX,
        maxX: pos.maxX,
        vx: (nextRand() - 0.5) * 8,
        vy: -(7 + nextRand() * 8),
        depth,
        born: now - staggerFrac * duration,
        duration,
        hue: slotIndex % 2 === 0 ? "teal" : "sky"
      };
    };

    const initScene = () => {
      if (nodes.length === 0) {
        const colors = ["147, 197, 253", "96, 165, 250", "203, 213, 225"];
        for (let i = 0; i < NODE_COUNT; i += 1) {
          const depth = 0.08 + nextRand() * 0.24;
          nodes.push({
            x: nextRand(),
            y: nextRand(),
            r: 0.8 + nextRand() * 1.4,
            depth,
            vx: (nextRand() - 0.4) * (4 + depth * 18),
            vy: -(4 + depth * 22),
            phase: nextRand() * Math.PI * 2,
            twinkle: 0.0018 + nextRand() * 0.0026,
            rgb: colors[i % colors.length]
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
      const strokeAxis = `rgba(148, 185, 220, ${(alpha * 0.5).toFixed(3)})`;
      ctx.lineWidth = 1.3;

      if (type === "unitCircle") {
        ctx.strokeStyle = strokeAxis;
        ctx.beginPath();
        ctx.moveTo(-34, 0);
        ctx.lineTo(34, 0);
        ctx.moveTo(0, -34);
        ctx.lineTo(0, 34);
        ctx.stroke();

        ctx.strokeStyle = strokeMain;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.stroke();

        const ang = -0.6 - pulse * Math.PI * 1.4;
        const px = Math.cos(ang) * 24;
        const py = Math.sin(ang) * 24;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(px, py);
        ctx.lineTo(px, 0);
        ctx.stroke();

        ctx.fillStyle = strokeMain;
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === "gaussian") {
        ctx.strokeStyle = strokeAxis;
        ctx.beginPath();
        ctx.moveTo(-40, 18);
        ctx.lineTo(40, 18);
        ctx.moveTo(0, 21);
        ctx.lineTo(0, -24);
        ctx.stroke();

        ctx.strokeStyle = strokeMain;
        ctx.beginPath();
        const spread = 13 + Math.sin(pulse * Math.PI * 2) * 2.2;
        for (let i = -38; i <= 38; i += 2) {
          const z = i / spread;
          const y = 18 - Math.exp(-0.5 * z * z) * 34;
          if (i === -38) ctx.moveTo(i, y);
          else ctx.lineTo(i, y);
        }
        ctx.stroke();
      } else if (type === "hyperplane") {
        ctx.strokeStyle = strokeAxis;
        ctx.beginPath();
        ctx.moveTo(-32, 24);
        ctx.lineTo(34, 24);
        ctx.moveTo(-32, 24);
        ctx.lineTo(-32, -26);
        ctx.stroke();

        ctx.strokeStyle = strokeMain;
        const tilt = Math.sin(pulse * Math.PI * 2) * 4;
        ctx.beginPath();
        ctx.moveTo(-28, 18 + tilt);
        ctx.lineTo(28, -20 - tilt);
        ctx.stroke();

        [[-18, -10], [-8, -16], [-20, 2]].forEach(([cx, cy]) => {
          ctx.beginPath();
          ctx.arc(cx, cy, 2.4, 0, Math.PI * 2);
          ctx.stroke();
        });

        [[10, 12], [20, 4], [16, 17]].forEach(([cx, cy]) => {
          ctx.beginPath();
          ctx.moveTo(cx - 2.6, cy);
          ctx.lineTo(cx + 2.6, cy);
          ctx.moveTo(cx, cy - 2.6);
          ctx.lineTo(cx, cy + 2.6);
          ctx.stroke();
        });
      } else if (type === "flowGraph") {
        const pts = [[-30, 0], [0, -18], [0, 18], [30, 0]];
        const edges = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3]];
        ctx.strokeStyle = strokeAxis;
        edges.forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(pts[a][0], pts[a][1]);
          ctx.lineTo(pts[b][0], pts[b][1]);
          ctx.stroke();
        });
        const packetT = (pulse * 2) % 1;
        const seg = pulse < 0.5 ? [pts[0], pts[1]] : [pts[1], pts[3]];
        const fx = seg[0][0] + (seg[1][0] - seg[0][0]) * packetT;
        const fy = seg[0][1] + (seg[1][1] - seg[0][1]) * packetT;
        ctx.fillStyle = strokeMain;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
        ctx.fill();
        pts.forEach(([px, py]) => {
          ctx.beginPath();
          ctx.arc(px, py, 2.8, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (type === "convexLoss") {
        ctx.strokeStyle = strokeAxis;
        ctx.beginPath();
        ctx.moveTo(-32, 18);
        ctx.lineTo(32, 18);
        ctx.stroke();

        ctx.strokeStyle = strokeMain;
        ctx.beginPath();
        for (let x = -26; x <= 26; x += 2) {
          const y = 16 - (x * x) / 22;
          if (x === -26) ctx.moveTo(x, -y + 10);
          else ctx.lineTo(x, -y + 10);
        }
        ctx.stroke();

        const bx = -22 * (1 - Math.min(1, pulse * 1.25));
        const by = -(16 - (bx * bx) / 22) + 10;
        ctx.fillStyle = strokeMain;
        ctx.beginPath();
        ctx.arc(bx, by, 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = strokeAxis;
        ctx.beginPath();
        ctx.moveTo(-36, 0);
        ctx.lineTo(36, 0);
        ctx.stroke();

        ctx.strokeStyle = strokeMain;
        ctx.beginPath();
        const shift = pulse * Math.PI * 3;
        for (let x = -34; x <= 34; x += 2) {
          const u = (x / 34) * Math.PI * 2;
          const y = Math.sin(u + shift) * 13 + Math.cos(u * 2 - shift) * 4;
          if (x === -34) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    let lastTime = 0;
    let lastDrawStamp = 0;

    const drawFrame = (t) => {
      if (!fxEnabled) {
        ctx.clearRect(0, 0, width, height);
        return;
      }

      const isNarrow = width <= 768;
      const minInterval = isNarrow ? 34 : 20;
      if (!reducedMotion && lastDrawStamp && t - lastDrawStamp < minInterval) {
        if (typeof window.requestAnimationFrame === "function") {
          window.requestAnimationFrame(drawFrame);
        }
        return;
      }
      lastDrawStamp = t;

      const dt = lastTime ? Math.min(0.06, Math.max(0.001, (t - lastTime) / 1000)) : 0.016;
      lastTime = t;

      targetScrollY = Number(window.scrollY || window.pageYOffset) || 0;
      smoothScrollY += reducedMotion ? targetScrollY - smoothScrollY : (targetScrollY - smoothScrollY) * 0.16;

      ctx.clearRect(0, 0, width, height);
      const activeNodeLimit = isNarrow ? Math.min(40, nodes.length) : nodes.length;
      const activeEphemeralLimit = isNarrow ? Math.min(5, ephemerals.length) : ephemerals.length;

      // 1. Drifting coordinate stars & subtle desktop graph edges
      const nearNodes = [];
      for (let i = 0; i < activeNodeLimit; i += 1) {
        const nd = nodes[i];
        if (!reducedMotion) {
          nd.x = wrap(nd.x + (nd.vx * dt) / Math.max(320, width), 1);
          nd.y = wrap(nd.y + (nd.vy * dt) / Math.max(480, height), 1);
        }
        const sx = nd.x * width;
        const sy = wrap(nd.y * height - smoothScrollY * nd.depth, height);
        const tw = reducedMotion ? 0.8 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * nd.twinkle + nd.phase));
        const alpha = tw * 0.55;

        if (!isNarrow && nd.r > 1.45) nearNodes.push({ x: sx, y: sy });

        ctx.beginPath();
        ctx.arc(sx, sy, nd.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${nd.rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      if (!isNarrow) {
        for (let i = 0; i < nearNodes.length; i += 1) {
          for (let j = i + 1; j < nearNodes.length; j += 1) {
            const dx = nearNodes[i].x - nearNodes[j].x;
            const dy = nearNodes[i].y - nearNodes[j].y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 14000) {
              const lineAlpha = (1 - d2 / 14000) * 0.14;
              ctx.strokeStyle = `rgba(56, 189, 248, ${lineAlpha.toFixed(3)})`;
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(nearNodes[i].x, nearNodes[i].y);
              ctx.lineTo(nearNodes[j].x, nearNodes[j].y);
              ctx.stroke();
            }
          }
        }
      }

      // 2. Clearly legible mathematical formulas & animated geometric plots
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
        const alpha = eased * 0.46;
        if (alpha <= 0.01) continue;

        const drawX = item.baseX;
        const drawY = wrap(item.baseY - smoothScrollY * item.depth, Math.max(480, height));
        const rgb = item.hue === "teal" ? "147, 197, 253" : "56, 189, 248";

        if (typeof ctx.save === "function") ctx.save();
        if (typeof ctx.translate === "function") {
          ctx.translate(drawX, drawY);
        }

        if (item.kind === "formula" && typeof ctx.fillText === "function") {
          ctx.font = '500 14.5px "IBM Plex Mono", monospace';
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

    kickCanvasRender = () => {
      lastTime = 0;
      lastDrawStamp = 0;
      if (typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(drawFrame);
      } else {
        drawFrame(0);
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
    }
    drawFrame(0);
  };

  initMathCanvas();

  // Desktop Cursor-Tracked Card Spotlight (automatically skips touch devices)
  const initInteractiveCards = () => {
    if (typeof document === "undefined" || !document.addEventListener) return;
    const isTouchOrReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.matchMedia("(hover: none)").matches);
    if (isTouchOrReduced) return;

    document.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const card = e.target && e.target.closest ? e.target.closest(".interactive-card") : null;
      if (!card || !card.getBoundingClientRect || !card.style) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      card.style.setProperty("--spot-x", `${Math.round(e.clientX - rect.left)}px`);
      card.style.setProperty("--spot-y", `${Math.round(e.clientY - rect.top)}px`);
    });
  };

  // Mobile drawer menu toggle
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

  // Top bar background on scroll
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

  // Smooth Scroll-Reveal Entrance (desktop replays smoothly on re-entry; mobile single-shot for 60fps)
  const initSmoothEntrance = () => {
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
      ".hero-band",
      ".section-head",
      ".pillar-item",
      ".case-study",
      ".workflow-ledger",
      ".journey-row",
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
          if (entry.isIntersecting) {
            node.classList.add("is-in");
            if (isTouchOrNarrow && typeof observer.unobserve === "function") {
              observer.unobserve(node);
            }
          } else if (!isTouchOrNarrow) {
            node.classList.remove("is-in");
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -4% 0px" }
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
        const delayMs = Math.min(idx, 5) * 60;
        if (node.style) node.style.setProperty("--pop-delay", `${delayMs}ms`);
        observer.observe(node);
      });
      document.documentElement.classList.add("js-pop");
      if (typeof refreshScrollbarMetrics === "function") refreshScrollbarMetrics();
    };
  };

  // Active section indicator in Top Bar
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
      btn.textContent = "Copied";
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
  initSmoothEntrance();
  tampil();
  initActiveNavObserver();
  initInteractiveCards();
})();
