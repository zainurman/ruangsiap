"use strict";

const findingsList = document.getElementById("findingsList");
const emptyState = document.getElementById("emptyState");
const findingCount = document.getElementById("findingCount");
const printReportContent = document.getElementById("printReportContent");
const welcomeScreen = document.getElementById("welcomeScreen");
const inspectionApp = document.getElementById("inspectionApp");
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
  const photoWrapper = document.createElement("div");
  photoWrapper.className = "field";
  finding.photos = [];
  const photoLabel = document.createElement("span");
  photoLabel.textContent = "Foto temuan";

  const deviceInput = document.createElement("input");
  deviceInput.type = "file";
  deviceInput.accept = "image/*";
  deviceInput.multiple = true;
  deviceInput.hidden = true;
  deviceInput.setAttribute("aria-label", "Pilih foto dari perangkat");

  const cameraInput = document.createElement("input");
  cameraInput.type = "file";
  cameraInput.accept = "image/*";
  cameraInput.setAttribute("capture", "environment");
  cameraInput.hidden = true;
  cameraInput.setAttribute("aria-label", "Ambil foto menggunakan kamera");

  const photoActions = document.createElement("div");
  photoActions.className = "photo-actions";
  const deviceButton = document.createElement("button");
  deviceButton.className = "button button-secondary photo-action-button";
  deviceButton.type = "button";
  deviceButton.textContent = "Pilih dari perangkat";
  deviceButton.addEventListener("click", () => deviceInput.click());
  const cameraButton = document.createElement("button");
  cameraButton.className = "button button-camera photo-action-button";
  cameraButton.type = "button";
  cameraButton.textContent = "Ambil foto";
  cameraButton.addEventListener("click", () => cameraInput.click());
  photoActions.append(deviceButton, cameraButton);

  const photoHint = document.createElement("small");
  photoHint.className = "photo-hint";
  photoHint.textContent = "Pilih beberapa foto sekaligus atau ambil foto satu per satu.";
  photoWrapper.append(photoLabel, photoActions, photoHint, deviceInput, cameraInput);
  const dateValue = dateField.input.value;
  finding.date = dateValue;
  const photoPreviews = document.createElement("div");
  photoPreviews.className = "photo-previews";
  photoWrapper.appendChild(photoPreviews);
  const photoError = document.createElement("span");
  photoError.className = "photo-error";
  photoError.hidden = true;
  photoError.style.color = "#a13e37";
  photoError.style.fontWeight = "400";
  photoError.setAttribute("role", "alert");
  photoWrapper.appendChild(photoError);
  metaGrid.append(dateField.wrapper, photoWrapper);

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

  function renderPhotoPreviews() {
    photoPreviews.replaceChildren();
    finding.photos.forEach((photo, photoIndex) => {
      const preview = document.createElement("div");
      preview.className = "photo-preview";
      const image = document.createElement("img");
      image.src = photo;
      image.alt = `Pratinjau foto ${photoIndex + 1} untuk temuan`;
      const removePhotoButton = document.createElement("button");
      removePhotoButton.className = "remove-photo";
      removePhotoButton.type = "button";
      removePhotoButton.textContent = "×";
      removePhotoButton.setAttribute("aria-label", `Hapus foto ${photoIndex + 1}`);
      removePhotoButton.addEventListener("click", () => {
        finding.photos.splice(photoIndex, 1);
        renderPhotoPreviews();
      });
      preview.append(image, removePhotoButton);
      photoPreviews.appendChild(preview);
    });
  }

  const handlePhotoChange = (event) => {
    const input = event.currentTarget;
    const files = Array.from(input.files || []);
    photoError.hidden = true;
    photoError.textContent = "";
    if (files.length === 0) return;
    input.value = "";
    const validFiles = [];
    const photoErrors = [];
    files.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        photoErrors.push(`${file.name}: pilih file gambar.`);
      } else if (file.size > maxPhotoSize) {
        photoErrors.push(`${file.name}: ukuran foto maksimal 10 MB.`);
      } else {
        validFiles.push(file);
      }
    });

    function updatePhotoError() {
      photoError.textContent = photoErrors.join(" ");
      photoError.hidden = photoErrors.length === 0;
    }

    function readNextPhoto(index) {
      if (index >= validFiles.length) return;
      const file = validFiles[index];
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        if (typeof reader.result !== "string") {
          photoErrors.push(`${file.name}: foto tidak dapat dibaca.`);
        } else {
          finding.photos.push(reader.result);
          renderPhotoPreviews();
        }
        updatePhotoError();
        readNextPhoto(index + 1);
      });
      reader.addEventListener("error", () => {
        photoErrors.push(`${file.name}: terjadi kesalahan saat membaca foto.`);
        updatePhotoError();
        readNextPhoto(index + 1);
      });
      reader.readAsDataURL(file);
    }

    updatePhotoError();
    readNextPhoto(0);
  };
  deviceInput.addEventListener("change", handlePhotoChange);
  cameraInput.addEventListener("change", handlePhotoChange);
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
  item.className = isFull ? "print-meta-item print-meta-full" : "print-meta-item";
  const labelElement = document.createElement("strong");
  labelElement.textContent = label;
  item.appendChild(labelElement);
  const valueElement = document.createElement("span");
  valueElement.textContent = value || "—";
  item.appendChild(valueElement);
  parent.appendChild(item);
}

function addPrintResponseField(parent, label, className, valueText) {
  const field = document.createElement("div");
  field.className = `write-field ${className || ""}`.trim();
  addPrintText(field, "strong", label);
  const lines = document.createElement("div");
  lines.className = "write-lines";
  if (valueText) {
    lines.classList.add("write-lines-date");
    lines.textContent = valueText;
  }
  field.appendChild(lines);
  parent.appendChild(field);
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
  addPrintField(metadata, "Alamat / nama perumahan", address, true);
  addPrintField(metadata, "Pemilik rumah", document.getElementById("ownerName").value.trim(), false);
  addPrintField(metadata, "Developer", document.getElementById("developerName").value.trim(), false);
  addPrintField(metadata, "Tanggal laporan", formatDate(getLocalDateValue()), false);
  header.appendChild(metadata);
  addPrintText(header, "p", `Laporan ini memuat ${findings.length} temuan inspeksi untuk ditindaklanjuti oleh developer.`, "print-summary");
  printReportContent.appendChild(header);

  findings.forEach((finding, index) => {
    const section = document.createElement("article");
    section.className = "print-finding";
    const heading = document.createElement("div");
    heading.className = "print-finding-heading";
    addPrintText(heading, "span", `TEMUAN ${String(index + 1).padStart(2, "0")}`, "print-finding-number");
    addPrintText(heading, "h2", "Rangkuman temuan dan tindak lanjut", "print-finding-title");
    section.appendChild(heading);

    const columns = document.createElement("div");
    columns.className = "print-finding-columns";
    const inspection = document.createElement("section");
    inspection.className = "print-inspection-column";
    addPrintText(inspection, "h3", "Hasil inspeksi", "print-column-title");
    const details = document.createElement("div");
    details.className = "print-finding-meta";
    addPrintField(details, "Tanggal ditemukan", formatDate(finding.date), false);
    inspection.appendChild(details);
    if (finding.photos.length > 0) {
      const photos = document.createElement("div");
      photos.className = "print-photos";
      finding.photos.forEach((photo, photoIndex) => {
        const image = document.createElement("img");
        image.className = "print-photo";
        image.src = photo;
        image.alt = `Foto ${photoIndex + 1} untuk temuan ${index + 1}`;
        photos.appendChild(image);
      });
      inspection.appendChild(photos);
    } else {
      addPrintText(inspection, "p", "Tidak ada foto yang dilampirkan.", "print-no-photos");
    }
    const description = document.createElement("div");
    description.className = "print-description";
    addPrintText(description, "h3", "Keterangan temuan");
    addPrintText(description, "p", finding.caption || "Keterangan belum diisi.", "print-caption");
    inspection.appendChild(description);
    columns.appendChild(inspection);

    const response = document.createElement("section");
    response.className = "print-response";
    addPrintText(response, "h3", "Tindak lanjut developer", "print-column-title");
    addPrintResponseField(response, "Tindakan perbaikan", "response-action");
    addPrintResponseField(response, "Rencana / jadwal perbaikan", "response-plan");
    const responseDetails = document.createElement("div");
    responseDetails.className = "print-response-details";
    addPrintResponseField(responseDetails, "Durasi pengerjaan", "response-duration");
    addPrintResponseField(responseDetails, "Batas waktu penyelesaian", "response-deadline", "____ / ____ / ______");
    response.appendChild(responseDetails);
    addPrintResponseField(response, "Catatan developer", "response-notes");
    columns.appendChild(response);
    section.appendChild(columns);
    printReportContent.appendChild(section);
  });
  const signature = document.createElement("section");
  signature.className = "print-signature";
  addPrintText(signature, "h2", "Tanda tangan pemilik rumah");
  addPrintText(signature, "p", "Saya menyatakan temuan di atas telah disampaikan untuk ditindaklanjuti.", "print-signature-note");
  addPrintText(signature, "p", "Tanda tangan", "print-signature-label");
  addPrintText(signature, "div", "", "print-signature-line");
  addPrintText(signature, "p", document.getElementById("ownerName").value.trim() || "Nama belum diisi", "print-signature-name");
  printReportContent.appendChild(signature);

  const footer = document.createElement("footer");
  footer.className = "print-footer";
  addPrintText(footer, "p", "Dokumen ini merupakan catatan inspeksi rumah sebelum serah-terima. Mohon isi tindak lanjut untuk setiap temuan.");
  addPrintText(footer, "p", "This Website Dev by Zain2026", "print-credit");
  printReportContent.appendChild(footer);
  return true;
}

document.getElementById("readyInspection").addEventListener("click", () => {
  welcomeScreen.hidden = true;
  inspectionApp.hidden = false;
  window.scrollTo(0, 0);
});
document.getElementById("addFinding").addEventListener("click", addFinding);
document.getElementById("printReport").addEventListener("click", () => {
  if (buildPrintReport()) window.print();
});
