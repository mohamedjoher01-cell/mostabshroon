(() => {
  const VERIFY_SALT = "MMC-QADARIF-2026-OFFICIAL-CERT";

  const CENTERS = {
    mustabsheroon: {
      code: "m",
      ar: "مركز مستبشرون الطبي",
      en: "Mustabsheroon Medical Center",
      bannerEn: "Mustabsheroon Medical Center",
      defaultCertNo: "31/12 وق/وص/م م ا/ت",
      authRole: "Medical Director — Mustabsheroon Medical Center",
    },
    hoor: {
      code: "h",
      ar: "مركز حور الطبي التخصصي",
      en: "Hoor Specialized Medical Center",
      bannerEn: "HOOR SPECIALIZED MEDICAL CENTER",
      defaultCertNo: "31/12 وق/وص/م ح /ت",
      authRole: "Medical Director — Hoor Specialized Medical Center",
    },
  };

  const ROLES = {
    lab_specialist: {
      title: "Second Specialist in Medical Laboratories",
      dept: (centerEn) => `laboratory of ${centerEn}`,
      body: (title, nameHtml, dept, start, end) =>
        `This is to certify that <strong>${title}</strong>, ${nameHtml}, worked in the <span>${dept}</span> from <strong class="date-highlight">${start}</strong> to <strong class="date-highlight">${end}</strong>.`,
    },
    lab_technician: {
      title: "Medical Laboratory Technician",
      dept: (centerEn) => `Medical Laboratory Department of ${centerEn}`,
      body: (title, nameHtml, dept, start, end) =>
        `This is to certify that <strong>${title}</strong>, ${nameHtml}, worked in the <span>${dept}</span> from <strong class="date-highlight">${start}</strong> to <strong class="date-highlight">${end}</strong>, performing specimen collection, preparation, and routine laboratory procedures with high professionalism and competence.`,
    },
    doctor: {
      title: "Medical Doctor (General Practitioner)",
      dept: (centerEn) => `Clinical & Outpatient Departments of ${centerEn}`,
      body: (title, nameHtml, dept, start, end) =>
        `This is to certify that <strong>${title}</strong>, ${nameHtml}, worked in the <span>${dept}</span> from <strong class="date-highlight">${start}</strong> to <strong class="date-highlight">${end}</strong>, providing patient diagnosis, clinical management, and medical care in accordance with Ministry of Health standards.`,
    },
    nurse: {
      title: "Registered Nurse",
      dept: (centerEn) => `Nursing & Patient Care Department of ${centerEn}`,
      body: (title, nameHtml, dept, start, end) =>
        `This is to certify that <strong>${title}</strong>, ${nameHtml}, worked in the <span>${dept}</span> from <strong class="date-highlight">${start}</strong> to <strong class="date-highlight">${end}</strong>, delivering dedicated nursing care, patient monitoring, and clinical support with exemplary commitment.`,
    },
  };

  // ==================== SVG ASSETS (MUSTABSHEROON) ====================
  function createSealSVG(color, uid) {
    const topArcId = `top-arc-${uid}`;
    const botArcId = `bot-arc-${uid}`;
    return `
      <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <path id="${topArcId}" d="M 32,100 A 68,68 0 1,1 168,100" />
          <path id="${botArcId}" d="M 28,105 A 74,74 0 0,0 172,105" />
        </defs>
        <circle cx="100" cy="100" r="92" fill="none" stroke="${color}" stroke-width="3.5" />
        <circle cx="100" cy="100" r="85" fill="none" stroke="${color}" stroke-width="1.5" />
        <circle cx="100" cy="100" r="56" fill="none" stroke="${color}" stroke-width="1.5" />

        <text fill="${color}" font-family="Cairo, sans-serif" font-size="14" font-weight="700">
          <textPath href="#${topArcId}" startOffset="50%" text-anchor="middle">مركز مستبشرون الطبي</textPath>
        </text>
        <text fill="${color}" font-family="Inter, sans-serif" font-size="10.2" font-weight="700" letter-spacing="0.4">
          <textPath href="#${botArcId}" startOffset="50%" text-anchor="middle">Mustabsheroon Medical Center</textPath>
        </text>

        <path d="M 50,98 L 66,98 L 72,78 L 80,115 L 87,90 L 92,98 L 100,98"
              fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M 103,88 C 103,76 119,74 122,86 C 125,74 141,76 141,88 C 141,103 122,115 122,115 C 122,115 103,103 103,88 Z"
              fill="none" stroke="${color}" stroke-width="3.2" />
        <circle cx="114" cy="73" r="4" fill="${color}" />
        <circle cx="130" cy="73" r="4" fill="${color}" />
        <circle cx="122" cy="92" r="3.2" fill="${color}" />
        <path d="M 116,105 C 116,99 128,99 128,105" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" />

        <text x="100" y="138" text-anchor="middle" fill="${color}" font-family="Inter, sans-serif" font-size="19" font-weight="800" letter-spacing="1">MMC</text>
      </svg>
    `;
  }

  // ==================== DOM REFERENCES ====================
  const el = {
    tabIssue: document.getElementById("tab-issue"),
    tabVerify: document.getElementById("tab-verify"),
    viewIssue: document.getElementById("view-issue"),
    viewVerify: document.getElementById("view-verify"),

    centerRadios: document.querySelectorAll('input[name="center-id"]'),
    certRole: document.getElementById("cert-role"),
    empName: document.getElementById("emp-name"),
    startDate: document.getElementById("start-date"),
    endDate: document.getElementById("end-date"),
    issueDate: document.getElementById("issue-date"),
    issueModeRadios: document.querySelectorAll('input[name="issue-date-mode"]'),
    certNo: document.getElementById("cert-no"),
    jobTitle: document.getElementById("job-title"),
    department: document.getElementById("department"),
    formError: document.getElementById("form-error"),

    certPaper: document.getElementById("certificate-paper"),
    logoLeft: document.getElementById("cert-logo-left"),
    logoRight: document.getElementById("cert-logo-right"),
    watermarkSlot: document.getElementById("cert-watermark-slot"),
    stampSlot: document.getElementById("cert-stamp-slot"),
    sigSlot: document.getElementById("cert-sig-slot"),

    outCenterAr: document.getElementById("out-center-ar"),
    outCenterEn: document.getElementById("out-center-en"),
    outAuthRole: document.getElementById("out-auth-role"),
    outCertNo: document.getElementById("out-cert-no"),
    outIssueDate: document.getElementById("out-issue-date"),
    outParagraph: document.getElementById("out-cert-paragraph"),
    outVerifyId: document.getElementById("out-verify-id"),
    previewVerifyId: document.getElementById("preview-verify-id"),
    qrContainer: document.getElementById("cert-qrcode"),

    btnDownloadPdf: document.getElementById("btn-download-pdf"),
    btnPrint: document.getElementById("btn-print"),
    btnTestVerify: document.getElementById("btn-test-verify"),

    verifyInput: document.getElementById("verify-input"),
    btnVerifyNow: document.getElementById("btn-verify-now"),
    verifyResult: document.getElementById("verify-result"),
  };

  let currentVerifyUrl = "";
  let qrDebounce = null;

  // ==================== HELPERS ====================
  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function formatDisplayDate(isoStr) {
    if (!isoStr) return "....................";
    const parts = isoStr.split("-");
    if (parts.length !== 3) return isoStr;
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (Number.isNaN(date.getTime())) return isoStr;
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64Url(b64) {
    const norm = b64.replace(/-/g, "+").replace(/_/g, "/");
    const pad = norm.length % 4 === 0 ? "" : "=".repeat(4 - (norm.length % 4));
    const bin = atob(norm + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  async function computeSignature(payload) {
    const canonical = [
      payload.center || "mustabsheroon",
      payload.c,
      payload.n,
      payload.t,
      payload.d,
      payload.s,
      payload.e,
      payload.i,
      VERIFY_SALT,
    ].join("|");
    const data = new TextEncoder().encode(canonical);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashHex = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    return hashHex.slice(0, 12).toUpperCase();
  }

  // Backward compatibility for tokens generated before multi-center support
  async function computeLegacySignature(payload) {
    const canonical = [
      payload.c,
      payload.n,
      payload.t,
      payload.d,
      payload.s,
      payload.e,
      payload.i,
      VERIFY_SALT,
    ].join("|");
    const data = new TextEncoder().encode(canonical);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashHex = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    return hashHex.slice(0, 12).toUpperCase();
  }

  function getBasePageUrl() {
    return `${window.location.origin}${window.location.pathname}`;
  }

  function getSelectedCenterId() {
    const checked = document.querySelector('input[name="center-id"]:checked');
    return checked ? checked.value : "mustabsheroon";
  }

  function applyCenterAndRoleDefaults(resetCertNo = true) {
    const centerId = getSelectedCenterId();
    const center = CENTERS[centerId];
    const roleKey = el.certRole.value || "lab_specialist";
    const role = ROLES[roleKey];

    if (resetCertNo) {
      el.certNo.value = center.defaultCertNo;
    }
    el.jobTitle.value = role.title;
    el.department.value = role.dept(center.en);

    // Update certificate visual theme & official assets
    el.certPaper.classList.toggle("center-hoor", centerId === "hoor");
    el.outCenterAr.textContent = center.ar;
    el.outCenterEn.textContent = center.bannerEn;
    el.outAuthRole.textContent = center.authRole;

    if (centerId === "hoor") {
      el.logoLeft.innerHTML = `<img src="hoor-logo.jpg" alt="Hoor Specialized Medical Center Logo" />`;
      el.logoRight.innerHTML = `<img src="hoor-logo.jpg" alt="Hoor Specialized Medical Center Logo" />`;
      el.watermarkSlot.innerHTML = `<img src="hoor-logo.jpg" alt="" />`;
      el.stampSlot.innerHTML = `<img src="hoor-stamp.png" alt="Hoor Official Stamp" />`;
      el.sigSlot.innerHTML = `<img src="hoor-signature.png" alt="Hoor Signature" />`;
    } else {
      el.logoLeft.innerHTML = createSealSVG("#9e1c78", "left");
      el.logoRight.innerHTML = createSealSVG("#9e1c78", "right");
      el.watermarkSlot.innerHTML = createSealSVG("#9e1c78", "wm");
      el.stampSlot.innerHTML = createSealSVG("#1d4ed8", "stamp");
      el.sigSlot.innerHTML = `<img src="signature.png" alt="Signature of Dr. Mohamed Babakir Mohamed Abdalra" />`;
    }
  }

  // ==================== TABS ====================
  function switchTab(tabName) {
    const isIssue = tabName === "issue";
    el.tabIssue.classList.toggle("active", isIssue);
    el.tabVerify.classList.toggle("active", !isIssue);
    el.tabIssue.setAttribute("aria-selected", String(isIssue));
    el.tabVerify.setAttribute("aria-selected", String(!isIssue));
    el.viewIssue.classList.toggle("active", isIssue);
    el.viewVerify.classList.toggle("active", !isIssue);
  }

  // ==================== LIVE CERTIFICATE UPDATE ====================
  function getFormData() {
    const centerId = getSelectedCenterId();
    const center = CENTERS[centerId];
    const roleKey = el.certRole.value || "lab_specialist";
    const role = ROLES[roleKey];
    return {
      center: centerId,
      role: roleKey,
      c: el.certNo.value.trim() || center.defaultCertNo,
      n: el.empName.value.trim(),
      t: el.jobTitle.value.trim() || role.title,
      d: el.department.value.trim() || role.dept(center.en),
      s: el.startDate.value,
      e: el.endDate.value,
      i: el.issueDate.value || getTodayISO(),
    };
  }

  async function updateQRCode(data) {
    const sig = await computeSignature(data);
    const center = CENTERS[data.center];
    const role = ROLES[data.role];
    const isDefaultMeta =
      data.c === center.defaultCertNo &&
      data.t === role.title &&
      data.d === role.dept(center.en);

    // Compact format: [centerCode, roleKey, n, s, e, i, sig, ...optional]
    const compactArr = isDefaultMeta
      ? [center.code, data.role, data.n, data.s, data.e, data.i, sig]
      : [center.code, data.role, data.n, data.s, data.e, data.i, sig, data.c, data.t, data.d];

    const encoded = toBase64Url(JSON.stringify(compactArr));
    currentVerifyUrl = `${getBasePageUrl()}?v=${encoded}`;

    const prefix = center.code === "h" ? "HOOR" : "MMC";
    const shortCode = `${prefix}-${sig.slice(0, 8)}`;
    el.outVerifyId.textContent = shortCode;
    el.previewVerifyId.textContent = `رمز التحقق: ${shortCode}`;

    el.qrContainer.innerHTML = "";
    if (typeof QRCode !== "undefined") {
      new QRCode(el.qrContainer, {
        text: currentVerifyUrl,
        width: 256,
        height: 256,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.L,
      });
    }
  }

  function updatePreview() {
    const data = getFormData();
    const role = ROLES[data.role] || ROLES.lab_specialist;

    el.outCertNo.textContent = data.c;
    el.outIssueDate.textContent = formatDisplayDate(data.i);

    const safeName = escapeHtml(data.n || "................................................");
    const nameHtml = `<span class="emp-highlight">${safeName}</span>`;
    el.outParagraph.innerHTML = role.body(
      escapeHtml(data.t),
      nameHtml,
      escapeHtml(data.d),
      escapeHtml(formatDisplayDate(data.s)),
      escapeHtml(formatDisplayDate(data.e))
    );

    clearTimeout(qrDebounce);
    qrDebounce = setTimeout(() => {
      updateQRCode(data);
    }, 180);
  }

  function validateForm() {
    const data = getFormData();
    if (!data.n) {
      return "يرجى كتابة الاسم الكامل للموظف.";
    }
    if (!data.s || !data.e) {
      return "يرجى تحديد تاريخ البداية وتاريخ النهاية.";
    }
    if (data.e < data.s) {
      return "تاريخ النهاية يجب أن يكون بعد تاريخ البداية.";
    }
    if (!data.i) {
      return "يرجى تحديد تاريخ استخراج الشهادة.";
    }
    return "";
  }

  function showFormError(msg) {
    if (!msg) {
      el.formError.hidden = true;
      el.formError.textContent = "";
      return;
    }
    el.formError.textContent = msg;
    el.formError.hidden = false;
  }

  // ==================== PDF EXPORT ====================
  async function downloadPDF() {
    const err = validateForm();
    if (err) {
      showFormError(err);
      return;
    }
    showFormError("");

    if (typeof html2canvas === "undefined" || typeof window.jspdf === "undefined") {
      showFormError("جاري تحميل مكتبات تصدير PDF، يرجى المحاولة بعد لحظات.");
      return;
    }

    const originalText = el.btnDownloadPdf.innerHTML;
    el.btnDownloadPdf.disabled = true;
    el.btnDownloadPdf.innerHTML = "<span>⏳</span> جاري تجهيز ملف PDF...";

    try {
      await updateQRCode(getFormData());
      const paper = document.getElementById("certificate-paper");
      const canvas = await html2canvas(paper, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

      const safeName = el.empName.value
        .trim()
        .replace(/[^a-zA-Z0-9\u0600-\u06FF_-]+/g, "_")
        .replace(/^_+|_+$/g, "");
      const prefix = getSelectedCenterId() === "hoor" ? "Hoor" : "MMC";
      pdf.save(`Certificate_${prefix}_${safeName || "Experience"}.pdf`);
    } catch (e) {
      showFormError("حدث خطأ أثناء إنشاء ملف PDF. يمكنك استخدام الطباعة المباشرة كبديل.");
    } finally {
      el.btnDownloadPdf.disabled = false;
      el.btnDownloadPdf.innerHTML = originalText;
    }
  }

  // ==================== VERIFICATION ====================
  function extractTokenFromInput(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return "";
    if (trimmed.includes("v=") || trimmed.includes("verify=")) {
      try {
        const url = new URL(trimmed);
        return url.searchParams.get("v") || url.searchParams.get("verify") || "";
      } catch {
        const match = trimmed.match(/[?&](?:v|verify)=([^&]+)/);
        return match ? match[1] : "";
      }
    }
    return trimmed;
  }

  async function verifyToken(rawInput) {
    const token = extractTokenFromInput(rawInput);
    el.verifyResult.hidden = false;

    if (!token) {
      el.verifyResult.className = "verify-result invalid";
      el.verifyResult.innerHTML = `
        <div class="verify-status-banner">✖ يرجى إدخال رابط أو رمز تحقق صالح</div>
      `;
      return;
    }

    try {
      const jsonStr = fromBase64Url(token);
      const rawParsed = JSON.parse(jsonStr);
      let parsed;
      let isLegacy = false;

      if (Array.isArray(rawParsed)) {
        if (rawParsed[0] === "m" || rawParsed[0] === "h") {
          const centerId = rawParsed[0] === "h" ? "hoor" : "mustabsheroon";
          const center = CENTERS[centerId];
          const roleKey = rawParsed[1] || "lab_specialist";
          const role = ROLES[roleKey] || ROLES.lab_specialist;
          parsed = {
            center: centerId,
            n: rawParsed[2] || "",
            s: rawParsed[3] || "",
            e: rawParsed[4] || "",
            i: rawParsed[5] || "",
            sig: rawParsed[6] || "",
            c: rawParsed[7] || center.defaultCertNo,
            t: rawParsed[8] || role.title,
            d: rawParsed[9] || role.dept(center.en),
          };
        } else {
          // Legacy 5- or 8-element array
          isLegacy = true;
          const center = CENTERS.mustabsheroon;
          const role = ROLES.lab_specialist;
          parsed = {
            center: "mustabsheroon",
            n: rawParsed[0] || "",
            s: rawParsed[1] || "",
            e: rawParsed[2] || "",
            i: rawParsed[3] || "",
            sig: rawParsed[4] || "",
            c: rawParsed[5] || center.defaultCertNo,
            t: rawParsed[6] || role.title,
            d: rawParsed[7] || "laboratory of Mustabsheroon Medical Center",
          };
        }
      } else {
        isLegacy = true;
        parsed = { center: "mustabsheroon", ...rawParsed };
      }

      const expectedSig = isLegacy
        ? await computeLegacySignature(parsed)
        : await computeSignature(parsed);

      if (!parsed.sig || parsed.sig !== expectedSig) {
        throw new Error("Signature mismatch");
      }

      const center = CENTERS[parsed.center] || CENTERS.mustabsheroon;
      const prefix = center.code === "h" ? "HOOR" : "MMC";

      el.verifyResult.className = "verify-result valid";
      el.verifyResult.innerHTML = `
        <div class="verify-status-banner">✔ شهادة خبرة موثقة وصحيحة (Authentic Certificate)</div>
        <div class="verify-details-grid" dir="ltr">
          <div class="detail-box">
            <span class="detail-label">Employee Name</span>
            <span class="detail-val">${escapeHtml(parsed.n || "N/A")}</span>
          </div>
          <div class="detail-box">
            <span class="detail-label">Certificate No.</span>
            <span class="detail-val" dir="auto">${escapeHtml(parsed.c)}</span>
          </div>
          <div class="detail-box">
            <span class="detail-label">Job Title</span>
            <span class="detail-val">${escapeHtml(parsed.t)}</span>
          </div>
          <div class="detail-box">
            <span class="detail-label">Workplace / Department</span>
            <span class="detail-val">${escapeHtml(parsed.d)}</span>
          </div>
          <div class="detail-box">
            <span class="detail-label">Experience Period</span>
            <span class="detail-val">${escapeHtml(formatDisplayDate(parsed.s))} &rarr; ${escapeHtml(formatDisplayDate(parsed.e))}</span>
          </div>
          <div class="detail-box">
            <span class="detail-label">Issue Date</span>
            <span class="detail-val">${escapeHtml(formatDisplayDate(parsed.i))}</span>
          </div>
          <div class="detail-box">
            <span class="detail-label">Issuing Authority</span>
            <span class="detail-val">${escapeHtml(center.en)} (Qadarif State - MOH)</span>
          </div>
          <div class="detail-box">
            <span class="detail-label">Verification ID</span>
            <span class="detail-val">${prefix}-${escapeHtml(parsed.sig.slice(0, 8))}</span>
          </div>
        </div>
      `;
    } catch {
      el.verifyResult.className = "verify-result invalid";
      el.verifyResult.innerHTML = `
        <div class="verify-status-banner">✖ فشل التحقق: رمز الشهادة غير صالح أو تم التلاعب بالبيانات</div>
        <p style="font-size:0.9rem;color:#7f1d1d;">تأكد من مسح الباركود الأصلي الموجود على الشهادة.</p>
      `;
    }
  }

  // ==================== INIT ====================
  function init() {
    document.getElementById("nav-logo-slot").innerHTML = createSealSVG("#9e1c78", "nav");
    document.getElementById("verify-logo-slot").innerHTML = createSealSVG("#9e1c78", "ver");

    el.issueDate.value = getTodayISO();

    el.tabIssue.addEventListener("click", () => switchTab("issue"));
    el.tabVerify.addEventListener("click", () => switchTab("verify"));

    el.centerRadios.forEach((radio) => {
      radio.addEventListener("change", () => {
        applyCenterAndRoleDefaults(true);
        updatePreview();
      });
    });

    el.certRole.addEventListener("change", () => {
      applyCenterAndRoleDefaults(false);
      updatePreview();
    });

    el.issueModeRadios.forEach((radio) => {
      radio.addEventListener("change", () => {
        if (radio.checked && radio.value === "today") {
          el.issueDate.value = getTodayISO();
          el.issueDate.disabled = true;
        } else if (radio.checked && radio.value === "custom") {
          el.issueDate.disabled = false;
          el.issueDate.focus();
        }
        updatePreview();
      });
    });

    [el.empName, el.startDate, el.endDate, el.issueDate, el.certNo, el.jobTitle, el.department].forEach((input) => {
      input.addEventListener("input", () => {
        showFormError("");
        updatePreview();
      });
    });

    el.btnDownloadPdf.addEventListener("click", downloadPDF);

    el.btnPrint.addEventListener("click", () => {
      const err = validateForm();
      if (err) {
        showFormError(err);
        return;
      }
      showFormError("");
      window.print();
    });

    el.btnTestVerify.addEventListener("click", async () => {
      const err = validateForm();
      if (err) {
        showFormError(err);
        return;
      }
      showFormError("");
      await updateQRCode(getFormData());
      el.verifyInput.value = currentVerifyUrl;
      switchTab("verify");
      verifyToken(currentVerifyUrl);
    });

    el.btnVerifyNow.addEventListener("click", () => {
      verifyToken(el.verifyInput.value);
    });

    applyCenterAndRoleDefaults(true);

    const params = new URLSearchParams(window.location.search);
    const verifyParam = params.get("v") || params.get("verify");
    if (verifyParam) {
      switchTab("verify");
      el.verifyInput.value = window.location.href;
      verifyToken(verifyParam);
    }

    updatePreview();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
