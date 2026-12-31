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

  if (typeof data === "undefined" || !data || !data.profil) {
    return;
  }

  const p = data.profil;

  const setHtml = (id, html) => {
    const node = el(id);
    if (node) node.innerHTML = html;
  };

  const getActiveRole = () => {
    const rawHash = (typeof location !== "undefined" ? location.hash : "").slice(1);
    return data.bidang && Object.prototype.hasOwnProperty.call(data.bidang, rawHash)
      ? rawHash
      : "";
  };

  const extractUsername = (raw) => {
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

  function renderCv() {
    const aktif = getActiveRole();
    const roleObj = aktif ? data.bidang[aktif] : null;

    const backLink = el("cv-back");
    if (backLink) {
      const backHref = safeUrl(aktif ? `index.html#${aktif}` : "index.html") || "index.html";
      backLink.setAttribute("href", backHref);
    }

    const roleButtons = [["", "All"], ...Object.entries(data.bidang || {})]
      .map(([k, v]) => {
        const label = typeof v === "string" ? v : v.nama;
        return `<button type="button" class="role-btn" data-k="${escapeHtml(k)}" aria-pressed="${k === aktif}">${escapeHtml(label)}</button>`;
      })
      .join("");
    setHtml("cv-bidang", roleButtons);

    // Header
    const emailHref = safeUrl(p.email ? `mailto:${p.email}` : "");
    const githubUser = extractUsername(p.github);
    const linkedinUser = extractUsername(p.linkedin);
    const availText = String(p.ketersediaan || "").trim();

    const contactItems = [
      p.kota && `<span>${escapeHtml(p.kota)}</span>`,
      emailHref && `<a href="${escapeHtml(emailHref)}">${escapeHtml(p.email)}</a>`,
      githubUser && `<span>GitHub: ${escapeHtml(githubUser)}</span>`,
      linkedinUser && `<span>LinkedIn: ${escapeHtml(linkedinUser)}</span>`
    ].filter(Boolean);

    const roleSubtitle = roleObj
      ? `${roleObj.nama} · ${p.pendidikan}`
      : p.pendidikan;

    setHtml(
      "cv-header",
      `<h1>${escapeHtml(p.nama)}</h1>
       <p class="cv-role">${escapeHtml(roleSubtitle)}</p>
       ${availText ? `<p class="cv-availability">${escapeHtml(availText)}</p>` : ""}
       <p class="cv-contact-line">${contactItems.join(' <span class="sep" aria-hidden="true">|</span> ')}</p>`
    );

    // Summary
    setHtml(
      "cv-summary",
      `<h2>Summary</h2>
       <p>${escapeHtml(roleObj ? roleObj.ringkasan : p.ringkasan)}</p>`
    );

    // About Me (concise for CV)
    const aboutCvText = String(p.tentangCV || "").trim() || (Array.isArray(p.tentang) && p.tentang[0]) || "";
    setHtml(
      "cv-about",
      aboutCvText
        ? `<h2>About Me</h2>
           <p>${escapeHtml(aboutCvText)}</p>`
        : ""
    );

    // Education
    setHtml(
      "cv-education",
      `<h2>Education</h2>
       <div class="cv-item">
         <div class="cv-item-head">
           <strong>${escapeHtml(p.pendidikan)}</strong>
           <span class="cv-date">${escapeHtml(p.masa)}</span>
         </div>
         <p class="cv-meta">${p.ipk ? `GPA ${escapeHtml(p.ipk)}` : ""}${p.kota ? ` · ${escapeHtml(p.kota)}` : ""}</p>
         <p><strong>Relevant coursework:</strong> ${escapeHtml(Array.isArray(p.matakuliah) ? p.matakuliah.join(", ") : "")}</p>
       </div>`
    );

    // Projects (sorted & filtered)
    const urut = roleObj && Array.isArray(roleObj.urutan) ? roleObj.urutan : [];
    const orderIndex = (id) => {
      const idx = urut.indexOf(id);
      return idx === -1 ? Number.MAX_SAFE_INTEGER : idx;
    };
    const projects = [...(Array.isArray(data.proyek) ? data.proyek : [])]
      .sort((a, b) => orderIndex(a.id) - orderIndex(b.id))
      .filter((x) => !aktif || (Array.isArray(x.bidang) && x.bidang.includes(aktif)));

    // Technical skills: role-focused skills + distinct project tools
    const skillSet = new Set();
    if (roleObj && Array.isArray(roleObj.skill)) {
      roleObj.skill.forEach((s) => skillSet.add(s));
    } else if (data.bidang) {
      Object.values(data.bidang).forEach((b) => {
        if (Array.isArray(b.skill)) b.skill.forEach((s) => skillSet.add(s));
      });
    }
    const toolSet = new Set();
    projects.forEach((proj) => {
      if (Array.isArray(proj.alat)) {
        proj.alat.forEach((tool) => {
          if (!skillSet.has(tool)) toolSet.add(tool);
        });
      }
    });

    setHtml(
      "cv-skills",
      `<h2>Technical Skills</h2>
       <p><strong>Core:</strong> ${escapeHtml([...skillSet].join(", "))}</p>
       ${toolSet.size > 0 ? `<p><strong>Additional tools used in projects:</strong> ${escapeHtml([...toolSet].join(", "))}</p>` : ""}`
    );

    const projectsHtml = projects
      .map((x) => {
        const bullets = Array.isArray(x.poinCV) && x.poinCV.length > 0 ? x.poinCV : x.hasil;
        const bulletList = Array.isArray(bullets)
          ? `<ul>${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
          : "";

        const tautan = x.tautan || {};
        const demoUrl = safeUrl(tautan.demo);
        const codeUrl = safeUrl(tautan.kode);
        const linkLines = [
          demoUrl && `<span>Demo: <a class="cv-url" href="${escapeHtml(demoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(demoUrl)}</a></span>`,
          codeUrl && `<span>Code: <a class="cv-url" href="${escapeHtml(codeUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(codeUrl)}</a></span>`
        ].filter(Boolean);

        const linksBlock =
          linkLines.length > 0
            ? `<p class="cv-links">${linkLines.join(" &nbsp;|&nbsp; ")}</p>`
            : "";

        return `<article class="cv-item">
          <div class="cv-item-head">
            <strong>${escapeHtml(x.judul)}</strong>
            <span class="cv-date">${escapeHtml(x.tim)}${x.status ? ` · ${escapeHtml(x.status)}` : ""}</span>
          </div>
          ${bulletList}
          <p class="cv-meta"><strong>Tools:</strong> ${escapeHtml(Array.isArray(x.alat) ? x.alat.join(", ") : "")}</p>
          ${linksBlock}
        </article>`;
      })
      .join("");

    setHtml("cv-projects", `<h2>Selected Projects</h2>${projectsHtml}`);

    // Additional coursework & research (filtered by bidang when #analis or #ai is active)
    const lainItems = Array.isArray(data.lain) ? data.lain : [];
    const lainFiltered = aktif
      ? lainItems.filter((w) => Array.isArray(w.bidang) && w.bidang.includes(aktif))
      : lainItems;

    const otherListHtml = lainFiltered
      .map((w) => {
        const linkUrl = safeUrl(w.tautan);
        const linkPart = linkUrl
          ? ` (<a class="cv-url" href="${escapeHtml(linkUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(linkUrl)}</a>)`
          : "";
        return `<li><strong>${escapeHtml(w.judul)}:</strong> ${escapeHtml(w.isi || w.awam)}${linkPart}</li>`;
      })
      .join("");

    setHtml(
      "cv-other",
      `<h2>Additional Coursework &amp; Research</h2>
       <ul class="cv-compact-list">${otherListHtml}</ul>`
    );

    // Organization, Training & Languages
    const orgHtml = (Array.isArray(p.organisasi) ? p.organisasi : [])
      .map(
        (o) =>
          `<div class="cv-item">
             <div class="cv-item-head">
               <strong>${escapeHtml(o.peran)}, ${escapeHtml(o.nama)}</strong>
               <span class="cv-date">${escapeHtml(o.periode)}</span>
             </div>
             <p>${escapeHtml(o.poin)}</p>
           </div>`
      )
      .join("");

    setHtml(
      "cv-activities",
      `<h2>Organization, Training &amp; Languages</h2>
       ${orgHtml}
       <p><strong>Training:</strong> ${escapeHtml(Array.isArray(p.pelatihan) ? p.pelatihan.join(", ") : "")}</p>
       <p><strong>Languages:</strong> ${escapeHtml(p.bahasa)}</p>`
    );
  }

  const bidangContainer = el("cv-bidang");
  if (bidangContainer) {
    bidangContainer.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest ? e.target.closest("button[data-k]") : null;
      if (!btn) return;
      const nextKey = btn.dataset.k || "";
      if (typeof location !== "undefined") {
        location.hash = nextKey;
      }
    });
  }

  const printBtn = el("cv-print-btn");
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      if (typeof window !== "undefined" && typeof window.print === "function") {
        window.print();
      }
    });
  }

  if (typeof window !== "undefined") {
    window.addEventListener("hashchange", renderCv);
  }

  renderCv();
})();
