  const promiseContent = {
    private: {
      label: "PRIVATE BY DEFAULT",
      heading: "Your image, your control.",
      text: "Clarivy keeps checks in your browser whenever possible and does not ask you to share more than is needed.",
      icon: "fa-lock",
      panelClass: "private-detail"
    },
    guidance: {
      label: "GUIDANCE, NOT JUDGEMENT",
      heading: "Clear signals, calmer choices.",
      text: "Clarivy highlights details that may need a closer review. It does not label anyone or make a final decision for you.",
      icon: "fa-eye",
      panelClass: "guidance-detail"
    },
    support: {
      label: "SUPPORT FIRST",
      heading: "You do not have to handle it alone.",
      text: "Clarivy gives you practical next steps, evidence guidance, and support options when something does not feel right.",
      icon: "fa-heart",
      panelClass: "support-detail"
    }
  };

  const promiseButtons = document.querySelectorAll(".promise-circle");
  const detailPanel = document.querySelector(".promise-detail-panel");
  const detailLabel = document.querySelector(".detail-label");
  const detailHeading = detailPanel.querySelector("h3");
  const detailText = document.querySelector("#detail-text");
  const detailIcon = detailPanel.querySelector(".detail-icon i");

  function showPromise(button) {
    const selected = promiseContent[button.dataset.promise];

    promiseButtons.forEach((circle) => {
      circle.classList.remove("active");
      circle.setAttribute("aria-pressed", "false");
    });

    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");

    detailPanel.classList.remove("private-detail", "guidance-detail", "support-detail");
    detailPanel.classList.add(selected.panelClass, "show");
    detailLabel.textContent = selected.label;
    detailHeading.textContent = selected.heading;
    detailText.textContent = selected.text;
    detailIcon.className = `fa-solid ${selected.icon}`;
  }

  promiseButtons.forEach((button) => {
    button.addEventListener("mouseenter", () => showPromise(button));
    button.addEventListener("focus", () => showPromise(button));
  });

  document.querySelector(".orbit-area").addEventListener("mouseleave", () => {
    promiseButtons.forEach((circle) => {
      circle.classList.remove("active");
      circle.setAttribute("aria-pressed", "false");
    });
    detailPanel.classList.remove("show");
  });













  const faqButtons = document.querySelectorAll(".faq-question");

  faqButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.closest(".faq-item");
      const answer = item.querySelector(".faq-answer");
      const toggle = item.querySelector(".faq-toggle");
      const isOpen = item.classList.contains("is-open");

    
      document.querySelectorAll(".faq-item.is-open").forEach((openItem) => {
        if (openItem !== item) {
          const openAnswer = openItem.querySelector(".faq-answer");
          openAnswer.style.maxHeight = openAnswer.scrollHeight + "px";

          requestAnimationFrame(() => {
            openAnswer.style.maxHeight = "0px";
        });

          openItem.classList.remove("is-open");
          openItem.querySelector(".faq-question").setAttribute("aria-expanded", "false");
          openItem.querySelector(".faq-toggle").textContent = "+";
        }
      });

      
      if (isOpen) {
        answer.style.maxHeight = answer.scrollHeight + "px";

        requestAnimationFrame(() => {
          answer.style.maxHeight = "0px";
        });

        item.classList.remove("is-open");
        button.setAttribute("aria-expanded", "false");
        toggle.textContent = "+";
      } else {
        item.classList.add("is-open");
        answer.style.maxHeight = answer.scrollHeight + "px";
        button.setAttribute("aria-expanded", "true");
        toggle.textContent = "−";
      }
        });
  });










  const finalCtaButton = document.querySelector("#final-cta-button");

  finalCtaButton.addEventListener("click", (event) => {
    const uploadSection = document.querySelector("#check-image");

  
    if (uploadSection) {
      event.preventDefault();
      uploadSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }

  
    const ripple = document.createElement("span");
    ripple.style.cssText = `
      position:absolute;
      width:18px;
      height:18px;
      border-radius:50%;
      background:rgba(255,255,255,.55);
      left:50%;
      top:50%;
      transform:translate(-50%,-50%) scale(1);
      pointer-events:none;
      transition:transform .45s ease, opacity .45s ease;
    `;

    finalCtaButton.appendChild(ripple);

    requestAnimationFrame(() => {
      ripple.style.transform = "translate(-50%,-50%) scale(19)";
      ripple.style.opacity = "0";
    });

    setTimeout(() => ripple.remove(), 460);
  });













   document.querySelectorAll('.clarivy-footer a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));

      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });



  (() => {
  const input = document.querySelector("#clarivy-upload");
  const dropzone = document.querySelector(".upload-dropzone");
  const uploadButton = document.querySelector(".upload-button");
  const heroButton = document.querySelector("#banner-btn");
  const headerButton = document.querySelector("#headerbutton");
  const howItWorksButton = document.querySelector("#banner-btn1");
  const preview = document.querySelector("#upload-preview");
  const previewImage = document.querySelector("#upload-preview-image");
  const previewName = document.querySelector("#upload-preview-name");
  const previewSize = document.querySelector("#upload-preview-size");
  const removeButton = document.querySelector("#remove-upload");
  const analyzeButton = document.querySelector("#analyze-upload");
  const status = document.querySelector("#upload-status");

  let selectedFile = null;
  let previewUrl = null;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  const maxSize = 8 * 1024 * 1024;

  function showStatus(message, type = "") {
    if (!status) return;
    status.textContent = message;
    status.className = `clarivy-upload-status ${type}`;
  }

  function formatBytes(bytes) {
    return bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function openImagePicker() {
    document.querySelector("#check-image")?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => input?.click(), 450);
  }

  function clearSelectedFile() {
    selectedFile = null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    if (input) input.value = "";
    if (preview) preview.hidden = true;
    if (previewImage) previewImage.removeAttribute("src");
    if (analyzeButton) analyzeButton.disabled = true;
    dropzone?.classList.remove("has-file");
    showStatus("Choose an image to begin your Clarivy review.");
  }

  function chooseFile(file) {
    if (!file) return;

    if (!allowedTypes.includes(file.type)) {
      showStatus("Please upload a JPG, PNG, or WebP image.", "is-error");
      return;
    }

    if (file.size > maxSize) {
      showStatus("Please choose an image under 8 MB.", "is-error");
      return;
    }

    selectedFile = file;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(file);

    if (previewImage) previewImage.src = previewUrl;
    if (previewName) previewName.textContent = file.name;
    if (previewSize) previewSize.textContent = formatBytes(file.size);
    if (preview) preview.hidden = false;
    if (analyzeButton) analyzeButton.disabled = false;
    dropzone?.classList.add("has-file");
    showStatus("Image ready. Select “Review image” to generate your Clarivy Summary.", "is-success");
  }

  function setRow(rowName, signal, percent) {
    const value = document.querySelector(`#${rowName}-value`);
    const detail = document.querySelector(`#${rowName}-detail`);
    const progress = document.querySelector(`#${rowName}-progress`);

    if (value) value.textContent = signal.title;
    if (detail) detail.textContent = `${signal.value} — ${signal.detail}`;
    if (progress) progress.style.width = `${percent}%`;
  }

  function displayResult(result) {
  window.clarivyLatestReview = result;
  window.updateClarivyAiModelCard?.(result.ai_model_assessment);

  const reportImage = document.querySelector("#report-image");
  const reportFileName = document.querySelector("#report-file-name");
  const reportLevel = document.querySelector("#report-level");
  const reportSummary = document.querySelector("#report-summary");
  const supportText = document.querySelector("#support-kit-text");

  if (reportImage && previewUrl) reportImage.src = previewUrl;
  if (reportFileName) reportFileName.textContent = result.file_name;
  if (reportLevel) reportLevel.textContent = result.screening.level;
  if (reportSummary) reportSummary.textContent = result.screening.summary;
  if (supportText) supportText.textContent = result.support.message;

  const qualityScoreElement = document.querySelector("#technical-quality-score");
  const limitationScoreElement = document.querySelector("#technical-limitation-score");

  const limitationScore = Math.max(
    0,
    Math.min(
      100,
      Number(result.screening.technical_limitation_score ?? result.screening.review_score ?? 0)
    )
  );

  const qualityScore = Math.max(
    0,
    Math.min(
      100,
      Number(result.screening.technical_quality_score ?? (100 - limitationScore))
    )
  );

  if (qualityScoreElement) qualityScoreElement.textContent = `${qualityScore}/100`;
  if (limitationScoreElement) limitationScoreElement.textContent = `${limitationScore}/100`;

  setRow("signal-one", result.signals[0], Math.min(100, result.screening.review_score + 20));
  setRow("signal-two", result.signals[1], Math.min(100, result.screening.review_score + 8));
  setRow("signal-three", result.signals[2], 100 - result.screening.review_score / 2);

  document.querySelector("#report-preview")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

  async function analyzeSelectedImage() {
    if (!selectedFile) {
      showStatus("Please select an image first.", "is-error");
      return;
    }

    const originalText = analyzeButton.textContent;
    analyzeButton.disabled = true;
    analyzeButton.textContent = "Reviewing image…";
    showStatus("Clarivy is reading simple image and file signals…", "is-loading");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "The image could not be reviewed.");

      displayResult(data);
      showStatus("Your Clarivy Summary is ready.", "is-success");
    } catch (error) {
      showStatus(error.message || "Something went wrong. Please try a different image.", "is-error");
    } finally {
      analyzeButton.disabled = false;
      analyzeButton.textContent = originalText;
    }
  }

  input?.addEventListener("change", (event) => chooseFile(event.target.files[0]));
  removeButton?.addEventListener("click", clearSelectedFile);
  analyzeButton?.addEventListener("click", analyzeSelectedImage);

  heroButton?.addEventListener("click", openImagePicker);
  document.querySelector("#final-cta-button")?.addEventListener("click", (event) => {
    event.preventDefault();
    openImagePicker();
  });
  headerButton?.addEventListener("click", () => document.querySelector("#check-image")?.scrollIntoView({ behavior: "smooth" }));
  howItWorksButton?.addEventListener("click", () => document.querySelector("#check-image")?.scrollIntoView({ behavior: "smooth" }));

  dropzone?.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropzone.classList.add("is-dragging");
  });

  dropzone?.addEventListener("dragleave", () => dropzone.classList.remove("is-dragging"));

  dropzone?.addEventListener("drop", (event) => {
    event.preventDefault();
    dropzone.classList.remove("is-dragging");
    chooseFile(event.dataTransfer.files[0]);
  });

  showStatus("Choose an image to begin your Clarivy review.");












(() => {
  let latestReview = {
    file_name: "Uploaded image",
    review_level: "A technical review",
    review_score: 0,
  };


  function getReview() {
    const result = window.clarivyLatestReview;
    if (result?.screening) {
      latestReview = {
        file_name: result.file_name || "Uploaded image",
        review_level: result.screening.level || "A technical review",
        review_score: Number(result.screening.review_score || 0),
      };
    }
    return latestReview;
  }

  function createDialog() {
    const dialog = document.createElement("dialog");
    dialog.id = "clarivy-support-dialog";
    dialog.className = "clarivy-support-dialog";
    dialog.innerHTML = `
      <div class="clarivy-dialog-top">
        <div>
          <p class="clarivy-dialog-eyebrow">CLARIVY SUPPORT</p>
          <h2 id="clarivy-dialog-title">Your Support Kit</h2>
        </div>
        <button id="clarivy-dialog-close" class="clarivy-dialog-close" type="button" aria-label="Close">×</button>
      </div>
      <p id="clarivy-dialog-intro" class="clarivy-dialog-intro"></p>
      <div id="clarivy-dialog-content" class="clarivy-dialog-content"></div>
    `;
    document.body.appendChild(dialog);

    dialog.querySelector("#clarivy-dialog-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    return dialog;
  }

  const dialog = createDialog();
  const title = dialog.querySelector("#clarivy-dialog-title");
  const intro = dialog.querySelector("#clarivy-dialog-intro");
  const content = dialog.querySelector("#clarivy-dialog-content");

  function openDialog() {
    if (!dialog.open) dialog.showModal();
  }

  function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
  }

  async function showChecklist() {
    title.textContent = "Evidence Checklist";
    intro.textContent = "Loading your checklist…";
    content.innerHTML = "";
    openDialog();

    try {
      const response = await fetch("/api/evidence-checklist");
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "The checklist could not be loaded.");

      intro.textContent = data.intro;
      content.innerHTML = `
        <div class="clarivy-checklist">
          ${data.items.map((item, index) => `
            <label class="clarivy-check-item">
              <input type="checkbox" data-check-id="${escapeHtml(item.id)}">
              <span class="clarivy-check-number">${String(index + 1).padStart(2, "0")}</span>
              <span><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.detail)}</small></span>
            </label>
          `).join("")}
        </div>
        <p class="clarivy-dialog-note">${escapeHtml(data.note)}</p>
      `;
    } catch (error) {
      intro.textContent = "";
      content.innerHTML = `<p class="clarivy-dialog-error">${escapeHtml(error.message || "Something went wrong.")}</p>`;
    }
  }

  async function copyText(text, button) {
    try {
      await navigator.clipboard.writeText(text);
      const original = button.textContent;
      button.textContent = "Copied";
      setTimeout(() => { button.textContent = original; }, 1800);
    } catch {
      window.alert("Please select and copy the text manually.");
    }
  }



  function downloadSupportSummary(review, supportData, editableMessage) {
  const createdAt = new Date().toLocaleString();
  const safeBaseName = (review.file_name || "clarivy-support-summary")
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-z0-9_-]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50) || "clarivy-support-summary";

  const summaryText = [
    "CLARIVY SUPPORT SUMMARY",
    "========================",
    `Created: ${createdAt}`,
    "",
    "IMAGE REVIEW",
    `File name: ${review.file_name || "Uploaded image"}`,
    `Review level: ${review.review_level || "A technical review"}`,
    `Technical review score: ${Number(review.review_score || 0)}/100`,
    "",
    "NEXT STEPS",
    ...supportData.next_steps.map((step, index) => `${index + 1}. ${step}`),
    "",
    "EVIDENCE REMINDER",
    "Keep the original image, screenshot the context, copy the link and date, and avoid sharing the image further.",
    "",
    "EDITABLE REPORTING MESSAGE",
    "--------------------------",
    editableMessage,
    "",
    "IMPORTANT",
    supportData.disclaimer,
  ].join("\n");

  const file = new Blob([summaryText], { type: "text/plain;charset=utf-8" });
  const fileUrl = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = fileUrl;
  link.download = `${safeBaseName}-clarivy-support-summary.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(fileUrl);
}




  async function showSupportKit() {
    title.textContent = "Your Support Kit";
    intro.textContent = "Preparing a calm, editable next-step guide…";
    content.innerHTML = "";
    openDialog();

    try {
      const response = await fetch("/api/support-kit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(getReview()),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "The Support Kit could not be created.");

      intro.textContent = data.summary;
      content.innerHTML = `
        <ol class="clarivy-next-steps">
          ${data.next_steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}
        </ol>
        <label class="clarivy-template-label" for="clarivy-report-template">Editable reporting message</label>
        <textarea id="clarivy-report-template" class="clarivy-report-template">${escapeHtml(data.report_template)}</textarea>
        <div class="clarivy-dialog-actions">
        <button id="clarivy-copy-template" class="clarivy-dialog-primary" type="button">Copy message</button>
        <button id="clarivy-download-summary" class="clarivy-dialog-download" type="button">Download summary</button>
        <button id="clarivy-close-support" class="clarivy-dialog-secondary" type="button">Keep editing</button>
        </div>
        <p class="clarivy-dialog-note">${escapeHtml(data.disclaimer)}</p>
      `;

      const template = content.querySelector("#clarivy-report-template");
      content.querySelector("#clarivy-copy-template").addEventListener("click", (event) => {
        copyText(template.value, event.currentTarget);
      });

      content.querySelector("#clarivy-download-summary").addEventListener("click", (event) => {
        const review = getReview();
        const editableMessage = content.querySelector("#clarivy-report-template").value;

        downloadSupportSummary(review, data, editableMessage);

        const button = event.currentTarget;
        const originalText = button.textContent;
        button.textContent = "Downloaded";
        setTimeout(() => {
            button.textContent = originalText;
        }, 1800);
});

      content.querySelector("#clarivy-close-support").addEventListener("click", () => dialog.close());
    } catch (error) {
      intro.textContent = "";
      content.innerHTML = `<p class="clarivy-dialog-error">${escapeHtml(error.message || "Something went wrong.")}</p>`;
    }
  }

  document.querySelector("#evidence-btn")?.addEventListener("click", showChecklist);
  document.querySelector("#fourth-btn")?.addEventListener("click", showSupportKit);
})();




  (() => {
  function getModelCard() {
    let card = document.querySelector("#clarivy-ai-model-card");
    if (card) return card;

    const reportCard = document.querySelector("#report-preview .report-preview-card");
    const rightColumn = reportCard?.closest(".report-content-right");
    if (!reportCard || !rightColumn) return null;

    card = document.createElement("article");
    card.id = "clarivy-ai-model-card";
    card.className = "clarivy-ai-model-card is-waiting";
    card.innerHTML = `
      <div class="clarivy-ai-model-icon"><i class="fa-solid fa-wand-magic-sparkles"></i></div>
      <div class="clarivy-ai-model-copy">
        <p class="clarivy-ai-model-kicker" id="clarivy-ai-model-badge">OPTIONAL MODEL CHECK</p>
        <h3 id="clarivy-ai-model-title">Model-based AI estimate</h3>
        <p id="clarivy-ai-model-summary">This separate model check will appear after an image review.</p>
        <p class="clarivy-ai-model-detail" id="clarivy-ai-model-detail"></p>
        <div class="clarivy-ai-model-scores" aria-label="AI model percentage estimates">
      <div class="clarivy-ai-model-score ai-score">
        <span>AI-generated estimate</span>
        <strong id="clarivy-ai-fake-percent">—%</strong>
      </div>
      <div class="clarivy-ai-model-score human-score">
        <span>Human/camera estimate</span>
        <strong id="clarivy-ai-human-percent">—%</strong>
      </div>
    </div>
        <button class="clarivy-ai-model-more" type="button" aria-expanded="false">What does this mean?</button>
        <div class="clarivy-ai-model-limitations" hidden></div>
      </div>
    `;

const technicalCards = reportCard.querySelector(".technical-score-cards");
const divider = reportCard.querySelector(".preview-divider");

if (technicalCards) {
  technicalCards.insertAdjacentElement("beforebegin", card);
} else if (divider) {
  divider.insertAdjacentElement("afterend", card);
} else {
  reportCard.insertAdjacentElement("afterbegin", card);
}

return card;
  }

  function asPercent(value) {
  if (value === null || value === undefined || value === "") return null;

  const number = Number(value);
  if (!Number.isFinite(number)) return null;

  const percent = number <= 1 ? number * 100 : number;
  return Math.round(Math.max(0, Math.min(100, percent)));
}

  window.updateClarivyAiModelCard = function updateClarivyAiModelCard(assessment) {
    const card = getModelCard();
    if (!card || !assessment) return;

    const badge = card.querySelector("#clarivy-ai-model-badge");
    const title = card.querySelector("#clarivy-ai-model-title");
    const summary = card.querySelector("#clarivy-ai-model-summary");
    const detail = card.querySelector("#clarivy-ai-model-detail");
    const limits = card.querySelector(".clarivy-ai-model-limitations");

    const fakePercentElement = card.querySelector("#clarivy-ai-fake-percent");
    const humanPercentElement = card.querySelector("#clarivy-ai-human-percent");

    const fakePercent = asPercent(
      assessment.artificial_confidence ??
      assessment.fake_confidence ??
      assessment.ai_percentage
    );

    const humanPercent = asPercent(
      assessment.human_confidence ??
      assessment.real_confidence ??
      assessment.human_percentage
    );

    const finalHumanPercent = humanPercent ?? (
      fakePercent === null ? null : 100 - fakePercent
    );

        card.className = `clarivy-ai-model-card ${assessment.status === "ready" ? "is-ready" : "is-unavailable"}`;
        badge.textContent = assessment.badge || "MODEL-BASED ESTIMATE";
        title.textContent = assessment.title || "Model-based AI estimate";
        summary.textContent = assessment.summary || "No separate model result was returned.";
        detail.textContent = assessment.detail || assessment.attribution || "";

        if (fakePercentElement) {
        fakePercentElement.textContent = fakePercent === null ? "—%" : `${fakePercent}%`;
      }

      if (humanPercentElement) {
        humanPercentElement.textContent = finalHumanPercent === null
          ? "—%"
          : `${finalHumanPercent}%`;
      }

        const limitItems = Array.isArray(assessment.limitations) ? assessment.limitations : [];
        limits.innerHTML = `
          <strong>Important limits</strong>
          <ul>${limitItems.map((item) => `<li>${item}</li>`).join("")}</ul>
          <p>${assessment.attribution || ""}</p>
        `;
        limits.hidden = true;
        card.querySelector(".clarivy-ai-model-more").setAttribute("aria-expanded", "false");
      };

      document.addEventListener("click", (event) => {
        const button = event.target.closest(".clarivy-ai-model-more");
        if (!button) return;

        const limits = button.closest(".clarivy-ai-model-card")?.querySelector(".clarivy-ai-model-limitations");
        if (!limits) return;
        const willOpen = limits.hidden;
        limits.hidden = !willOpen;
        button.setAttribute("aria-expanded", String(willOpen));
        button.textContent = willOpen ? "Hide important limits" : "What does this mean?";
      });
    })();





    (() => {
      const reportSection = document.querySelector("#report-preview");
      if (!reportSection) return;

      function placeModelCard() {
        const reportCard = reportSection.querySelector(".report-preview-card");
        const modelCard = reportSection.querySelector("#clarivy-ai-model-card");

        if (reportCard && modelCard && modelCard.previousElementSibling !== reportCard) {
          reportCard.insertAdjacentElement("afterend", modelCard);
        }
      }

      const observer = new MutationObserver(placeModelCard);
      observer.observe(reportSection, { childList: true, subtree: true });
      placeModelCard();
    })
    })();

