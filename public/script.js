const form = document.getElementById("calendar-form");
const generateBtn = document.getElementById("generate-btn");
const regenerateBtn = document.getElementById("regenerate-btn");
const status = document.getElementById("status");
const resultContainer = document.getElementById("result-container");
const initialPlaceholder = document.getElementById("initial-placeholder");
const calendarBody = document.getElementById("calendar-body");
const copyJsonBtn = document.getElementById("copy-json-btn");

let lastPayload = null;
let lastCalendarData = null;

const setLoading = (isLoading) => {
    generateBtn.disabled = isLoading;
    regenerateBtn.disabled = isLoading || !lastPayload;
    status.textContent = isLoading ? "Strategizing your 30-day plan..." : "";
    if (isLoading) {
        resultContainer.style.opacity = "0.5";
    } else {
        resultContainer.style.opacity = "1";
    }
};

const getPayload = () => {
    return {
        niche: document.getElementById("niche").value.trim(),
        frequency: document.getElementById("frequency").value,
        platforms: document.getElementById("platforms").value.trim(),
        goal: document.getElementById("goal").value,
        language: document.getElementById("language").value.trim() || "English"
    };
};

const displayCalendar = (calendar) => {
    initialPlaceholder.style.display = "none";
    resultContainer.style.display = "block";

    calendarBody.innerHTML = '';

    calendar.forEach(item => {
        const row = document.createElement('tr');

        row.innerHTML = `
            <td class="day-cell">${item.day}</td>
            <td><strong>${item.topic}</strong></td>
            <td>${item.idea}</td>
            <td><span class="format-badge">${item.format}</span></td>
        `;

        calendarBody.appendChild(row);
    });
};

const generateCalendar = async (payload) => {
    setLoading(true);
    try {
        const response = await fetch("/content-calendar-generator/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong.");
        }

        lastCalendarData = data.calendar;
        displayCalendar(data.calendar);
        regenerateBtn.disabled = false;
        status.textContent = "Calendar generated successfully!";
    } catch (error) {
        status.textContent = error.message;
        status.style.color = "red";
    } finally {
        setLoading(false);
    }
};

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const payload = getPayload();
    if (!payload.niche || !payload.platforms) {
        status.textContent = "Niche and Platforms are required.";
        status.style.color = "red";
        return;
    }
    status.style.color = "inherit";
    lastPayload = payload;
    generateCalendar(payload);
});

regenerateBtn.addEventListener("click", () => {
    if (!lastPayload) return;
    generateCalendar(lastPayload);
});

copyJsonBtn.addEventListener("click", async () => {
    if (!lastCalendarData) return;
    try {
        await navigator.clipboard.writeText(JSON.stringify(lastCalendarData, null, 2));
        const originalText = copyJsonBtn.textContent;
        copyJsonBtn.textContent = "Copied!";
        copyJsonBtn.style.background = "#d4edda";
        setTimeout(() => {
            copyJsonBtn.textContent = originalText;
            copyJsonBtn.style.background = "";
        }, 1500);
    } catch (err) {
        console.error('Failed to copy JSON: ', err);
    }
});
