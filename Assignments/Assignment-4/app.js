const requestForm = document.querySelector("#request-form");
const requestList = document.querySelector("#request-list");
const requestCount = document.querySelector("#request-count");
const formTitle = document.querySelector("#form-title");
const formMessage = document.querySelector("#form-message");
const submitButton = document.querySelector("#submit-button");
const cancelEditButton = document.querySelector("#cancel-edit");
let editingId = null;

function setMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.classList.toggle("is-error", isError);
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers }
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Something went wrong. Please try again.");
  }
  return response.status === 204 ? null : response.json();
}

function createRequestItem(request) {
  const item = document.createElement("article");
  item.className = "request-item";

  const number = document.createElement("span");
  number.className = "request-number";
  number.textContent = `#${String(request.id).padStart(3, "0")}`;

  const content = document.createElement("div");
  content.className = "request-content";
  const heading = document.createElement("div");
  heading.className = "request-title-row";
  const title = document.createElement("h3");
  title.textContent = request.category;
  const priority = document.createElement("span");
  priority.className = `priority priority-${request.priority.toLowerCase()}`;
  priority.textContent = request.priority;
  heading.append(title, priority);

  const description = document.createElement("p");
  description.className = "request-description";
  description.textContent = request.description;
  const metadata = document.createElement("p");
  metadata.className = "request-meta";
  const date = request.createdAt ? new Date(request.createdAt).toLocaleDateString(undefined, {
    year: "numeric", month: "short", day: "numeric"
  }) : "Date unavailable";
  metadata.textContent = `${request.studentName} · ${request.email} · ${date}`;
  content.append(heading, description, metadata);

  const actions = document.createElement("div");
  actions.className = "request-actions";
  const editButton = document.createElement("button");
  editButton.className = "text-button";
  editButton.type = "button";
  editButton.dataset.action = "edit";
  editButton.dataset.id = request.id;
  editButton.textContent = "Edit";
  const deleteButton = document.createElement("button");
  deleteButton.className = "text-button text-button-danger";
  deleteButton.type = "button";
  deleteButton.dataset.action = "delete";
  deleteButton.dataset.id = request.id;
  deleteButton.textContent = "Delete";
  actions.append(editButton, deleteButton);

  item.append(number, content, actions);
  return item;
}

async function loadRequests() {
  requestList.replaceChildren();
  try {
    const requests = await apiRequest("/api/requests");
    requestCount.textContent = requests.length;
    if (!requests.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No requests yet. Yours can be the first.";
      requestList.append(empty);
      return;
    }
    requestList.append(...requests.map(createRequestItem));
  } catch (error) {
    const empty = document.createElement("p");
    empty.className = "empty-state is-error";
    empty.textContent = error.message;
    requestList.append(empty);
  }
}

function resetForm() {
  editingId = null;
  requestForm.reset();
  formTitle.textContent = "Submit a Request";
  submitButton.textContent = "Submit Request";
  cancelEditButton.hidden = true;
  setMessage("");
}

requestForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const request = Object.fromEntries(new FormData(requestForm));
  const isEditing = editingId !== null;
  submitButton.disabled = true;
  setMessage(isEditing ? "Saving your changes…" : "Sending your request…");
  try {
    await apiRequest(isEditing ? `/api/requests/${editingId}` : "/api/requests", {
      method: isEditing ? "PUT" : "POST",
      body: JSON.stringify(request)
    });
    resetForm();
    setMessage(isEditing ? "Your changes have been saved." : "Your request has been sent.");
    await loadRequests();
  } catch (error) {
    setMessage(error.message, true);
  } finally {
    submitButton.disabled = false;
  }
});

cancelEditButton.addEventListener("click", resetForm);

requestList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;

  try {
    if (action === "edit") {
      const request = await apiRequest(`/api/requests/${id}`);
      for (const [field, value] of Object.entries(request)) {
        if (requestForm.elements[field]) requestForm.elements[field].value = value;
      }
      editingId = request.id;
      formTitle.textContent = "Update your request";
      submitButton.textContent = "Save Changes";
      cancelEditButton.hidden = false;
      setMessage("Editing request #" + String(request.id).padStart(3, "0"));
      requestForm.scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (action === "delete") {
      await apiRequest(`/api/requests/${id}`, { method: "DELETE" });
      if (editingId === Number(id)) resetForm();
      await loadRequests();
    }
  } catch (error) {
    setMessage(error.message, true);
  }
});

loadRequests();