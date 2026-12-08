// ---------- Backend address ----------
const API_URL =
  location.hostname === "127.0.0.1" || location.hostname === "localhost"
    ? "http://127.0.0.1:8000"
    : "https://lost-and-found-hub-ahpx.onrender.com"

// ---------- Items (loaded from the backend) ----------
let items = [];

const categoryIcons = { Electronics: "📱", Accessories: "👜", Books: "📚" };

// Reshape one item from the API into the shape the page uses
function fromApi(apiItem) {
    return {
        id: apiItem.id,
        title: apiItem.title,
        category: apiItem.category,
        status: apiItem.item_type === "lost" ? "Lost" : "Found",
        location: apiItem.location,
        date: new Date(apiItem.event_date).toLocaleDateString("en-IN", {
            day: "numeric", month: "short", timeZone: "UTC"
        }),
        description: apiItem.description,
        contact: apiItem.contact_info,
        icon: categoryIcons[apiItem.category] || "📦"
    };
}

// Ask the backend for all items, then draw them
async function loadItems() {
    try {
        const response = await fetch(API_URL + "/items");
        if (!response.ok) throw new Error("Server replied " + response.status);
        const data = await response.json();
        items = data.map(fromApi);
    } catch (error) {
        console.error("Could not load items:", error);
        items = [];
    }
    renderItems();
}

// ---------- Makes user-typed text safe to insert into HTML ----------
function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// ---------- Grab the elements we need from the page ----------
const itemsContainer = document.getElementById("itemsContainer");
const emptyMessage = document.getElementById("emptyMessage");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const filterButtons = document.querySelectorAll(".filter-btn");

// ---------- App state ----------
let activeCategory = "All";

// ---------- Draw the cards on the page ----------
function renderItems() {
    const query = searchInput.value.trim().toLowerCase();

    const filtered = items.filter(function (item) {
        const matchesCategory = activeCategory === "All" || item.category === activeCategory;
        const matchesSearch =
            item.title.toLowerCase().includes(query) ||
            item.location.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
    });

    itemsContainer.innerHTML = filtered.map(function (item) {
        return `
           <article class="item-card" data-id="${item.id}" tabindex="0">
                <div class="item-top">
                    <span class="item-icon">${item.icon}</span>
                    <span class="badge badge-${item.status.toLowerCase()}">${item.status}</span>
                </div>
                <h3>${escapeHTML(item.title)}</h3>
                <p class="item-meta">📍 ${escapeHTML(item.location)}</p>
                <p class="item-meta">🗓️ ${escapeHTML(item.date)} · ${item.category}</p>
                ${item.contact ? `<p class="item-meta">📞 ${escapeHTML(item.contact)}</p>` : ""}
            </article>
        `;
    }).join("");

    emptyMessage.hidden = filtered.length > 0;
}

// ---------- Filter and search events ----------
filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        filterButtons.forEach(function (b) { b.classList.remove("active"); });
        button.classList.add("active");
        activeCategory = button.dataset.category;
        renderItems();
    });
});

searchInput.addEventListener("input", renderItems);
searchBtn.addEventListener("click", renderItems);

// ---------- First draw when the page loads ----------
loadItems();

// ---------- Report modal ----------
const reportModal = document.getElementById("reportModal");
const reportForm = document.getElementById("reportForm");
const modalTitle = document.getElementById("modalTitle");
const reportStatus = document.getElementById("reportStatus");

function openModal(status) {
    reportStatus.value = status;
    modalTitle.textContent = status === "Lost" ? "Report a lost item" : "Report a found item";
    reportModal.hidden = false;
}

function closeModal() {
    reportModal.hidden = true;
    reportForm.reset();
}

document.getElementById("lostBtn").addEventListener("click", function () { openModal("Lost"); });
document.getElementById("foundBtn").addEventListener("click", function () { openModal("Found"); });
document.querySelector(".nav-btn").addEventListener("click", function () { openModal("Lost"); });
document.getElementById("closeModal").addEventListener("click", closeModal);

// Clicking the dark area outside the box closes the modal
reportModal.addEventListener("click", function (event) {
    if (event.target === reportModal) {
        closeModal();
    }
});

reportForm.addEventListener("submit", async function (event) {
    event.preventDefault(); // stop the browser from reloading the page

    const body = {
        item_type: reportStatus.value.toLowerCase(),
        title: document.getElementById("itemTitle").value.trim(),
        category: document.getElementById("itemCategory").value,
        location: document.getElementById("itemLocation").value.trim(),
        event_date: document.getElementById("itemDate").value,
        description: document.getElementById("itemDescription").value.trim() || null,
        contact_info: document.getElementById("itemContact").value.trim()
    };

    try {
        const response = await fetch(API_URL + "/items", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            alert("Could not save the report. Please check the details and try again.");
            return;
        }

        closeModal();
        await loadItems(); // reload the list from the database
    } catch (error) {
        console.error("Could not save item:", error);
        alert("Could not reach the server. Is the backend running?");
    }
});

// ---------- Details modal ----------
const detailsModal = document.getElementById("detailsModal");

function openDetails(id) {
    const item = items.find(function (i) { return i.id === id; });
    if (!item) return;

    document.getElementById("detailsIcon").textContent = item.icon;
    document.getElementById("detailsTitle").textContent = item.title;
    document.getElementById("detailsCategory").textContent = item.category;
    document.getElementById("detailsLocation").textContent = item.location;
    document.getElementById("detailsDate").textContent = item.date;
    document.getElementById("detailsDescription").textContent =
        item.description || "No description provided.";
    document.getElementById("detailsContact").textContent =
        item.contact || "Not provided";

    const badge = document.getElementById("detailsBadge");
    badge.textContent = item.status;
    badge.className = "badge badge-" + item.status.toLowerCase();

    detailsModal.hidden = false;
}

function closeDetails() {
    detailsModal.hidden = true;
}

// One listener on the container handles every card, including newly added ones
itemsContainer.addEventListener("click", function (event) {
    const card = event.target.closest(".item-card");
    if (card) openDetails(Number(card.dataset.id));
});

itemsContainer.addEventListener("keydown", function (event) {
    if (event.key !== "Enter") return;
    const card = event.target.closest(".item-card");
    if (card) openDetails(Number(card.dataset.id));
});

document.getElementById("closeDetails").addEventListener("click", closeDetails);

detailsModal.addEventListener("click", function (event) {
    if (event.target === detailsModal) closeDetails();
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeDetails();
});

// ---------- Empty state: clear filters ----------
document.getElementById("clearFiltersBtn").addEventListener("click", function () {
    searchInput.value = "";
    activeCategory = "All";
    filterButtons.forEach(function (b) {
        b.classList.toggle("active", b.dataset.category === "All");
    });
    renderItems();
});