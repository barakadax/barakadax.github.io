'use strict';

const STATUS_VALUES = ["completed", "university-project", "work-in-progress", "dropped", "educational"];

const filterState = Object.create(null);
filterState.selectedCategories = new Set();
filterState.selectedTags = new Set();
filterState.selectedStatuses = new Set();
filterState.searchQuery = "";

const DISPLAY_LABELS = new Map([
    ["CLang", "C"],
    ["JavaScript", "JS/TS"],
    ["JavaLang", "Java"]
]);

Object.defineProperty(filterState, 'applyFilters', {
    writable: false,
    value: function () {
        const projects = document.getElementsByClassName("projectsRow");
        const hasCategories = filterState.selectedCategories.size > 0;
        const hasTags = filterState.selectedTags.size > 0;
        const hasStatuses = filterState.selectedStatuses.size > 0;
        const searchVal = (filterState.searchQuery || "").trim().toLowerCase();

        let visibleCount = 0;
        Array.from(projects).forEach(projectCard => {
            const cardClasses = projectCard.classList;

            const matchesCategory = !hasCategories ||
                Array.from(cardClasses).some(c => filterState.selectedCategories.has(c));
            const matchesTag = !hasTags ||
                Array.from(cardClasses).some(t => filterState.selectedTags.has(t));
            const matchesStatus = !hasStatuses ||
                Array.from(cardClasses).some(s => filterState.selectedStatuses.has(s));

            const titleElement = projectCard._titleEl || (projectCard._titleEl = projectCard.querySelector(".projTitle"));
            const descElement = projectCard._descEl || (projectCard._descEl = projectCard.querySelector(".projDescription"));

            const name = projectCard._projectName || (titleElement ? (titleElement.dataset.name || titleElement.textContent) : "");
            const desc = projectCard._projectDesc || (descElement ? descElement.textContent : "");

            const matchesSearch = !searchVal ||
                name.toLowerCase().includes(searchVal) ||
                desc.toLowerCase().includes(searchVal);

            if (matchesCategory && matchesTag && matchesStatus && matchesSearch) {
                visibleCount++;
                if (projectCard.style.display !== "") {
                    projectCard.style.display = "";
                }
                const titleElement = projectCard._titleEl || (projectCard._titleEl = projectCard.querySelector(".projTitle"));
                if (titleElement) {
                    const newTitle = hasCategories
                        ? titleElement.dataset.name
                        : titleElement.dataset.fullTitle;
                    if (titleElement.textContent !== newTitle) {
                        titleElement.textContent = newTitle;
                    }
                }
                const tagsElement = projectCard._tagsEl || (projectCard._tagsEl = projectCard.querySelector(".projTags"));
                if (tagsElement) {
                    const newDisplay = hasTags ? "none" : "";
                    if (tagsElement.style.display !== newDisplay) {
                        tagsElement.style.display = newDisplay;
                    }
                }
            } else {
                if (projectCard.style.display !== "none") {
                    projectCard.style.display = "none";
                }
            }
        });

        const container = document.getElementById("projectsGrid");
        if (container) {
            let noProjectsMsg = container.querySelector(".noProjects");
            if (visibleCount === 0 && projects.length > 0) {
                if (!noProjectsMsg) {
                    noProjectsMsg = document.createElement("div");
                    noProjectsMsg.className = "noProjects";
                    noProjectsMsg.textContent = "No matching projects found.";
                    container.appendChild(noProjectsMsg);
                }
                noProjectsMsg.style.display = "";
            } else if (noProjectsMsg) {
                noProjectsMsg.style.display = "none";
            }
        }
    }
});

Object.defineProperty(filterState, 'appendFilterCheckbox', {
    writable: false,
    value: function (id, label, container, isTag = false) {
        const wrapper = document.createElement("label");
        wrapper.className = "filterOption noSelect";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.id = id;
        checkbox.value = id;

        checkbox.addEventListener("change", (e) => {
            const set = isTag ? filterState.selectedTags : filterState.selectedCategories;
            if (e.target.checked) {
                set.add(id);
            } else {
                set.delete(id);
            }
            requestAnimationFrame(() => {
                filterState.applyFilters();
            });
        });

        wrapper.appendChild(checkbox);
        wrapper.appendChild(document.createTextNode(label));
        container.appendChild(wrapper);
    }
});

Object.defineProperty(filterState, 'appendStatusCheckbox', {
    writable: false,
    value: function (id, label, container) {
        const wrapper = document.createElement("label");
        wrapper.className = "filterOption noSelect";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.id = id;
        checkbox.value = id;

        checkbox.addEventListener("change", (e) => {
            if (e.target.checked) {
                filterState.selectedStatuses.add(id);
            } else {
                filterState.selectedStatuses.delete(id);
            }
            requestAnimationFrame(() => {
                filterState.applyFilters();
            });
        });

        wrapper.appendChild(checkbox);
        wrapper.appendChild(document.createTextNode(label));
        container.appendChild(wrapper);
    }
});

Object.defineProperty(filterState, 'initFilterToggle', {
    writable: false,
    value: function (filterToggle, filterMenu) {
        filterToggle.addEventListener("click", () => {
            filterMenu.classList.toggle("hidden");
            filterToggle.classList.toggle("active");
        });
    }
});

Object.defineProperty(filterState, 'initFilterSearches', {
    writable: false,
    value: function () {
        document.querySelectorAll(".filterSearch").forEach(input => {
            input.addEventListener("input", () => {
                const query = input.value.trim().toLowerCase();
                const column = input.closest(".filterColumn");
                column.querySelectorAll(".filterOption").forEach(opt => {
                    const text = opt.textContent.trim().toLowerCase();
                    opt.style.display = text.includes(query) ? "" : "none";
                });
            });
        });
    }
});

Object.defineProperty(filterState, 'initProjectSearch', {
    writable: false,
    value: function () {
        const searchInput = document.getElementById("projectSearch");
        if (!searchInput || searchInput._initialized) return;
        searchInput._initialized = true;

        searchInput.addEventListener("input", () => {
            filterState.searchQuery = searchInput.value;
            requestAnimationFrame(() => {
                filterState.applyFilters();
            });
        });
    }
});

function setProjectButton(categories = [], tags = []) {
    const categoryContainer = document.getElementById("categoryFilter");
    const statusContainer = document.getElementById("statusFilter");
    const tagContainer = document.getElementById("tagFilter");
    const filterToggle = document.getElementById("filterToggle");
    const filterMenu = document.getElementById("filterMenu");

    categoryContainer.innerHTML = "";
    statusContainer.innerHTML = "";
    tagContainer.innerHTML = "";

    filterState.initFilterToggle(filterToggle, filterMenu);

    document.querySelectorAll(".filterColumn h3").forEach(h3 => {
        h3.addEventListener("click", () => {
            h3.closest(".filterColumn").classList.toggle("filterColumn--open");
        });
    });

    const uniqueCategories = [...new Set(categories)].filter(c => c !== "projectsRow" && c !== "TypeScript" && c !== "ALL");
    uniqueCategories.forEach(category => {
        if (category) filterState.appendFilterCheckbox(category, DISPLAY_LABELS.get(category) || category, categoryContainer);
    });

    STATUS_VALUES.forEach(status => {
        filterState.appendStatusCheckbox(status, status, statusContainer);
    });

    const uniqueTags = [...new Set(tags)].filter(t => t !== "ALL" && !STATUS_VALUES.includes(t));
    uniqueTags.forEach(tag => {
        if (tag) filterState.appendFilterCheckbox(tag, tag, tagContainer, true);
    });

    filterState.initFilterSearches();
    filterState.initProjectSearch();

    if (filterState.searchQuery) {
        filterState.applyFilters();
    }
}

filterState.initProjectSearch();
