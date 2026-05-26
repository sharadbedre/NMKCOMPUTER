const STORE_KEY = "nmk-computer-form-records";

const form = document.querySelector("#entryForm");
const fields = {
  applicantName: document.querySelector("#applicantName"),
  formLink: document.querySelector("#formLink"),
  username: document.querySelector("#username"),
  password: document.querySelector("#password"),
  note: document.querySelector("#note"),
};
const rows = document.querySelector("#recordRows");
const searchBox = document.querySelector("#searchBox");
const emptyState = document.querySelector("#emptyState");
const countText = document.querySelector("#countText");
const printArea = document.querySelector("#printArea");
const resetBtn = document.querySelector("#resetBtn");
const editHint = document.querySelector("#editHint");

let records = loadRecords();
let editingId = null;

function createId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return `record-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveRecords() {
  localStorage.setItem(STORE_KEY, JSON.stringify(records));
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(value) {
  return new Intl.DateTimeFormat("mr-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getFilteredRecords() {
  const term = searchBox.value.trim().toLowerCase();
  if (!term) return records;
  return records.filter((record) =>
    [record.applicantName, record.formLink, record.username, record.password, record.note]
      .join(" ")
      .toLowerCase()
      .includes(term),
  );
}

function renderRecords() {
  const filtered = getFilteredRecords();
  countText.textContent = `${records.length} नोंदी`;
  emptyState.style.display = filtered.length ? "none" : "block";

  rows.innerHTML = filtered
    .map(
      (record) => `
        <tr>
          <td>${formatDate(record.createdAt)}</td>
          <td>
            <strong>${escapeHtml(record.applicantName)}</strong>
            ${record.note ? `<br><span class="note-pill">${escapeHtml(record.note)}</span>` : ""}
          </td>
          <td><a href="${escapeHtml(record.formLink)}" target="_blank" rel="noopener">लिंक उघडा</a></td>
          <td>${escapeHtml(record.username)}</td>
          <td>${escapeHtml(record.password)}</td>
          <td>
            <div class="row-actions">
              <button class="print-btn" type="button" data-action="print" data-id="${record.id}">Print</button>
              <button class="ghost-btn" type="button" data-action="edit" data-id="${record.id}">Edit</button>
              <button class="danger-btn" type="button" data-action="delete" data-id="${record.id}">Delete</button>
            </div>
          </td>
        </tr>
      `,
    )
    .join("");
}

function resetForm() {
  form.reset();
  editingId = null;
  editHint.textContent = "Form Entry";
  fields.applicantName.focus();
}

function printRecord(record) {
  printArea.innerHTML = `
    <article class="receipt">
      <header class="receipt-header">
        <h2>एन.एम.के. कॉम्प्युटर</h2>
        <p>एस.बी.आय. बँक च्या समोर, गोरेगाव ता. सेनगाव जि. हिंगोली</p>
        <p>मो.नं. 88569033333</p>
      </header>
      <div class="receipt-title">Online Form Username / Password पावती</div>
      <div class="receipt-grid">
        <div class="receipt-row"><strong>दिनांक</strong><span>${formatDate(record.createdAt)}</span></div>
        <div class="receipt-row"><strong>अर्जदाराचे नाव</strong><span>${escapeHtml(record.applicantName)}</span></div>
        <div class="receipt-row"><strong>फॉर्म लिंक</strong><span>${escapeHtml(record.formLink)}</span></div>
        <div class="receipt-row"><strong>Username</strong><span>${escapeHtml(record.username)}</span></div>
        <div class="receipt-row"><strong>Password</strong><span>${escapeHtml(record.password)}</span></div>
        <div class="receipt-row"><strong>टीप</strong><span>${escapeHtml(record.note || "-")}</span></div>
      </div>
      <footer class="receipt-footer">
        <span>ग्राहक सही</span>
        <span>एन.एम.के. कॉम्प्युटर</span>
      </footer>
    </article>
  `;
  window.print();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const payload = {
    applicantName: fields.applicantName.value.trim(),
    formLink: fields.formLink.value.trim(),
    username: fields.username.value.trim(),
    password: fields.password.value.trim(),
    note: fields.note.value.trim(),
  };

  if (editingId) {
    records = records.map((record) => (record.id === editingId ? { ...record, ...payload } : record));
  } else {
    records.unshift({
      id: createId(),
      createdAt: new Date().toISOString(),
      ...payload,
    });
  }

  saveRecords();
  renderRecords();
  resetForm();
});

rows.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const record = records.find((item) => item.id === button.dataset.id);
  if (!record) return;

  if (button.dataset.action === "print") {
    printRecord(record);
    return;
  }

  if (button.dataset.action === "edit") {
    editingId = record.id;
    editHint.textContent = "Editing";
    fields.applicantName.value = record.applicantName;
    fields.formLink.value = record.formLink;
    fields.username.value = record.username;
    fields.password.value = record.password;
    fields.note.value = record.note || "";
    fields.applicantName.focus();
    return;
  }

  if (button.dataset.action === "delete" && confirm("ही नोंद delete करायची आहे का?")) {
    records = records.filter((item) => item.id !== record.id);
    saveRecords();
    renderRecords();
    resetForm();
  }
});

searchBox.addEventListener("input", renderRecords);
resetBtn.addEventListener("click", resetForm);
renderRecords();
