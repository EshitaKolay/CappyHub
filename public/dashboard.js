/* =========================================================
   CAPPYHUB — DASHBOARD JAVASCRIPT
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    const userNameElement = document.getElementById("userName");
    const resourceList = document.getElementById("resourcePreviewList");
    const recentNotesList = document.getElementById("recentNotesList");

    /* =====================================================
       1. LOAD USER NAME
       ===================================================== */

    async function loadUserName() {

        if (!userNameElement) {
            return;
        }

        try {

            const response =
                await fetch(
                    "/api/profile",
                    {
                        credentials: "include"
                    }
                );

            if (response.status === 401) {
                window.location.href = "/login.html";
                return;
            }

            if (!response.ok) {
                throw new Error("Could not load profile.");
            }

            const data =
                await response.json();

            const username =
                data.user &&
                data.user.username;

            if (username) {
                userNameElement.textContent =
                    username;
            }

        } catch (error) {

            console.error(
                "Dashboard user error:",
                error
            );

            const savedName =
                localStorage.getItem("cappyhub_user_name");

            if (savedName) {
                userNameElement.textContent =
                    savedName;
            }
        }
    }

    /* =====================================================
       2. LOAD POPULAR RESOURCES
       ===================================================== */

    async function loadResources() {

        if (!resourceList) {
            return;
        }

        try {

            const response = await fetch("/api/resources");

            if (!response.ok) {
                throw new Error("Could not load resources.");
            }

            const data = await response.json();

            const resources =
                Array.isArray(data.resources)
                    ? data.resources
                    : [];

            if (resources.length === 0) {
                showResourceFallback();
                return;
            }

            /*
             * Show only the first four resources on the
             * dashboard.
             */

            const previewResources = resources.slice(0, 4);

            resourceList.innerHTML = "";

            previewResources.forEach(resource => {

                const resourceLink = document.createElement("a");

                resourceLink.href = "/resources";

                resourceLink.className = "resource-preview";

                const icon = getResourceIcon(resource.category);

                const name =
                    resource.name ||
                    "Untitled Resource";

                const category =
                    resource.category ||
                    "Study Resource";

                resourceLink.innerHTML = `
                    <div class="resource-icon">
                        <i class="${icon}"></i>
                    </div>

                    <div class="resource-info">
                        <h3>${escapeHTML(name)}</h3>
                        <span>${escapeHTML(category)}</span>
                    </div>

                    <i class="fa-solid fa-chevron-right"></i>
                `;

                resourceList.appendChild(resourceLink);
            });

        } catch (error) {

            console.error(
                "Dashboard resource error:",
                error
            );

            /*
             * Keep the original HTML resources visible
             * if the API cannot be reached.
             */
        }
    }


    /* =====================================================
       3. RESOURCE ICONS
       ===================================================== */

    function getResourceIcon(category) {

        if (!category) {
            return "fa-solid fa-book";
        }

        const value = category.toLowerCase();

        if (
            value.includes("java")
        ) {
            return "fa-brands fa-java";
        }

        if (
            value.includes("javascript") ||
            value.includes("js")
        ) {
            return "fa-brands fa-js";
        }

        if (
            value.includes("python")
        ) {
            return "fa-brands fa-python";
        }

        if (
            value.includes("database") ||
            value.includes("sql")
        ) {
            return "fa-solid fa-database";
        }

        if (
            value.includes("web") ||
            value.includes("development")
        ) {
            return "fa-solid fa-code";
        }

        if (
            value.includes("machine learning") ||
            value.includes("artificial intelligence") ||
            value.includes("ai")
        ) {
            return "fa-solid fa-robot";
        }

        if (
            value.includes("design")
        ) {
            return "fa-solid fa-pen-ruler";
        }

        if (
            value.includes("math")
        ) {
            return "fa-solid fa-calculator";
        }

        if (
            value.includes("science")
        ) {
            return "fa-solid fa-flask";
        }

        if (
            value.includes("book")
        ) {
            return "fa-solid fa-book-open";
        }

        return "fa-solid fa-book";
    }


    /* =====================================================
       4. RESOURCE FALLBACK
       ===================================================== */

    function showResourceFallback() {

        if (!resourceList) {
            return;
        }

        resourceList.innerHTML = `
            <a
                href="/resources"
                class="resource-preview"
            >
                <div class="resource-icon">
                    <i class="fa-solid fa-book-open"></i>
                </div>

                <div class="resource-info">
                    <h3>Explore Resources</h3>
                    <span>Study Materials</span>
                </div>

                <i class="fa-solid fa-chevron-right"></i>
            </a>
        `;
    }


    /* =====================================================
       5. LOAD RECENT NOTES
       ===================================================== */

    async function loadRecentNotes() {

        if (!recentNotesList) {
            return;
        }

        try {

            const response =
                await fetch(
                    "/api/notes",
                    {
                        credentials: "include"
                    }
                );

            if (response.status === 401) {
                window.location.href = "/login.html";
                return;
            }

            if (!response.ok) {
                throw new Error("Could not load notes.");
            }

            const data =
                await response.json();

            if (
                !data ||
                !Array.isArray(data.folders)
            ) {
                showNoNotes();
                return;
            }

            let allNotes = [];

            data.folders.forEach(folder => {

                if (!Array.isArray(folder.notes)) {
                    return;
                }

                folder.notes.forEach(note => {

                    allNotes.push({
                        ...note,
                        folderName:
                            folder.name ||
                            "Untitled Folder"
                    });

                });

            });

            if (allNotes.length === 0) {
                showNoNotes();
                return;
            }

            allNotes.sort((a, b) => {

                const dateA =
                    new Date(
                        a.updatedAt ||
                        a.createdAt ||
                        0
                    ).getTime();

                const dateB =
                    new Date(
                        b.updatedAt ||
                        b.createdAt ||
                        0
                    ).getTime();

                return dateB - dateA;
            });

            const recentNotes =
                allNotes.slice(0, 3);

            recentNotesList.innerHTML = "";

            recentNotes.forEach(note => {

                const noteElement =
                    document.createElement("a");

                noteElement.href = "/notes";

                noteElement.className =
                    "dashboard-note-preview";

                const title =
                    note.title ||
                    "Untitled Note";

                const folder =
                    note.folderName ||
                    "My Notes";

                noteElement.innerHTML = `
                    <div class="dashboard-note-icon">
                        <i class="fa-regular fa-note-sticky"></i>
                    </div>

                    <div class="dashboard-note-info">
                        <h3>
                            ${escapeHTML(title)}
                        </h3>

                        <span>
                            ${escapeHTML(folder)}
                        </span>
                    </div>

                    <i class="fa-solid fa-chevron-right"></i>
                `;

                recentNotesList.appendChild(
                    noteElement
                );
            });

        } catch (error) {

            console.error(
                "Dashboard notes error:",
                error
            );

            showNoNotes();
        }
    }

    /* =====================================================
       6. NO NOTES STATE
       ===================================================== */

    function showNoNotes() {

        recentNotesList.innerHTML = `
            <div class="dashboard-empty">

                <div class="dashboard-empty-icon">
                    <i class="fa-regular fa-note-sticky"></i>
                </div>

                <h3>
                    No recent notes
                </h3>

                <p>
                    Create your first note and
                    it will appear here.
                </p>

                <a
                    href="/notes"
                    class="small-primary-btn"
                >
                    Create Note
                </a>

            </div>
        `;
    }


    /* =====================================================
       7. ESCAPE HTML
       ===================================================== */

    function escapeHTML(value) {

        const div =
            document.createElement("div");

        div.textContent =
            String(value ?? "");

        return div.innerHTML;
    }


    /* =====================================================
       8. ADD NOTE CARD STYLES
       ===================================================== */

    function addNoteStyles() {

        /*
         * The dashboard HTML already has styles for the
         * empty notes state. These styles are only needed
         * when actual notes are displayed.
         */

        if (
            document.getElementById(
                "dashboard-note-dynamic-styles"
            )
        ) {
            return;
        }

        const style =
            document.createElement("style");

        style.id =
            "dashboard-note-dynamic-styles";

        style.textContent = `

            .dashboard-note-preview {
                display: flex;
                align-items: center;
                gap: 12px;

                width: 100%;

                padding: 11px 12px;

                margin-bottom: 8px;

                background: #FAF8F2;

                border: 1px solid transparent;

                border-radius: 9px;

                transition:
                    background-color 0.2s ease,
                    border-color 0.2s ease;
            }

            .dashboard-note-preview:hover {
                background: rgba(201, 160, 81, 0.08);

                border-color:
                    rgba(201, 160, 81, 0.18);
            }

            .dashboard-note-icon {
                width: 39px;
                height: 39px;

                flex-shrink: 0;

                display: flex;
                align-items: center;
                justify-content: center;

                border-radius: 8px;

                background:
                    rgba(201, 160, 81, 0.13);

                color: #C9A051;

                font-size: 16px;
            }

            .dashboard-note-info {
                min-width: 0;

                flex: 1;
            }

            .dashboard-note-info h3 {
                overflow: hidden;

                margin: 0;

                color: #292B24;

                font-family: "Inter", sans-serif;

                font-size: 13px;

                font-weight: 600;

                text-overflow: ellipsis;

                white-space: nowrap;
            }

            .dashboard-note-info span {
                display: block;

                margin-top: 1px;

                color:
                    rgba(41, 43, 36, 0.46);

                font-family: "Inter", sans-serif;

                font-size: 10px;

                white-space: nowrap;

                overflow: hidden;

                text-overflow: ellipsis;
            }

            .dashboard-note-preview > i {
                color:
                    rgba(41, 43, 36, 0.28);

                font-size: 10px;

                transition:
                    color 0.2s ease,
                    transform 0.2s ease;
            }

            .dashboard-note-preview:hover > i {
                color: #516345;

                transform: translateX(2px);
            }

        `;

        document.head.appendChild(style);
    }


    /* =====================================================
       9. INITIALIZE DASHBOARD
       ===================================================== */

    loadUserName();

    addNoteStyles();

    loadResources();

    loadRecentNotes();

});