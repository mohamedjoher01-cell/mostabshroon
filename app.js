(() => {
  const VERIFY_SALT = "MMC-QADARIF-2026-OFFICIAL-CERT";
  const DEFAULT_CERT_NO = "31/12 وق/وص/م م ا/ت";
  const DEFAULT_TITLE = "Second Specialist in Medical Laboratories";
  const DEFAULT_DEPT = "laboratory of Mustabsheroon Medical Center";

  // ==================== SVG ASSETS ====================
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

        <!-- Center Heartbeat + Care Emblem -->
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

  function createSignatureHTML() {
    return `<img src="signature.png" alt="Signature of Dr. Mohamed Babakir Mohamed Abdalra" />`;
  }

  // ==================== DOM REFERENCES ====================
  const el = {
    tabIssue: document.getElementById("tab-issue"),
    tabVerify: document.getElementById("tab-verify"),
    viewIssue: document.getElementById("view-issue"),
    viewVerify: document.getElementById("view-verify"),

    empName: document.getElementById("emp-name"),
    startDate: document.getElementById("start-date"),
    endDate: document.getElementById("end-date"),
    issueDate: document.getElementById("issue-date"),
    issueModeRadios: document.querySelectorAll('input[name="issue-date-mode"]'),
    certNo: document.getElementById("cert-no"),
    jobTitle: document.getElementById("job-title"),
    department: document.getElementById("department"),
    formError: document.getElementById("form-error"),

    outCertNo: document.getElementById("out-cert-no"),
    outIssueDate: document.getElementById("out-issue-date"),
    outJobTitle: document.getElementById("out-job-title"),
    outEmpName: document.getElementById("out-emp-name"),
    outDepartment: document.getElementById("out-department"),
    outStartDate: document.getElementById("out-start-date"),
    outEndDate: document.getElementById("out-end-date"),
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
    return {
      c: el.certNo.value.trim() || "31/12 وق/وص/م م ا/ت",
      n: el.empName.value.trim(),
      t: el.jobTitle.value.trim() || "Second Specialist in Medical Laboratories",
      d: el.department.value.trim() || "laboratory of Mustabsheroon Medical Center",
      s: el.startDate.value,
      e: el.endDate.value,
      i: el.issueDate.value || getTodayISO(),
    };
  }

  async function updateQRCode(data) {
    const sig = await computeSignature(data);
    const isDefaultMeta =
      data.c === DEFAULT_CERT_NO &&
      data.t === DEFAULT_TITLE &&
      data.d === DEFAULT_DEPT;

    const compactArr = isDefaultMeta
      ? [data.n, data.s, data.e, data.i, sig]
      : [data.n, data.s, data.e, data.i, sig, data.c, data.t, data.d];

    const encoded = toBase64Url(JSON.stringify(compactArr));
    currentVerifyUrl = `${getBasePageUrl()}?v=${encoded}`;

    const shortCode = `MMC-${sig.slice(0, 8)}`;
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
    el.outCertNo.textContent = data.c;
    el.outIssueDate.textContent = formatDisplayDate(data.i);
    el.outJobTitle.textContent = data.t;
    el.outEmpName.textContent = data.n || "................................................";
    el.outDepartment.textContent = data.d;
    el.outStartDate.textContent = formatDisplayDate(data.s);
    el.outEndDate.textContent = formatDisplayDate(data.e);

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
      pdf.save(`Certificate_of_Experience_${safeName || "MMC"}.pdf`);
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

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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
      const parsed = Array.isArray(rawParsed)
        ? {
            n: rawParsed[0] || "",
            s: rawParsed[1] || "",
            e: rawParsed[2] || "",
            i: rawParsed[3] || "",
            sig: rawParsed[4] || "",
            c: rawParsed[5] || DEFAULT_CERT_NO,
            t: rawParsed[6] || DEFAULT_TITLE,
            d: rawParsed[7] || DEFAULT_DEPT,
          }
        : rawParsed;
      const expectedSig = await computeSignature(parsed);

      if (!parsed.sig || parsed.sig !== expectedSig) {
        throw new Error("Signature mismatch");
      }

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
            <span class="detail-val">Mustabsheroon Medical Center (Qadarif State - MOH)</span>
          </div>
          <div class="detail-box">
            <span class="detail-label">Verification ID</span>
            <span class="detail-val">MMC-${escapeHtml(parsed.sig.slice(0, 8))}</span>
          </div>
        </div>
      `;
    } catch {
      el.verifyResult.className = "verify-result invalid";
      el.verifyResult.innerHTML = `
        <div class="verify-status-banner">✖ فشل التحقق: رمز الشهادة غير صالح أو تم التلاعب بالبيانات</div>
        <p style="font-size:0.9rem;color:#7f1d1d;">تأكد من مسح الباركود الأصلي الموجود على الشهادة الصادرة من مركز مستبشرون الطبي.</p>
      `;
    }
  }

  // ==================== INIT ====================
  function init() {
    // Inject vector logos, watermark, stamp, signature
    document.getElementById("nav-logo-slot").innerHTML = createSealSVG("#9e1c78", "nav");
    document.getElementById("cert-logo-left").innerHTML = createSealSVG("#9e1c78", "left");
    document.getElementById("cert-logo-right").innerHTML = createSealSVG("#9e1c78", "right");
    document.getElementById("cert-watermark-slot").innerHTML = createSealSVG("#9e1c78", "wm");
    document.getElementById("cert-stamp-slot").innerHTML = createSealSVG("#1d4ed8", "stamp");
    document.getElementById("cert-sig-slot").innerHTML = createSignatureHTML();
    document.getElementById("verify-logo-slot").innerHTML = createSealSVG("#9e1c78", "ver");

    // Default Issue Date = Today
    el.issueDate.value = getTodayISO();

    // Listeners
    el.tabIssue.addEventListener("click", () => switchTab("issue"));
    el.tabVerify.addEventListener("click", () => switchTab("verify"));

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

    // Check URL for ?v= or ?verify=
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
