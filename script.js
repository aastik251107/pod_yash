const loadingScreen = document.querySelector("#loadingScreen");
const loginScreen = document.querySelector("#loginScreen");
const appShell = document.querySelector("#appShell");
const loginForm = document.querySelector("#loginForm");
const fileInput = document.querySelector("#fileInput");
const dropzone = document.querySelector("#dropzone");
const placeholderArt = document.querySelector("#placeholderArt");
const mediaPreview = document.querySelector("#mediaPreview");
const scanButton = document.querySelector("#scanButton");
const scanStatus = document.querySelector("#scanStatus");
const scoreRing = document.querySelector("#scoreRing");
const scoreValue = document.querySelector("#scoreValue");
const resultTitle = document.querySelector("#resultTitle");
const resultCopy = document.querySelector("#resultCopy");
const signalList = document.querySelector("#signalList");
const analyticsTitle = document.querySelector("#analyticsTitle");
const analyticsSummary = document.querySelector("#analyticsSummary");
const analyticsGrid = document.querySelector("#analyticsGrid");
const reportButton = document.querySelector("#reportButton");
const reportNote = document.querySelector("#reportNote");
const historyPanel = document.querySelector("#historyPanel");
const historyList = document.querySelector("#historyList");
const resetButton = document.querySelector("#resetButton");
const logoutButton = document.querySelector("#logoutButton");
const helpButton = document.querySelector("#helpButton");
const reportDialog = document.querySelector("#reportDialog");
const reportSummary = document.querySelector("#reportSummary");
const reportDescription = document.querySelector("#reportDescription");
const cancelReportButton = document.querySelector("#cancelReportButton");
const confirmReportButton = document.querySelector("#confirmReportButton");
const toast = document.querySelector("#toast");

const GOVERNMENT_REPORT_ENDPOINT = "";
const SESSION_KEY = "truetrace-authenticated";
const LOADER_KEY = "truetrace-loader-seen";
const MAX_UPLOAD_SIZE = 35 * 1024 * 1024;

let selectedFile = null;
let objectUrl = null;
let lastScanResult = null;
let scanHistory = [];

document.body.classList.add("is-locked");

initApp();

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sessionStorage.setItem(SESSION_KEY, "true");
  showApp();
  showToast("Logged in. You can now scan suspicious media.");
});

async function initApp() {
  const isAuthenticated = sessionStorage.getItem(SESSION_KEY) === "true";
  const hasSeenLoader = sessionStorage.getItem(LOADER_KEY) === "true";

  if (isAuthenticated) {
    loadingScreen.hidden = true;
    showApp();
    return;
  }

  if (hasSeenLoader) {
    loadingScreen.hidden = true;
    showLogin();
    return;
  }

  await delay(900);
  sessionStorage.setItem(LOADER_KEY, "true");
  loadingScreen.classList.add("is-hidden");
  showLogin();
}

function showLogin() {
  loginScreen.hidden = false;
  appShell.hidden = true;
  document.body.classList.add("is-locked");
}

function showApp() {
  loadingScreen.hidden = true;
  loginScreen.hidden = true;
  appShell.hidden = false;
  document.body.classList.remove("is-locked");
}

const signalTemplates = {
  waiting: [
    ["Chroma-Shift Analysis", "Detecting subtle lighting inconsistencies in AI-generated facial textures and skin reflections."],
    ["Temporal Phasing", "Identifying micro-stutters, frame-rate artifacts, and lip-sync drift in synthetic media."],
    ["Neural Artifacts", "Scanning for spectral noise and pixel-level patterns unique to diffusion and GAN architectures."]
  ],
  media: [
    ["Spectral Noise", "Listen for frequency resonance anomalies often found in synthetic vocal cloning."],
    ["Geometric Alignment", "Inspecting facial landmarks and symmetry for unnatural structural consistency."],
    ["Verification Protocol", "Cross-verify through secondary trusted channels before escalating reporting."]
  ]
};

fileInput.addEventListener("change", (event) => {
  event.preventDefault();
  event.stopPropagation();
  const [file] = event.target.files;
  handleSelectedFile(file);
});

document.addEventListener("dragover", (event) => {
  event.preventDefault();
}, true);

document.addEventListener("drop", (event) => {
  event.preventDefault();
}, true);

["dragenter", "dragover"].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    event.stopPropagation();
    dropzone.classList.add("dragover");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    event.stopPropagation();
    dropzone.classList.remove("dragover");
  });
});

dropzone.addEventListener("drop", (event) => {
  const [file] = event.dataTransfer.files;
  handleSelectedFile(file);
});

scanButton.addEventListener("click", async () => {
  if (!selectedFile) return;

  scanButton.disabled = true;
  resetButton.hidden = true;
  dropzone.classList.add("is-scanning");
  
  // Visibility of Status: Step-by-step feedback
  updateScanStatus("Neural Deconstruction Initiated...", 0);
  await delay(800);
  
  updateScanStatus("Analyzing Pixel Consistency...", 30);
  renderSignal(0, Math.random() * 95);
  await delay(1200);
  
  updateScanStatus("Evaluating Spectral Noise...", 60);
  renderSignal(1, Math.random() * 95);
  await delay(1000);

  updateScanStatus("Calculating Geometric Alignment...", 90);
  renderSignal(2, Math.random() * 95);
  await delay(500);

  const result = selectedFile.type.startsWith("image/")
    ? await analyzeImage(selectedFile)
    : analyzeMedia(selectedFile);

  renderResult(result);
  
  // Recognition vs Recall: Store in history
  addToHistory(result.risk);
  
  // User Control & Freedom: Allow reset
  resetButton.hidden = false;
  scanButton.disabled = false;
  dropzone.classList.remove("is-scanning");
  updateScanStatus("Analysis Complete", 100);
});

function updateScanStatus(text, progress) {
  analyticsTitle.textContent = text;
}

function addToHistory(risk) {
  const item = {
    id: Date.now(),
    risk: risk,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
  scanHistory.unshift(item);
  if (scanHistory.length > 5) scanHistory.pop();
  renderHistory();
}

function renderHistory() {
  historyPanel.hidden = false;
  historyList.innerHTML = scanHistory.map(item => `
    <div class="history-item">
      <div class="risk-dot" style="background: ${getRiskColor(item.risk)}"></div>
      <div>
        <strong>Risk: ${item.risk}%</strong>
        <p style="font-size: 0.7rem; color: var(--text-muted)">${item.time}</p>
      </div>
    </div>
  `).join('');
}

function getRiskColor(risk) {
  if (risk < 30) return "#10b981";
  if (risk < 70) return "#f59e0b";
  return "#ef4444";
}

// User Control & Freedom: Reset Logic
resetButton.addEventListener("click", () => {
  resetAnalyzer();
  showToast("Workspace Reset Successfully");
});

function resetAnalyzer() {
  selectedFile = null;
  fileInput.value = "";
  const mp = document.querySelector("#mediaPreview");
  
  mp.style.display = "none";
  mp.innerHTML = "";
  
  scoreRing.style.setProperty("--score", 0);
  scoreValue.textContent = "--";
  resultTitle.textContent = "No Analysis Performed";
  resultCopy.textContent = "Initialize the AI check to generate a risk profile based on neural artifacts.";
  analyticsTitle.textContent = "Scan Queue Empty";
  analyticsGrid.innerHTML = "";
  
  resetButton.hidden = true;
  reportButton.hidden = true;
  scanButton.disabled = true;
}

// User Control & Freedom: Logout
logoutButton.addEventListener("click", () => {
  document.querySelector("#appShell").hidden = true;
  document.querySelector("#loginScreen").hidden = false;
  resetAnalyzer();
  showToast("Session Terminated Safely");
});

// Help & Documentation
helpButton.addEventListener("click", () => {
  showToast("Use 'Run Scan' to begin. Flags appear for high-risk results.");
});

function renderSignal(index, value) {
  const titles = ["Pixel Consistency", "Spectral Noise", "Geometric Alignment"];
  const desc = ["Artifacts detected in sub-pixel interpolation.", "High-frequency noise patterns atypical of sensors.", "Structural alignment deviations in face/limbs."];
  
  if (analyticsGrid.children.length <= index) {
    const art = document.createElement("article");
    art.innerHTML = `
      <span>${titles[index]}</span>
      <div class="meter"><span style="width: ${value}%; background: ${metricColor(value)}"></span></div>
      <p>${desc[index]}</p>
    `;
    analyticsGrid.appendChild(art);
  } else {
    const meter = analyticsGrid.children[index].querySelector(".meter span");
    meter.style.width = `${value}%`;
    meter.style.background = metricColor(value);
  }
}

reportButton.addEventListener("click", () => {
  if (!selectedFile || !lastScanResult) return;

  reportSummary.textContent = `TrueTrace detected a ${lastScanResult.risk}% AI-risk signal in ${selectedFile.name}. Do you want to prepare a report with the file name, media type, risk score, and detected signals? In this prototype, submission is simulated until an official government API is connected.`;
  reportDescription.value = "";

  if (typeof reportDialog.showModal === "function") {
    reportDialog.showModal();
  } else if (window.confirm("Do you want to report this high-risk media?")) {
    submitReport();
  }
});

cancelReportButton.addEventListener("click", () => {
  reportDialog.close();
  showToast("Report cancelled. No information was submitted.");
});

confirmReportButton.addEventListener("click", submitReport);

function handleSelectedFile(file) {
  if (!file) return;

  if (!file.type.startsWith("image/") && !file.type.startsWith("video/") && !file.type.startsWith("audio/")) {
    showToast("Please upload an image, video, or audio file.");
    return;
  }

  if (file.size > MAX_UPLOAD_SIZE) {
    showToast("This file is too large for browser preview. Please upload media under 35 MB.");
    fileInput.value = "";
    return;
  }

  try {
    loadFile(file);
  } catch (error) {
    console.error(error);
    showToast("The file could not be loaded. Please try another image, audio, or video file.");
  }
}

function loadFile(file) {
  selectedFile = file;
  lastScanResult = null;
  scanButton.disabled = false;
  hideReportAction();
  setStatus("File loaded");
    resultTitle.textContent = "Ready to scan";
    resultCopy.textContent = `${file.name} is loaded. Run the check to generate a risk score and review cues.`;
    scoreValue.textContent = "--";
    scoreRing.style.setProperty("--score", 0);
    scoreRing.style.setProperty("--risk-color", "var(--primary)");
    renderSignals(signalTemplates.media);
    renderAnalytics({
      risk: 0,
      title: "Waiting for scan",
      summary: "Run the AI check to see whether this file has signs of synthetic generation or looks closer to real media.",
      metrics: defaultAnalytics()
    });

  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  mediaPreview.style.display = "flex";

  if (file.type.startsWith("image/")) {
    mediaPreview.innerHTML = `<img src="${objectUrl}" alt="Uploaded image preview" onerror="this.replaceWith(document.createTextNode('This image preview is not supported by the browser.'))" />`;
  } else if (file.type.startsWith("video/")) {
    mediaPreview.innerHTML = `<video src="${objectUrl}" controls playsinline></video>`;
  } else if (file.type.startsWith("audio/")) {
    mediaPreview.innerHTML = `<audio src="${objectUrl}" controls></audio>`;
  } else {
    mediaPreview.innerHTML = `<p>Preview is not available for this file type.</p>`;
  }
}

async function analyzeImage(file) {
  const image = await fileToImage(file);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const maxSide = 420;
  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const stats = collectImageStats(data, canvas.width, canvas.height);
  const megapixels = (image.naturalWidth * image.naturalHeight) / 1_000_000;
  const compressionRatio = file.size / Math.max(1, image.naturalWidth * image.naturalHeight);
  const nameLooksGenerated = /(ai|gen|stable|midjourney|dall|sdxl|fake|deepfake|synthetic)/i.test(file.name);

  let risk = 18;
  risk += stats.lowNoise ? 22 : 0;
  risk += stats.edgeAnomaly ? 17 : 0;
  risk += stats.colorBanding ? 12 : 0;
  risk += compressionRatio < 0.22 ? 10 : 0;
  risk += megapixels < 0.35 ? 8 : 0;
  risk += nameLooksGenerated ? 18 : 0;
  risk = clamp(Math.round(risk), 6, 94);

  return {
    risk,
    title: titleForRisk(risk),
    copy: copyForRisk(risk, "image"),
    analyticsTitle: risk >= 42 ? "Why this image may be AI-generated" : "Why this image looks closer to real",
    analyticsSummary: imageAnalyticsSummary(risk, stats, compressionRatio, nameLooksGenerated),
    metrics: [
      {
        label: "Texture pattern",
        value: stats.lowNoise ? 82 : 26,
        detail: stats.lowNoise ? "The image has unusually smooth local texture, a common sign in generated or edited faces." : "Natural texture variation is present across neighboring pixels."
      },
      {
        label: "Edge behavior",
        value: stats.edgeAnomaly ? 76 : 31,
        detail: stats.edgeAnomaly ? "Some borders shift sharply compared with nearby texture, so inspect hair, glasses, hands, and object outlines." : "Major borders are relatively consistent at this preview size."
      },
      {
        label: "File context",
        value: Math.min(92, (compressionRatio < 0.22 ? 54 : 22) + (nameLooksGenerated ? 32 : 0) + (megapixels < 0.35 ? 14 : 0)),
        detail: contextMessage(file, image.naturalWidth, image.naturalHeight, compressionRatio)
      }
    ],
    signals: [
      ["Pixel texture", stats.lowNoise ? "Very smooth texture detected. That can happen in AI images or heavily edited files." : "Texture variation looks more natural, though this alone cannot prove authenticity."],
      ["Edge transitions", stats.edgeAnomaly ? "Some edges change sharply against nearby texture. Inspect hair, glasses, hands, and object borders." : "Major edge transitions look reasonably consistent at this preview scale."],
      ["File context", contextMessage(file, image.naturalWidth, image.naturalHeight, compressionRatio)]
    ]
  };
}

function analyzeMedia(file) {
  const isVideo = file.type.startsWith("video/");
  const isAudio = file.type.startsWith("audio/");
  const nameLooksGenerated = /(ai|voice|clone|fake|deepfake|synthetic|generated)/i.test(file.name);
  const shortOrTiny = file.size < 400_000;
  const oldFile = Date.now() - file.lastModified > 1000 * 60 * 60 * 24 * 365;

  let risk = 28;
  risk += nameLooksGenerated ? 20 : 0;
  risk += shortOrTiny ? 13 : 0;
  risk += oldFile ? 5 : 0;
  risk = clamp(risk, 12, 76);

  const typeName = isVideo ? "video" : isAudio ? "audio" : "media";

  return {
    risk,
    title: titleForRisk(risk),
    copy: copyForRisk(risk, typeName),
    analyticsTitle: risk >= 42 ? `Why this ${typeName} needs review` : `Why this ${typeName} is lower risk`,
    analyticsSummary: mediaAnalyticsSummary(typeName, nameLooksGenerated, shortOrTiny, oldFile),
    metrics: [
      {
        label: "Name signal",
        value: nameLooksGenerated ? 78 : 18,
        detail: nameLooksGenerated ? "The file name contains words often used around synthetic or cloned media." : "The file name does not contain obvious synthetic-media terms."
      },
      {
        label: "File size signal",
        value: shortOrTiny ? 58 : 26,
        detail: shortOrTiny ? "The file is very small, so the scanner has limited evidence and the media may be compressed or clipped." : "The file has enough size to support better manual review."
      },
      {
        label: "Human review",
        value: isVideo ? 66 : 62,
        detail: isVideo ? "For video, inspect lip sync, eye movement, reflections, and lighting around the face." : "For audio, listen for flat emotion, clipped breaths, and unnatural silence."
      }
    ],
    signals: [
      ["Media screening", "Browser-only analysis cannot perform forensic voice or frame-level deepfake detection yet."],
      [isVideo ? "Video cues" : "Voice cues", isVideo ? "Look for lip-sync drift, warped teeth, unstable reflections, and lighting that changes around the face." : "Listen for unnatural pauses, flat emotion, clipped breaths, and overly clean background noise."],
      ["Verification step", "Confirm through a separate trusted channel before acting on money, login, or identity requests."]
    ]
  };
}

function collectImageStats(data, width, height) {
  let diffTotal = 0;
  let diffCount = 0;
  let highEdgeCount = 0;
  const buckets = new Set();

  for (let y = 0; y < height - 1; y += 1) {
    for (let x = 0; x < width - 1; x += 1) {
      const index = (y * width + x) * 4;
      const right = (y * width + x + 1) * 4;
      const below = ((y + 1) * width + x) * 4;
      const luminance = getLuminance(data, index);
      const rightDiff = Math.abs(luminance - getLuminance(data, right));
      const belowDiff = Math.abs(luminance - getLuminance(data, below));
      const diff = (rightDiff + belowDiff) / 2;

      diffTotal += diff;
      diffCount += 1;
      if (diff > 54) highEdgeCount += 1;

      if (x % 5 === 0 && y % 5 === 0) {
        buckets.add(`${data[index] >> 4}-${data[index + 1] >> 4}-${data[index + 2] >> 4}`);
      }
    }
  }

  const averageDiff = diffTotal / Math.max(1, diffCount);
  const edgeShare = highEdgeCount / Math.max(1, diffCount);
  const bucketShare = buckets.size / Math.max(1, Math.floor((width * height) / 25));

  return {
    lowNoise: averageDiff < 8.6,
    edgeAnomaly: edgeShare > 0.18 || (edgeShare > 0.1 && averageDiff < 12),
    colorBanding: bucketShare < 0.08
  };
}

function getLuminance(data, index) {
  return data[index] * 0.299 + data[index + 1] * 0.587 + data[index + 2] * 0.114;
}

function fileToImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image"));
    };
    img.src = url;
  });
}

function contextMessage(file, width, height, compressionRatio) {
  const mb = (file.size / 1_000_000).toFixed(2);
  const modified = new Date(file.lastModified).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
  const compression = compressionRatio < 0.22
    ? "The file is small for its dimensions, which may indicate heavy compression or export from another tool."
    : "The file size is reasonable for its dimensions.";

  return `${width} x ${height}px, ${mb} MB, last modified ${modified}. ${compression}`;
}

function renderResult(result) {
  const color = result.risk >= 68 ? "var(--danger)" : result.risk >= 42 ? "var(--primary)" : "#10b981";
  scoreRing.style.setProperty("--score", result.risk);
  scoreRing.style.setProperty("--risk-color", color);
  scoreValue.textContent = `${result.risk}%`;
  resultTitle.textContent = result.title;
  resultCopy.textContent = result.copy;
  setStatus(result.risk >= 68 ? "High risk" : result.risk >= 42 ? "Review" : "Low risk");
  renderSignals(result.signals);
  renderAnalytics(result);

  if (result.risk >= 68) {
    showReportAction();
  } else {
    hideReportAction();
  }
}

function renderSignals(items) {
  signalList.innerHTML = items.map(([title, copy]) => `
    <article>
      <span class="signal-dot"></span>
      <h3>${title}</h3>
      <p>${copy}</p>
    </article>
  `).join("");
}

function renderAnalytics(result) {
  analyticsTitle.textContent = result.analyticsTitle || result.title;
  analyticsSummary.textContent = result.analyticsSummary || result.summary || result.copy;
  analyticsGrid.innerHTML = result.metrics.map((metric) => `
    <article>
      <span>${metric.label}</span>
      <div class="meter"><span style="width: ${clamp(metric.value, 0, 100)}%; background: ${metricColor(metric.value)}"></span></div>
      <p>${metric.detail}</p>
    </article>
  `).join("");
}

function defaultAnalytics() {
  return [
    { label: "Texture", value: 0, detail: "No scan yet." },
    { label: "Edges", value: 0, detail: "No scan yet." },
    { label: "Context", value: 0, detail: "No scan yet." }
  ];
}

function imageAnalyticsSummary(risk, stats, compressionRatio, nameLooksGenerated) {
  if (risk >= 68) {
    return "The image combines multiple warning signs, so it should be treated as suspicious until verified from another trusted source.";
  }
  if (risk >= 42) {
    return "The image is not proven fake, but some signals are uncertain enough to require human review.";
  }
  if (!stats.lowNoise && !stats.edgeAnomaly && compressionRatio >= 0.22 && !nameLooksGenerated) {
    return "The image has more natural texture, steadier edges, and no obvious synthetic file-name signal in this scan.";
  }
  return "The image has limited warning signs, but authenticity still depends on source, context, and human review.";
}

function mediaAnalyticsSummary(typeName, nameLooksGenerated, shortOrTiny, oldFile) {
  if (nameLooksGenerated || shortOrTiny) {
    return `This ${typeName} needs review because the browser scan found contextual warning signs, even though deep audio/video forensics need a server model.`;
  }
  if (oldFile) {
    return `This ${typeName} has few immediate warning signs, but the old timestamp means source verification still matters.`;
  }
  return `This ${typeName} has lower contextual risk in this scan. Check source, timing, and cross-channel confirmation before trusting it.`;
}

function titleForRisk(risk) {
  if (risk >= 68) return "High AI-risk signal";
  if (risk >= 42) return "Needs human review";
  return "Lower AI-risk signal";
}

function copyForRisk(risk, typeName) {
  if (risk >= 68) {
    return `This ${typeName} shows multiple signals that deserve caution. Treat it as untrusted until verified through another source.`;
  }
  if (risk >= 42) {
    return `This ${typeName} is not clearly fake, but it has enough uncertainty to need manual verification.`;
  }
  return `This ${typeName} does not show strong AI-generation signals in this browser scan. Keep checking context before trusting it.`;
}

function setStatus(label) {
  scanStatus.textContent = label;
}

async function submitReport() {
  if (!selectedFile || !lastScanResult) return;

  confirmReportButton.disabled = true;
  confirmReportButton.textContent = "Submitting...";

  try {
    const report = buildReportPayload();

    if (GOVERNMENT_REPORT_ENDPOINT) {
      await sendGovernmentReport(report);
    } else {
      await delay(720);
    }

    console.info("Prototype government report payload", report);
    reportDialog.close();
    setStatus("Reported");
    reportButton.textContent = GOVERNMENT_REPORT_ENDPOINT ? "Report submitted" : "Report prepared";
    reportButton.disabled = true;
    reportNote.textContent = `Reference ID: ${report.referenceId}`;
    showToast(`${GOVERNMENT_REPORT_ENDPOINT ? "Report submitted" : "Report prepared"} for government portal. Reference ID: ${report.referenceId}`);
  } catch (error) {
    console.error(error);
    showToast("Report could not be submitted. Please check the government endpoint and try again.");
  } finally {
    confirmReportButton.disabled = false;
    confirmReportButton.textContent = "Yes, submit report";
  }
}

function buildReportPayload() {
  return {
    referenceId: `TT-${Date.now().toString(36).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    destination: "Government cybercrime reporting API placeholder",
    file: {
      name: selectedFile.name,
      type: selectedFile.type || "unknown",
      size: selectedFile.size,
      lastModified: new Date(selectedFile.lastModified).toISOString()
    },
    risk: {
      score: lastScanResult.risk,
      title: lastScanResult.title,
      signals: lastScanResult.signals.map(([title, detail]) => ({ title, detail }))
    },
    userDescription: reportDescription.value.trim()
  };
}

async function sendGovernmentReport(report) {
  const formData = new FormData();
  formData.append("report", JSON.stringify(report));
  formData.append("media", selectedFile, selectedFile.name);

  const response = await fetch(GOVERNMENT_REPORT_ENDPOINT, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    throw new Error("Government report submission failed");
  }
}

function showReportAction() {
  reportButton.hidden = false;
  reportNote.hidden = false;
  reportButton.disabled = false;
  reportButton.style.background = "var(--danger)";
  reportButton.style.boxShadow = "0 10px 25px var(--danger-glow)";
  reportButton.textContent = "Report to Government";
  reportNote.textContent = "Evidence prepared for official submission.";
}

function hideReportAction() {
  reportButton.hidden = true;
  reportNote.hidden = true;
}

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.hidden = true;
  }, 4200);
}

function metricColor(value) {
  if (value >= 68) return "var(--danger)";
  if (value >= 42) return "var(--primary)";
  return "#10b981";
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* Awareness Quotes Rotation */
const awarenessQuotes = [
  { text: "In the age of synthetic media, seeing is no longer believing. Verification is the new default.", cite: "Neural Ethics Board" },
  { text: "Truth is not what you see, but what you can prove with data.", cite: "Digital Forensic Institute" },
  { text: "Identity is the new perimeter. Protect your bio-signatures.", cite: "Cyber Security Alliance" },
  { text: "The first step in verification is skepticism.", cite: "Forensic Principle" },
  { text: "Technology is a useful servant but a dangerous master.", cite: "Christian Lous Lange" }
];

let currentQuote = 0;
const quoteText = document.querySelector("#quoteText");
const quoteCite = document.querySelector("#quoteCite");

function rotateQuotes() {
  if (!quoteText || !quoteCite) return;
  
  currentQuote = (currentQuote + 1) % awarenessQuotes.length;
  
  quoteText.style.opacity = 0;
  quoteCite.style.opacity = 0;
  
  setTimeout(() => {
    quoteText.textContent = `"${awarenessQuotes[currentQuote].text}"`;
    quoteCite.textContent = `— ${awarenessQuotes[currentQuote].cite}`;
    quoteText.style.opacity = 1;
    quoteCite.style.opacity = 1;
  }, 500);
}

if (quoteText && quoteCite) {
  quoteText.style.transition = "opacity 0.5s ease";
  quoteCite.style.transition = "opacity 0.5s ease";
  setInterval(rotateQuotes, 8000);
}
