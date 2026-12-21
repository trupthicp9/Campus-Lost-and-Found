/* CAMPUS LOST AND FOUND - MEMBER 4 */

// Get HTML elements
const itemsContainer = document.getElementById("itemsContainer");
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const categoryFilter = document.getElementById("categoryFilter");
const clearFilters = document.getElementById("clearFilters");
const resultCount = document.getElementById("resultCount");
const emptyMessage = document.getElementById("emptyMessage");

// Common LocalStorage key
const STORAGE_KEY = "items";

// Read items from LocalStorage
function getItems() {
    try {
        const storedItems = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        return Array.isArray(storedItems) ? storedItems : [];
    } catch (error) {
        console.error("Unable to read saved items:", error);
        return [];
    }
}

// Prevent HTML injection when displaying user-entered text
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// Get the date field from different member formats
function getItemDate(item) {
    return item.date || item.dateLost || item.dateFound || "";
}

// Create an individual item card
function createItemCard(item) {
    const type = String(item.type || "").toLowerCase();
    const isLost = type === "lost";

    const itemName = escapeHTML(item.itemName || "Unnamed Item");
    const category = escapeHTML(item.category || "Other");
    const description = escapeHTML(item.description || "No description provided.");
    const location = escapeHTML(item.location || "Not specified");
    const date = escapeHTML(getItemDate(item) || "Not specified");
    const contact = escapeHTML(item.contact || "Not provided");

    const badgeClass = isLost ? "lost-badge" : "found-badge";
    const badgeText = isLost ? "LOST ITEM" : "FOUND ITEM";

    // Display image only if a valid image value is available
    let imageHTML = "";

    if (item.image && typeof item.image === "string") {
        const safeImage = item.image.trim();

        if (/^(data:image\/(png|jpeg|jpg|webp);base64,|https:\/\/)/i.test(safeImage)) {
            imageHTML = `
                <img
                    class="item-image"
                    src="${escapeHTML(safeImage)}"
                    alt="${itemName}"
                >
            `;
        }
    }

    if (!imageHTML) {
        imageHTML = `<div class="no-image">No Image Available</div>`;
    }

    return `
        <article class="item-card">

            ${imageHTML}

            <div class="item-details">

                <div class="item-top">
                    <span class="item-type ${badgeClass}">
                        ${badgeText}
                    </span>
                </div>

                <h3>${itemName}</h3>

                <p class="category">${category}</p>

                <p class="description">${description}</p>

                <div class="item-info">
                    <p><strong>Location:</strong> ${location}</p>
                    <p><strong>Date:</strong> ${date}</p>
                    <p><strong>Contact:</strong> ${contact}</p>
                </div>

            </div>

        </article>
    `;
}

// Display items
function displayItems(items) {
    itemsContainer.innerHTML = "";

    resultCount.textContent =
        `${items.length} ${items.length === 1 ? "item" : "items"} found`;

    if (items.length === 0) {
        emptyMessage.hidden = false;
        return;
    }

    emptyMessage.hidden = true;

    itemsContainer.innerHTML = items.map(createItemCard).join("");
}

// Search and filter items
function filterItems() {
    const allItems = getItems();

    const searchText = searchInput.value.trim().toLowerCase();
    const selectedType = typeFilter.value;
    const selectedCategory = categoryFilter.value;

    const filteredItems = allItems.filter(function (item) {

        const itemName = String(item.itemName || "").toLowerCase();
        const location = String(item.location || "").toLowerCase();
        const description = String(item.description || "").toLowerCase();

        const itemType = String(item.type || "").toLowerCase();
        const itemCategory = String(item.category || "");

        const matchesSearch =
            itemName.includes(searchText) ||
            location.includes(searchText) ||
            description.includes(searchText);

        const matchesType =
            selectedType === "all" || itemType === selectedType;

        const matchesCategory =
            selectedCategory === "all" ||
            itemCategory.toLowerCase() === selectedCategory.toLowerCase();

        return matchesSearch && matchesType && matchesCategory;
    });

    displayItems(filteredItems);
}

// Search when the user types
searchInput.addEventListener("input", filterItems);

// Filter by Lost or Found
typeFilter.addEventListener("change", filterItems);

// Filter by category
categoryFilter.addEventListener("change", filterItems);

// Clear all filters
clearFilters.addEventListener("click", function () {
    searchInput.value = "";
    typeFilter.value = "all";
    categoryFilter.value = "all";

    filterItems();
});

// Initial display
filterItems();

// Refresh the page display when another tab changes LocalStorage
window.addEventListener("storage", function (event) {
    if (event.key === STORAGE_KEY || event.key === null) {
        filterItems();
    }
});