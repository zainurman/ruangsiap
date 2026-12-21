"use strict";

const findingsList = document.getElementById("findingsList");
const emptyState = document.getElementById("emptyState");
const findingCount = document.getElementById("findingCount");
const printReportContent = document.getElementById("printReportContent");
const findings = [];
const maxPhotoSize = 10 * 1024 * 1024;

function getLocalDateValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function updateFindingCount() {
  findingCount.textContent = String(findings.length);
  emptyState.hidden = findings.length > 0;
}

function createField(labelText, name, options) {
  const wrapper = document.createElement("label");
  wrapper.className = "field";
  const label = document.createElement("span");
  label.textContent = labelText;
  wrapper.appendChild(label);

  let input;
  if (options.type === "textarea") {
    input = document.createElement("textarea");
    input.placeholder = options.placeholder || "";
    input.rows = options.rows || 3;
  } else {
    input = document.createElement("input");
    input.type = options.type || "text";
    if (options.type === "file") input.accept = "image/*";
    if (options.type === "date" && options.defaultToday) input.value = getLocalDateValue();
    input.placeholder = options.placeholder || "";
  }
  input.dataset.field = name;
  wrapper.appendChild(input);
  return { wrapper, input };
}

function createFindingCard(finding, index) {
  const card = document.createElement("article");
  card.className = "finding-card";

  const header = document.createElement("div");
  header.className = "finding-card-header";
  const titleGroup = document.createElement("div");
  titleGroup.className = "finding-card-title";
  const number = document.createElement("span");
  number.className = "finding-number";
  number.textContent = String(index + 1).padStart(2, "0");
  const title = document.createElement("strong");
  title.textContent = "Temuan inspeksi";
  titleGroup.append(number, title);

  const removeButton = document.createElement("button");
  removeButton.className = "remove-finding";
  removeButton.type = "button";
  removeButton.textContent = "Hapus";
  removeButton.setAttribute("aria-label", `Hapus temuan ${index + 1}`);
  removeButton.addEventListener("click", () => {
    const findingIndex = findings.indexOf(finding);
    if (findingIndex !== -1) findings.splice(findingIndex, 1);
    card.remove();
    renumberFindings();
    updateFindingCount();
  });
  header.append(titleGroup, removeButton);

  const body = document.createElement("div");
  body.className = "finding-card-body";
  const metaGrid = document.createElement("div");
  metaGrid.className = "finding-meta-grid";
  const dateField = createField("Tanggal temuan", "date", { type: "date", defaultToday: true });
  const photoField = createField("Foto temuan", "photo", { type: "file" });
  const dateValue = dateField.input.value;
  finding.date = dateValue;
  const photoPreview = document.createElement("img");
  photoPreview.className = "photo-preview";
  photoPreview.alt = "Pratinjau foto temuan";
  photoField.wrapper.appendChild(photoPreview);
  const photoError = document.createElement("span");
  photoError.className = "photo-error";
  photoError.hidden = true;
  photoError.style.color = "#a13e37";
  photoError.style.fontWeight = "400";
  photoError.setAttribute("role", "alert");
  photoField.wrapper.appendChild(photoError);
  metaGrid.append(dateField.wrapper, photoField.wrapper);

  const captionField = createField("Keterangan temuan", "caption", {
    type: "textarea",
    placeholder: "Jelaskan lokasi, kondisi, dan detail temuan...",
    rows: 3
  });

  body.append(metaGrid, captionField.wrapper);
  card.append(header, body);

  card.querySelectorAll("[data-field]:not([type='file'])").forEach((input) => {
    input.addEventListener("input", () => {
      finding[input.dataset.field] = input.value;
    });
  });

  photoField.input.addEventListener("change", () => {
    const file = photoField.input.files && photoField.input.files[0];
    photoError.hidden = true;
    photoError.textContent = "";
    if (!file) {
      finding.photo = "";
      photoPreview.removeAttribute("src");
      photoPreview.classList.remove("is-visible");
      return;
    }
    if (!file.type.startsWith("image/")) {
      photoField.input.value = "";
      photoError.textContent = "Pilih file gambar yang valid.";
      photoError.hidden = false;
      return;
    }
    if (file.size > maxPhotoSize) {
      photoField.input.value = "";
      photoError.textContent = "Ukuran foto maksimal 10 MB.";
      photoError.hidden = false;
      return;
    }
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result !== "string") {
        photoError.textContent = "Foto tidak dapat dibaca. Silakan pilih ulang.";
        photoError.hidden = false;
        return;
      }
      finding.photo = reader.result;
      photoPreview.src = reader.result;
      photoPreview.classList.add("is-visible");
    });
    reader.addEventListener("error", () => {
      photoError.textContent = "Terjadi kesalahan saat membaca foto. Silakan coba lagi.";
      photoError.hidden = false;
    });
    reader.readAsDataURL(file);
  });
  return card;
}

function renumberFindings() {
  findingsList.querySelectorAll(".finding-card").forEach((card, index) => {
    card.querySelector(".finding-number").textContent = String(index + 1).padStart(2, "0");
    card.querySelector(".remove-finding").setAttribute("aria-label", `Hapus temuan ${index + 1}`);
  });
}

function addFinding() {
  const finding = {};
  findings.push(finding);
  findingsList.appendChild(createFindingCard(finding, findings.length - 1));
  updateFindingCount();
  const newCard = findingsList.lastElementChild;
  newCard.querySelector('[data-field="date"]').focus();
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

function addPrintText(parent, tag, text, className) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  parent.appendChild(element);
  return element;
}

function addPrintField(parent, label, value, isFull) {
  const item = document.createElement("div");
  if (isFull) item.className = "full";
  const labelElement = document.createElement("strong");
  labelElement.textContent = `${label}: `;
  item.appendChild(labelElement);
  item.appendChild(document.createTextNode(value || "Belum diisi"));
  parent.appendChild(item);
}

function buildPrintReport() {
  const address = document.getElementById("propertyAddress").value.trim();
  if (!address) {
    document.getElementById("propertyAddress").focus();
    document.getElementById("propertyAddress").reportValidity();
    return false;
  }
  if (findings.length === 0) {
    document.getElementById("emptyState").scrollIntoView({ behavior: "smooth", block: "center" });
    document.getElementById("addFinding").focus();
    return false;
  }

  printReportContent.replaceChildren();
  const header = document.createElement("header");
  header.className = "print-header";
  addPrintText(header, "p", "RuangSiap · Inspeksi Rumah", "print-brand");
  addPrintText(header, "h1", "Laporan Temuan Inspeksi", "print-title");
  const metadata = document.createElement("div");
  metadata.className = "print-meta";
  addPrintField(metadata, "Alamat / perumahan", address, false);
  addPrintField(metadata, "Pemilik rumah", document.getElementById("ownerName").value.trim(), false);
  addPrintField(metadata, "Developer", document.getElementById("developerName").value.trim(), false);
  addPrintField(metadata, "Tanggal laporan", formatDate(getLocalDateValue()), false);
  header.appendChild(metadata);
  addPrintText(header, "p", `${findings.length} temuan inspeksi tercatat dalam laporan ini.`, "print-summary");
  printReportContent.appendChild(header);

  findings.forEach((finding, index) => {
    const section = document.createElement("article");
    section.className = "print-finding";
    addPrintText(section, "h2", `Temuan ${index + 1}`);
    const details = document.createElement("div");
    details.className = "print-finding-meta";
    addPrintField(details, "Tanggal temuan", formatDate(finding.date), false);
    section.appendChild(details);
    if (finding.photo) {
      const photo = document.createElement("img");
      photo.className = "print-photo";
      photo.src = finding.photo;
      photo.alt = `Foto temuan ${index + 1}`;
      section.appendChild(photo);
    }
    addPrintText(section, "p", finding.caption || "Keterangan temuan belum diisi.", "print-caption");

    const response = document.createElement("section");
    response.className = "print-response";
    addPrintText(response, "h3", "Jawaban developer (diisi saat menerima laporan)");
    const actionField = document.createElement("div");
    actionField.className = "write-field";
    addPrintText(actionField, "strong", "Action perbaikan yang akan dilakukan:");
    const actionLines = document.createElement("div");
    actionLines.className = "write-lines";
    actionLines.setAttribute("aria-label", "Ruang untuk menulis action perbaikan");
    actionField.appendChild(actionLines);
    response.appendChild(actionField);

    const dueDateField = document.createElement("div");
    dueDateField.className = "write-field due-date-field";
    addPrintText(dueDateField, "strong", "Due date perbaikan:");
    const dueDateLine = document.createElement("span");
    dueDateLine.className = "due-date-line";
    dueDateLine.textContent = "____ / ____ / ______";
    dueDateField.appendChild(dueDateLine);
    response.appendChild(dueDateField);
    section.appendChild(response);
    printReportContent.appendChild(section);
  });
  const footer = document.createElement("footer");
  footer.className = "print-footer";
  addPrintText(footer, "p", "Dokumen ini disusun sebagai catatan inspeksi rumah sebelum serah-terima.");
  addPrintText(footer, "p", "This Website Dev by Zain2026", "print-credit");
  printReportContent.appendChild(footer);
  return true;
}

document.getElementById("addFinding").addEventListener("click", addFinding);
document.getElementById("printReport").addEventListener("click", () => {
  if (buildPrintReport()) window.print();
});
