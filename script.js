
"use strict";

/* TrialCulprit experiment intelligence prototype.
   Records are stored in this browser only.
*/

const demo = [
    {
        id: 1,
        title: "Polymer conductivity optimization",
        hypothesis: "Increasing dopant concentration will improve conductivity without compromising film stability.",
        status: "Failed",
        culprit: "Wrong Concentration",
        parameters: ["Dopant 8%", "Anneal 120°C", "Film thickness 40μm"],
        details: "The dopant concentration exceeded the stable range. Crystallization appeared after annealing and conductivity dropped across repeated measurements.",
        next: "Run a concentration sweep from 2–6% and verify film uniformity before annealing.",
        domain: "Chemistry / Materials",
        visibility: "private",
        date: "2026-12-18",
        project: "Polymer conductivity",
        attempt: 4
    },
    {
        id: 2,
        title: "PCR yield under low-cycle conditions",
        hypothesis: "A reduced cycle count can preserve specificity while delivering sufficient yield.",
        status: "Partial Success",
        culprit: "Thermal Instability",
        parameters: ["Cycle count 26", "Annealing 58°C", "Master mix lot B"],
        details: "Yield improved, but the temperature ramp varied between wells. Replicate consistency was lower than expected.",
        next: "Calibrate the thermal block and repeat with a fixed ramp profile.",
        domain: "Biology / PCR",
        visibility: "private",
        date: "2026-12-17",
        project: "PCR yield study",
        attempt: 3
    },
    {
        id: 3,
        title: "Sensor calibration drift test",
        hypothesis: "A two-point calibration will reduce baseline drift across extended runs.",
        status: "Breakthrough",
        culprit: "Equipment Drift",
        parameters: ["Two-point calibration", "Ambient 22°C", "Run duration 6h"],
        details: "Initial drift was traced to an aging reference module. Replacing the reference and recalibrating reduced the observed offset.",
        next: "Document the reference module replacement interval and validate monthly.",
        domain: "Physics / Hardware",
        visibility: "public",
        date: "2026-12-16",
        project: "Sensor reliability",
        attempt: 5
    },
    {
        id: 4,
        title: "Image classifier generalization",
        hypothesis: "Augmentation and regularization will improve performance on unseen samples.",
        status: "Failed",
        culprit: "Overfitting",
        parameters: ["Dataset v2", "Dropout 0.15", "Learning rate 0.001"],
        details: "Validation loss increased while training accuracy continued to improve. The training set lacked meaningful variation across collection conditions.",
        next: "Expand the validation split by acquisition site and audit data leakage before tuning.",
        domain: "Data Science / ML",
        visibility: "public",
        date: "2026-12-15",
        project: "Classifier generalization",
        attempt: 2
    },
    {
        id: 5,
        title: "Catalyst reaction stability",
        hypothesis: "A lower reaction temperature will extend catalyst stability.",
        status: "Inconclusive",
        culprit: "Parameter Mismatch",
        parameters: ["Temperature 65°C", "Solvent ratio 1:3", "Duration 90min"],
        details: "Results varied by solvent batch and the control conditions were not fully matched, making the temperature effect unclear.",
        next: "Repeat using one solvent lot and a matched control with recorded purity.",
        domain: "Chemistry / Materials",
        visibility: "private",
        date: "2026-12-14",
        project: "Catalyst stability",
        attempt: 2
    },
    {
        id: 6,
        title: "Microcontroller power draw",
        hypothesis: "A revised sleep-state configuration will lower average power consumption.",
        status: "Failed",
        culprit: "Equipment Drift",
        parameters: ["Sleep mode deep", "Clock 16MHz", "Firmware 1.8.2"],
        details: "Power readings fluctuated because the measurement rig had an unstable ground connection. Firmware changes could not be isolated from the measurement noise.",
        next: "Repair the ground connection, verify with a known load, then rerun the baseline.",
        domain: "Physics / Hardware",
        visibility: "private",
        date: "2026-12-12",
        project: "Low-power controller",
        attempt: 3
    }
];

const STORAGE_KEY = "trialculprit-records";

let records = loadRecords();
let currentWorkspace = "private";
let currentStatus = "all";

/* Safely load local browser data */

function loadRecords() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {
                return parsed;
            }
        }
    } catch (error) {
        console.warn("Browser storage could not be read.", error);
    }

    return demo.map(record => ({ ...record }));
}

/* Save records locally */

function saveRecords() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
        return true;
    } catch (error) {
        console.warn("Browser storage could not save records.", error);
        return false;
    }
}

/* Status CSS class */

function statusClass(status) {
    if (status === "Failed") return "failed";
    if (status === "Partial Success") return "partial";
    if (status === "Breakthrough") return "breakthrough";

    return "inconclusive";
}

/* Escape user-entered text before adding it to HTML */

function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}

/* Search and filter */

function filtered() {
    const query = document.getElementById("search").value.toLowerCase().trim();
    const culprit = document.getElementById("culprit-filter").value;

    let list = records.filter(record => {
        const workspaceMatch =
            currentWorkspace === "public"
                ? record.visibility === "public"
                : true;

        const statusMatch =
            currentStatus === "all" ||
            record.status === currentStatus;

        const culpritMatch =
            culprit === "all" ||
            record.culprit === culprit;

        const searchableText = [
            record.title,
            record.hypothesis,
            record.culprit,
            record.details,
            record.next,
            record.domain,
            ...(record.parameters || [])
        ].join(" ").toLowerCase();

        const searchMatch =
            !query || searchableText.includes(query);

        return workspaceMatch && statusMatch && culpritMatch && searchMatch;
    });

    const sort = document.getElementById("sort").value;

    if (sort === "oldest") {
        list.sort((a, b) => a.date.localeCompare(b.date));
    } else if (sort === "title") {
        list.sort((a, b) => a.title.localeCompare(b.title));
    } else {
        list.sort((a, b) => b.date.localeCompare(a.date));
    }

    return list;
}

/* Dashboard rendering */

function render() {
    const all = records.filter(record =>
        currentWorkspace === "public"
            ? record.visibility === "public"
            : true
    );

    const list = filtered();

    document.getElementById("total").textContent = all.length;

    document.getElementById("failed").textContent =
        all.filter(record => record.status === "Failed").length;

    document.getElementById("breakthrough").textContent =
        all.filter(record => record.status === "Breakthrough").length;

    document.getElementById("projects").textContent =
        new Set(all.map(record => record.project || record.title)).size;

    document.getElementById("count").textContent = list.length + " runs";

    document.getElementById("workspace-label").textContent =
      currentWorkspace === "public"
         ? "Demo public view (local only)"
         : "Local workspace (this browser only)";

    document.getElementById("workspace-select").value = currentWorkspace;

    /* Project progress */

    const projects = {};

    all.forEach(record => {
        const project = record.project || record.title;
        projects[project] = (projects[project] || 0) + 1;
    });

    const projectHTML = Object.entries(projects)
        .slice(0, 4)
        .map(([name, count], index) => {
            const percent = Math.min(96, 22 + count * 17);
            const icons = ["⌘", "◉", "⌁", "◫"];

            return `
                <div class="project-progress">
                    <div class="project-mark">
                        ${icons[index % 4]}
                    </div>

                    <div class="project-info">
                        <strong>${esc(name)}</strong>

                        <small>
                            ${count} logged attempt${count === 1 ? "" : "s"}
                            · Active research
                        </small>

                        <div class="progress">
                            <span style="width:${percent}%"></span>
                        </div>
                    </div>

                    <div class="project-percent">
                        ${percent}%
                    </div>
                </div>
            `;
        }).join("");

    document.getElementById("project-list").innerHTML =
        projectHTML ||
        '<div class="empty">No projects yet. Log your first experiment to start a ledger.</div>';

    /* Failure breakdown */

    const causes = {};

    all.filter(record => record.status !== "Breakthrough")
        .forEach(record => {
            causes[record.culprit] = (causes[record.culprit] || 0) + 1;
        });

    const max = Math.max(1, ...Object.values(causes));

    const breakdownHTML = Object.entries(causes)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([cause, count]) => `
            <div class="break-row">
                <span>${esc(cause)}</span>

                <div class="bar">
                    <span style="width:${count / max * 100}%"></span>
                </div>

                <b>${count}</b>
            </div>
        `).join("");

    document.getElementById("breakdown").innerHTML =
        breakdownHTML ||
        '<small style="color:#8a96a8">No failure categories yet.</small>';

    /* Experiment cards */

    const cardsHTML = list.map(record => `
        <article class="experiment" onclick="openDetail(${Number(record.id)})">
            <div class="card-top">
                <span class="badge ${statusClass(record.status)}">
                    ${esc(record.status)}
                </span>

                <span class="card-date">
                    ${esc(record.date)} · Attempt #${record.attempt || 1}
                </span>
            </div>

            <h3>${esc(record.title)}</h3>

            <p class="hypothesis">
                ${esc(record.hypothesis)}
            </p>

            <div class="culprit">
                <label>Identified culprit</label>
                <strong>⚑ &nbsp;${esc(record.culprit)}</strong>
            </div>

            <div class="tags">
                ${(record.parameters || []).slice(0, 3).map(parameter => `
                    <span class="tag">${esc(parameter)}</span>
                `).join("")}
            </div>

            <div class="card-bottom">
                <span>⌘ &nbsp;<b>${esc(record.domain)}</b></span>
                <span class="next-step">View run details ↗</span>
            </div>
        </article>
    `).join("");

    document.getElementById("cards").innerHTML =
        cardsHTML ||
        `<div class="empty">
            <strong>No matching experiments</strong>
            <p style="margin:8px 0 0">
                Try a different search or log a new experiment
                to build your lab's memory.
            </p>
        </div>`;
}

/* Status filter */

function statusFilter(status) {
    currentStatus = status;

    document.querySelectorAll("[data-status]").forEach(button => {
        button.classList.toggle("active", button.dataset.status === status);
    });

    render();
}

/* Workspace switch */

function setWorkspace(workspace) {
    currentWorkspace = workspace;
    render();

    document.getElementById("crumb").textContent =
        workspace === "public" ? "Public findings" : "Overview";
}

/* Reset search and filters */

function resetFilters() {
    document.getElementById("search").value = "";
    document.getElementById("culprit-filter").value = "all";

    currentStatus = "all";

    document.querySelectorAll("[data-status]").forEach(button => {
        button.classList.toggle("active", button.dataset.status === "all");
    });

    render();
}

/* Search focus */

function focusSearch() {
    document.getElementById("search-panel").scrollIntoView({
        behavior: "smooth"
    });

    document.getElementById("search").focus();
}

/* Sidebar navigation */

function showSection(section, element) {
    document.querySelectorAll(".nav button").forEach(button => {
        button.classList.remove("active");
    });

    element.classList.add("active");

    document.getElementById("crumb").textContent =
        element.innerText.trim();

    if (section === "ledger") {
        document.getElementById("ledger").scrollIntoView({
            behavior: "smooth"
        });
    } else if (section === "analytics" || section === "projects") {
        document.querySelector(".lower-grid").scrollIntoView({
            behavior: "smooth"
        });
    } else {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }
}

/* Experiment modal */

function openModal() {
    document.getElementById("modal-bg").classList.add("show");
}

function closeModal() {
    document.getElementById("modal-bg").classList.remove("show");
}

/* Save new experiment */

document.getElementById("experiment-form").addEventListener("submit", function(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const title = formData.get("title");

    const record = {
        id: Date.now(),
        title: title,
        hypothesis: formData.get("hypothesis"),
        status: formData.get("status"),
        culprit: formData.get("culprit"),

        parameters: formData.get("parameters")
            .split(",")
            .map(value => value.trim())
            .filter(Boolean),

        details: formData.get("details"),
        next: formData.get("next"),
        domain: formData.get("domain"),
        visibility: formData.get("visibility"),
        date: new Date().toISOString().slice(0, 10),
        project: title,
        attempt: 1,
        attachment: formData.get("attachment")
    };

    records.unshift(record);

    const stored = saveRecords();

    event.target.reset();
    closeModal();

    currentWorkspace = record.visibility;
    render();

    if (stored) {
        toast("Experiment saved successfully.");
    } else {
        toast("Record added, but browser storage is unavailable.");
    }
});

/* Experiment detail popup */

function openDetail(id) {
    const record = records.find(item => item.id === id);

    if (!record) return;

    document.getElementById("detail-title").textContent = record.title;

    const projectRecords = records
        .filter(item =>
            (item.project || item.title) === (record.project || record.title)
        )
        .sort((a, b) => a.date.localeCompare(b.date));

    const detailHTML = `
        <div class="detail-meta">
            <span class="badge ${statusClass(record.status)}">
                ${esc(record.status)}
            </span>

            <span class="tag">${esc(record.domain)}</span>
            <span class="tag">${esc(record.date)}</span>

            <span class="tag">
                Attempt #${record.attempt || 1}
            </span>
        </div>

        <div class="detail-section">
            <h3>Hypothesis</h3>
            <p>${esc(record.hypothesis)}</p>
        </div>

        <div class="detail-section">
            <h3>The culprit · ${esc(record.culprit)}</h3>
            <p>${esc(record.details)}</p>
        </div>

        <div class="detail-section">
            <h3>Parameters & variables tested</h3>

            <div class="tags">
                ${(record.parameters || []).map(parameter => `
                    <span class="tag">${esc(parameter)}</span>
                `).join("")}
            </div>
        </div>

        <div class="detail-section">
            <h3>Recommended next step</h3>
            <p>${esc(record.next)}</p>
        </div>

        <div class="detail-section">
            <h3>Experiment lineage</h3>

            <div class="timeline">
                ${projectRecords.map((item, index) => `
                    <div class="timeline-step">
                        <strong>Attempt #${index + 1}</strong>

                        <span class="badge ${statusClass(item.status)}">
                            ${esc(item.status)}
                        </span>

                        <div style="margin-top:6px;color:#8b97a8">
                            ${esc(item.date)}
                        </div>
                    </div>

                    ${index < projectRecords.length - 1
                        ? '<span class="arrow">→</span>'
                        : ''
                    }
                `).join("")}
            </div>
        </div>

        ${record.attachment ? `
            <div class="detail-section">
                <h3>Attachment reference</h3>
                <p>${esc(record.attachment)}</p>
            </div>
        ` : ""}
    `;

    document.getElementById("detail-body").innerHTML = detailHTML;
    document.getElementById("detail-bg").classList.add("show");
}

/* Close experiment details */

function closeDetail() {
    document.getElementById("detail-bg").classList.remove("show");
}

/* Notification */

function toast(message) {
    const notification = document.getElementById("toast");

    notification.textContent = message;
    notification.classList.add("show");

    setTimeout(() => {
        notification.classList.remove("show");
    }, 2600);
}

/* Initialize */

render();
