const DATA_PATH = "../data/clients.json";

function toDisplayValue(value) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }
  if (Array.isArray(value)) {
    return value.join(", ");
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
}

function activateTab(tabName) {
  const buttons = document.querySelectorAll(".tab-button");
  const panels = document.querySelectorAll(".tab-panel");

  buttons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tabName);
  });

  panels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === `tab-${tabName}`);
  });
}

function renderClientTable(payload) {
  const records = payload.records ?? [];
  const metaEl = document.getElementById("clients-meta");
  const stateEl = document.getElementById("clients-state");
  const tableWrapper = document.getElementById("clients-table-wrapper");

  const exportedAt = payload.exported_at
    ? new Date(payload.exported_at).toLocaleString()
    : "unknown";
  metaEl.textContent = `Imported ${records.length} records. Last export: ${exportedAt}`;

  if (records.length === 0) {
    stateEl.textContent = "No client records were found in data/clients.json.";
    tableWrapper.classList.add("hidden");
    return;
  }

  const fieldSet = new Set();
  records.forEach((record) => {
    Object.keys(record.fields ?? {}).forEach((field) => fieldSet.add(field));
  });
  const fieldNames = Array.from(fieldSet).sort((a, b) => a.localeCompare(b));

  let tableHtml = "<table><thead><tr>";
  tableHtml += "<th>Record ID</th><th>Created Time</th>";
  fieldNames.forEach((field) => {
    tableHtml += `<th>${field}</th>`;
  });
  tableHtml += "</tr></thead><tbody>";

  records.forEach((record) => {
    tableHtml += "<tr>";
    tableHtml += `<td>${toDisplayValue(record.id)}</td>`;
    tableHtml += `<td>${toDisplayValue(record.createdTime)}</td>`;
    fieldNames.forEach((field) => {
      tableHtml += `<td>${toDisplayValue(record.fields?.[field])}</td>`;
    });
    tableHtml += "</tr>";
  });
  tableHtml += "</tbody></table>";

  tableWrapper.innerHTML = tableHtml;
  tableWrapper.classList.remove("hidden");
  stateEl.textContent = "";
}

async function loadClients() {
  const stateEl = document.getElementById("clients-state");
  try {
    const response = await fetch(DATA_PATH, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Failed to load ${DATA_PATH}: ${response.status}`);
    }
    const payload = await response.json();
    renderClientTable(payload);
  } catch (error) {
    stateEl.textContent = `Unable to load clients data: ${error.message}`;
  }
}

document.querySelectorAll(".tab-button").forEach((button) => {
  button.addEventListener("click", () => {
    activateTab(button.dataset.tab);
  });
});

activateTab("overview");
loadClients();
