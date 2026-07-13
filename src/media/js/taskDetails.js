console.log("taskDetails.js loaded");

alert("JS Loaded");
const vscode = acquireVsCodeApi();

const task = window.erpTask;

const statuses = [
  "Open",
  "Working",
  "Pending Review",
  "Completed",
  "Cancelled",
];

function getPriorityClass(priority) {
  if (!priority) return "low";

  const value = priority.toLowerCase();

  if (value.includes("high")) return "high";

  if (value.includes("medium")) return "medium";

  return "low";
}

const priorityClass = getPriorityClass(task.priority);

document.getElementById("app").innerHTML = `
<div class="container">

    <div class="header">

        <div class="task-id">
            📋 ${task.name}
        </div>

        <div class="title">
            ${task.subject}
        </div>

        <div class="badges">

            <span class="badge ${priorityClass}">
                ${task.priority || "Not Set"}
            </span>

            <span class="badge status">
                ${task.status}
            </span>

            <span class="badge">
                📁 ${task.project || "No Project"}
            </span>

        </div>

    </div>

    <div class="card">

        <div class="section-title">
            Task Information
        </div>

        <div class="grid">

            <div class="info">
                <div class="label">📅 Due Date</div>
                <div class="value">
                    ${task.exp_end_date || "-"}
                </div>
            </div>

            <div class="info">
                <div class="label">🚀 Project</div>
                <div class="value">
                    ${task.project || "-"}
                </div>
            </div>

            <div class="info">
                <div class="label">⚡ Priority</div>
                <div class="value">
                    ${task.priority || "-"}
                </div>
            </div>

            <div class="info">
                <div class="label">📌 Current Status</div>
                <div class="value">
                    ${task.status}
                </div>
            </div>

        </div>

    </div>

    <div class="card">

        <div class="section-title">
            Description
        </div>

        <div class="description">
            ${task.description || "<i>No description available.</i>"}
        </div>

    </div>

    <div class="card">

        <div class="section-title">
            Update Task Status
        </div>

        <div class="action">

            <select id="status">

                ${statuses
                  ?.map(
                    (status) => `
                    <option
                        value="${status}"
                        ${status === task.status ? "selected" : ""}
                    >
                        ${status}
                    </option>
                `,
                  )
                  .join("")}

            </select>

            <button id="save">
                💾 Save Changes
            </button>

        </div>

    </div>

    <div class="footer">
        Powered By <b>Plushvie</b>
    </div>

</div>
`;

const saveButton = document.getElementById("save");

saveButton.addEventListener("click", () => {
  saveButton.disabled = true;
  saveButton.innerHTML = "⏳ Saving...";

  vscode.postMessage({
    command: "updateStatus",

    task: task.name,

    status: document.getElementById("status").value,
  });
});

window.addEventListener("message", (event) => {
  const message = event.data;

  switch (message.command) {
    case "saved":
      saveButton.disabled = false;
      saveButton.innerHTML = "✅ Saved";

      setTimeout(() => {
        saveButton.innerHTML = "💾 Save Changes";
      }, 1500);

      break;

    case "error":
      saveButton.disabled = false;
      saveButton.innerHTML = "💾 Save Changes";

      alert(message.message);

      break;
  }
});
