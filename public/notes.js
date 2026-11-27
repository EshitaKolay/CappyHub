/* =========================================================
   CAPPYHUB — NOTES
   ========================================================= */


/* =========================================================
   1. STATE
   ========================================================= */

let folders = [];
let selectedFolderId = null;
let selectedNoteId = null;

let editingExistingNote = false;
let favoriteNoteIds = new Set();


/* =========================================================
   2. DOM ELEMENTS
   ========================================================= */

const createFolderBtn = document.getElementById("createFolderBtn");
const sidebarCreateFolder = document.getElementById("sidebarCreateFolder");
const emptyCreateFolder = document.getElementById("emptyCreateFolder");

const folderModal = document.getElementById("folderModal");
const closeFolderModal = document.getElementById("closeFolderModal");
const cancelFolderBtn = document.getElementById("cancelFolderBtn");
const confirmFolderBtn = document.getElementById("confirmFolderBtn");
const folderName = document.getElementById("folderName");

const folderList = document.getElementById("folderList");
const emptyFolders = document.getElementById("emptyFolders");
const folderCount = document.getElementById("folderCount");

const notesSearch = document.getElementById("notesSearch");

const notesEmptyState = document.getElementById("notesEmptyState");
const folderContent = document.getElementById("folderContent");

const selectedFolderName =
    document.getElementById("selectedFolderName");

const selectedFolderInfo =
    document.getElementById("selectedFolderInfo");

const notesList =
    document.getElementById("notesList");

const emptyNotes =
    document.getElementById("emptyNotes");

const createNoteBtn =
    document.getElementById("createNoteBtn");

const uploadDocumentBtn =
    document.getElementById("uploadDocumentBtn");

const documentInput =
    document.getElementById("documentInput");

const deleteFolderBtn =
    document.getElementById("deleteFolderBtn");

const noteEditor =
    document.getElementById("noteEditor");

const backToNotesBtn =
    document.getElementById("backToNotesBtn");

const saveNoteBtn =
    document.getElementById("saveNoteBtn");

const deleteNoteBtn =
    document.getElementById("deleteNoteBtn");

const noteTitle =
    document.getElementById("noteTitle");

const noteBody =
    document.getElementById("noteBody");

const noteLastSaved =
    document.getElementById("noteLastSaved");

const wordCount =
    document.getElementById("wordCount");

const toolbarButtons =
    document.querySelectorAll(".toolbar-button");

const toast =
    document.getElementById("toast");

const toastIcon =
    document.getElementById("toastIcon");

const toastMessage =
    document.getElementById("toastMessage");


/* =========================================================
   3. STORAGE
   ========================================================= */

const STORAGE_KEY = "cappyhub_notes_data";


async function loadData() {

    try {

        const response = await fetch(
            "/api/notes",
            {
                method: "GET",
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

        const data = await response.json();

        folders =
            Array.isArray(data.folders)
                ? data.folders
                : [];

    } catch (error) {

        console.error(
            "Could not load notes:",
            error
        );

        folders = [];

        showToast(
            "Could not load your notes.",
            "error"
        );
    }
}


async function saveData(foldersToSave = folders) {

    try {

        const response = await fetch(
            "/api/notes/sync",
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    folders: foldersToSave
                })
            }
        );

        if (response.status === 401) {
            window.location.href = "/login.html";
            return false;
        }

        const result = await response.json().catch(() => ({}));

        if (!response.ok || result.success === false) {
            throw new Error(
                result.message || `Could not save notes (HTTP ${response.status}).`
            );
        }

        return true;

    } catch (error) {

        console.error("Could not save notes:", error);
        showToast(
            error.message || "Could not save your notes. Please try again.",
            "error"
        );
        return false;
    }
}

// Expose the save function explicitly for all Notes actions.
window.saveData = saveData;


async function loadNoteFavorites() {

    try {

        const response = await fetch(
            "/api/note-favorites",
            {
                credentials: "include"
            }
        );

        if (!response.ok) {
            return;
        }

        const data = await response.json();

        const favorites =
            Array.isArray(data.favorites)
                ? data.favorites
                : [];

        favoriteNoteIds = new Set(
            favorites.map(
                favorite =>
                    String(favorite.note_client_id)
            )
        );

    } catch (error) {

        console.error(
            "Could not load note favorites:",
            error
        );
    }
}

async function toggleNoteFavorite(note) {

    const noteDbId =
        note.dbId;

    const noteClientId =
        note.id;


    if (!noteDbId) {

        showToast(
            "This note has not been saved properly yet. Please refresh the page.",
            "error"
        );

        return;
    }


    const isFavorite =
        favoriteNoteIds.has(
            String(noteClientId)
        );


    try {

        /* =================================================
           REMOVE FROM FAVORITES
           ================================================= */

        if (isFavorite) {

            const response =
                await fetch(
                    `/api/note-favorites/${noteDbId}`,
                    {
                        method: "DELETE",
                        credentials: "include"
                    }
                );


            const data =
                await response
                    .json()
                    .catch(() => ({}));


            if (response.status === 401) {

                showToast(
                    "Please log in first.",
                    "error"
                );

                return;
            }


            if (
                !response.ok ||
                !data.success
            ) {

                throw new Error(
                    data.message ||
                    "Could not remove note from favorites."
                );
            }


            favoriteNoteIds.delete(
                String(noteClientId)
            );


            renderNotes(
                notesSearch.value
            );


            showToast(
                "Removed from favorites.",
                "success"
            );


            return;
        }


        /* =================================================
           ADD TO FAVORITES
           ================================================= */

        const response =
            await fetch(
                "/api/note-favorites",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    credentials: "include",

                    body: JSON.stringify({
                        note_id: noteDbId
                    })
                }
            );


        const data =
            await response
                .json()
                .catch(() => ({}));


        if (response.status === 401) {

            showToast(
                "Please log in first.",
                "error"
            );

            return;
        }


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Could not save note."
            );
        }


        favoriteNoteIds.add(
            String(noteClientId)
        );


        renderNotes(
            notesSearch.value
        );


        showToast(
            "Added to favorites.",
            "success"
        );


    } catch (error) {

        console.error(
            "Note favorite error:",
            error
        );


        showToast(
            error.message ||
            "Could not update note favorite.",
            "error"
        );
    }
}


/* =========================================================
   4. INITIALIZE
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        await loadData();

        await loadNoteFavorites();

        renderFolders();

        showEmptyState();

    }
);


/* =========================================================
   5. FOLDER MODAL
   ========================================================= */

function openFolderModal() {

    folderModal.hidden = false;

    folderName.value = "";

    setTimeout(() => {
        folderName.focus();
    }, 50);
}


function closeFolderModalWindow() {

    folderModal.hidden = true;

    folderName.value = "";
}


createFolderBtn.addEventListener(
    "click",
    openFolderModal
);

sidebarCreateFolder.addEventListener(
    "click",
    openFolderModal
);

emptyCreateFolder.addEventListener(
    "click",
    openFolderModal
);

closeFolderModal.addEventListener(
    "click",
    closeFolderModalWindow
);

cancelFolderBtn.addEventListener(
    "click",
    closeFolderModalWindow
);


/* Close modal when clicking outside */

folderModal.addEventListener(
    "click",
    (event) => {

        if (
            event.target === folderModal
        ) {
            closeFolderModalWindow();
        }

    }
);


/* Enter key inside folder input */

folderName.addEventListener(
    "keydown",
    (event) => {

        if (event.key === "Enter") {

            event.preventDefault();

            createFolder();
        }

        if (event.key === "Escape") {

            closeFolderModalWindow();
        }

    }
);


confirmFolderBtn.addEventListener(
    "click",
    createFolder
);


/* =========================================================
   6. CREATE FOLDER
   ========================================================= */

async function createFolder() {

    // Prevent a double-click from sending duplicate requests.
    if (confirmFolderBtn.dataset.saving === "true") return;

    const name = folderName.value.trim();

    if (!name) {
        showToast("Please enter a folder name.", "error");
        folderName.focus();
        return;
    }

    const duplicate = folders.some(folder =>
        String(folder.name || "").trim().toLocaleLowerCase() === name.toLocaleLowerCase()
    );

    if (duplicate) {
        showToast("A folder with this name already exists.", "error");
        folderName.focus();
        return;
    }

    const newFolder = {
        id: generateId("folder"),
        name,
        createdAt: new Date().toISOString(),
        notes: []
    };

    // Save a candidate list first. If the server rejects it, the current
    // folder list remains unchanged, so a failed folder cannot appear briefly
    // and then disappear after refresh.
    confirmFolderBtn.dataset.saving = "true";
    confirmFolderBtn.disabled = true;
    const originalButtonHtml = confirmFolderBtn.innerHTML;
    confirmFolderBtn.textContent = "Creating...";

    try {
        const candidateFolders = [...folders, newFolder];
        const saved = await saveData(candidateFolders);

        if (!saved) return;

        folders = candidateFolders;
        closeFolderModalWindow();
        renderFolders();
        selectFolder(newFolder.id);

        showToast("Folder created successfully.", "success");
    } finally {
        confirmFolderBtn.dataset.saving = "false";
        confirmFolderBtn.disabled = false;
        confirmFolderBtn.innerHTML = originalButtonHtml;
    }
}

/* =========================================================
   7. RENDER FOLDERS
   ========================================================= */

function renderFolders() {

    folderList.innerHTML = "";

    updateFolderCount();


    if (folders.length === 0) {

        folderList.appendChild(
            emptyFolders
        );

        emptyFolders.hidden = false;

        return;
    }


    emptyFolders.hidden = true;


    folders.forEach(
        folder => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className =
                "folder-item";


            if (
                folder.id ===
                selectedFolderId
            ) {

                button.classList.add(
                    "active"
                );
            }


            const icon =
                document.createElement("i");

            icon.className =
                "fa-solid fa-folder";


            const info =
                document.createElement("div");

            info.className =
                "folder-item-info";


            const name =
                document.createElement("span");

            name.className =
                "folder-item-name";

            name.textContent =
                folder.name;


            const count =
                document.createElement("span");

            count.className =
                "folder-item-count";

            count.textContent =
                `${folder.notes.length} ${
                    folder.notes.length === 1
                        ? "note"
                        : "notes"
                }`;


            info.appendChild(name);
            info.appendChild(count);

            button.appendChild(icon);
            button.appendChild(info);


            button.addEventListener(
                "click",
                () => {
                    selectFolder(folder.id);
                }
            );


            folderList.appendChild(button);

        }
    );
}


function updateFolderCount() {

    const count =
        folders.length;

    folderCount.textContent =
        `${count} ${
            count === 1
                ? "folder"
                : "folders"
        }`;
}


/* =========================================================
   8. SELECT FOLDER
   ========================================================= */

function selectFolder(folderId) {

    const folder =
        folders.find(
            item =>
                item.id === folderId
        );


    if (!folder) {
        return;
    }


    selectedFolderId =
        folderId;

    selectedNoteId =
        null;


    noteEditor.hidden = true;

    notesEmptyState.hidden = true;

    folderContent.hidden = false;


    selectedFolderName.textContent =
        folder.name;


    updateFolderInfo(folder);

    renderFolders();

    renderNotes();

    clearEditor();
}


function updateFolderInfo(folder) {

    const count =
        folder.notes.length;

    selectedFolderInfo.textContent =
        `${count} ${
            count === 1
                ? "note"
                : "notes"
        }`;
}


/* =========================================================
   9. EMPTY STATE
   ========================================================= */

function showEmptyState() {

    selectedFolderId = null;

    selectedNoteId = null;

    notesEmptyState.hidden = false;

    folderContent.hidden = true;

    noteEditor.hidden = true;
}


/* =========================================================
   10. GET SELECTED FOLDER
   ========================================================= */

function getSelectedFolder() {

    return folders.find(
        folder =>
            folder.id ===
            selectedFolderId
    );
}


/* =========================================================
   11. RENDER NOTES
   ========================================================= */

function renderNotes(searchTerm = "") {

    const folder =
        getSelectedFolder();


    if (!folder) {
        return;
    }


    notesList.innerHTML = "";


    const search =
        searchTerm
            .trim()
            .toLowerCase();


    let notes =
        folder.notes;


    if (search) {

        notes =
            notes.filter(
                note =>
                    note.title
                        .toLowerCase()
                        .includes(search) ||

                    stripHTML(note.body)
                        .toLowerCase()
                        .includes(search)
            );
    }


    if (notes.length === 0) {

        notesList.appendChild(
            emptyNotes
        );

        emptyNotes.hidden = false;

        return;
    }


    emptyNotes.hidden = true;


    notes.forEach(
        note => {

            const card =
                createNoteCard(note);

            notesList.appendChild(card);

        }
    );
}


/* =========================================================
   12. CREATE NOTE CARD
   ========================================================= */

function createNoteCard(note) {

    const card =
        document.createElement("article");

    card.className =
        "note-card";


    const header =
        document.createElement("div");

    header.className =
        "note-card-header";


    const title =
        document.createElement("h3");

    title.textContent =
        note.title ||
        "Untitled note";


    const favoriteMenu =
        document.createElement("button");

    favoriteMenu.type = "button";

    favoriteMenu.className =
        "note-card-menu";

    favoriteMenu.title =
        favoriteNoteIds.has(String(note.id))
            ? "Already in favorites"
            : "Add to favorites";

    favoriteMenu.innerHTML =
        favoriteNoteIds.has(String(note.id))
            ? '<i class="fa-solid fa-heart"></i>'
            : '<i class="fa-regular fa-heart"></i>';

    if (favoriteNoteIds.has(String(note.id))) {
        favoriteMenu.classList.add("favorite-active");
    }

    favoriteMenu.addEventListener(
        "click",
        event => {

            event.stopPropagation();

            toggleNoteFavorite(note);

        }
    );


    const menu =
        document.createElement("button");

    menu.type = "button";

    menu.className =
        "note-card-menu";

    menu.title =
        "Delete note";

    menu.innerHTML =
        '<i class="fa-solid fa-trash"></i>';


    menu.addEventListener(
        "click",
        event => {

            event.stopPropagation();

            deleteNote(note.id);

        }
    );


    header.appendChild(title);
    header.appendChild(favoriteMenu);
    header.appendChild(menu);


    const preview =
        document.createElement("div");

    preview.className =
        "note-card-preview";

    preview.innerHTML =
        note.body ||
        "No content yet.";


    const footer =
        document.createElement("div");

    footer.className =
        "note-card-footer";


    const date =
        document.createElement("span");

    date.textContent =
        formatDate(note.updatedAt);


    const words =
        document.createElement("span");

    words.textContent =
        `${countWords(note.body)} words`;


    footer.appendChild(date);
    footer.appendChild(words);


    card.appendChild(header);
    card.appendChild(preview);
    card.appendChild(footer);


    card.addEventListener(
        "click",
        () => {
            openNote(note.id);
        }
    );


    return card;
}


/* =========================================================
   13. CREATE NEW NOTE
   ========================================================= */

createNoteBtn.addEventListener(
    "click",
    createNewNote
);


function createNewNote() {

    const folder =
        getSelectedFolder();


    if (!folder) {

        showToast(
            "Create and select a folder first.",
            "error"
        );

        return;
    }


    const newNote = {

        id:
            generateId("note"),

        title:
            "Untitled Note",

        body:
            "",

        createdAt:
            new Date().toISOString(),

        updatedAt:
            new Date().toISOString()

    };


    folder.notes.unshift(
        newNote
    );


    saveData();

    selectedNoteId =
        newNote.id;

    editingExistingNote =
        false;


    notesEmptyState.hidden = true;

    folderContent.hidden = true;

    noteEditor.hidden = false;


    loadNoteIntoEditor(newNote);

    noteTitle.focus();

    noteTitle.select();
}


/* =========================================================
   14. OPEN NOTE
   ========================================================= */

function openNote(noteId) {

    const folder =
        getSelectedFolder();


    if (!folder) {
        return;
    }


    const note =
        folder.notes.find(
            item =>
                item.id === noteId
        );


    if (!note) {
        return;
    }


    selectedNoteId =
        noteId;

    editingExistingNote =
        true;


    folderContent.hidden = true;

    notesEmptyState.hidden = true;

    noteEditor.hidden = false;


    loadNoteIntoEditor(note);
}


/* =========================================================
   15. LOAD NOTE INTO EDITOR
   ========================================================= */

function loadNoteIntoEditor(note) {

    noteTitle.value =
        note.title || "";


    noteBody.innerHTML =
        note.body || "";


    noteLastSaved.textContent =
        `Last saved ${formatDateTime(
            note.updatedAt
        )}`;


    updateWordCount();

    clearToolbarSelection();
}


/* =========================================================
   16. SAVE NOTE
   ========================================================= */

saveNoteBtn.addEventListener(
    "click",
    saveCurrentNote
);


function saveCurrentNote() {

    const folder =
        getSelectedFolder();


    if (!folder) {
        return;
    }


    const note =
        folder.notes.find(
            item =>
                item.id ===
                selectedNoteId
        );


    if (!note) {
        return;
    }


    const title =
        noteTitle.value.trim();


    const body =
        cleanEditorHTML(
            noteBody.innerHTML
        );


    if (!title) {

        showToast(
            "Please enter a note heading.",
            "error"
        );

        noteTitle.focus();

        return;
    }


    note.title =
        title;

    note.body =
        body;

    note.updatedAt =
        new Date().toISOString();


    saveData();


    noteLastSaved.textContent =
        `Last saved ${formatDateTime(
            note.updatedAt
        )}`;


    renderNotes(
        notesSearch.value
    );

    updateFolderInfo(folder);

    renderFolders();


    showToast(
        "Note saved.",
        "success"
    );
}


/* =========================================================
   17. BACK TO NOTES
   ========================================================= */

backToNotesBtn.addEventListener(
    "click",
    () => {

        const folder =
            getSelectedFolder();


        if (!folder) {
            showEmptyState();
            return;
        }


        folderContent.hidden = false;

        noteEditor.hidden = true;

        selectedNoteId = null;


        renderNotes(
            notesSearch.value
        );

        updateFolderInfo(folder);

    }
);


/* =========================================================
   18. DELETE NOTE
   ========================================================= */

deleteNoteBtn.addEventListener(
    "click",
    () => {

        if (!selectedNoteId) {
            return;
        }

        deleteNote(
            selectedNoteId,
            true
        );

    }
);


function deleteNote(
    noteId,
    fromEditor = false
) {

    const folder =
        getSelectedFolder();


    if (!folder) {
        return;
    }


    const note =
        folder.notes.find(
            item =>
                item.id === noteId
        );


    if (!note) {
        return;
    }


    const confirmed =
        window.confirm(
            `Delete "${note.title || "Untitled Note"}"?`
        );


    if (!confirmed) {
        return;
    }


    folder.notes =
        folder.notes.filter(
            item =>
                item.id !== noteId
        );


    saveData();


    if (
        fromEditor ||
        selectedNoteId === noteId
    ) {

        selectedNoteId = null;

        noteEditor.hidden = true;

        folderContent.hidden = false;

    }


    updateFolderInfo(folder);

    renderFolders();

    renderNotes(
        notesSearch.value
    );


    showToast(
        "Note deleted.",
        "success"
    );
}


/* =========================================================
   19. DELETE FOLDER
   ========================================================= */

deleteFolderBtn.addEventListener(
    "click",
    deleteSelectedFolder
);


function deleteSelectedFolder() {

    const folder =
        getSelectedFolder();


    if (!folder) {
        return;
    }


    const noteText =
        folder.notes.length === 1
            ? "1 note"
            : `${folder.notes.length} notes`;


    const confirmed =
        window.confirm(
            `Delete "${folder.name}" and its ${noteText}?`
        );


    if (!confirmed) {
        return;
    }


    folders =
        folders.filter(
            item =>
                item.id !==
                selectedFolderId
        );


    selectedFolderId = null;

    selectedNoteId = null;


    saveData();

    renderFolders();

    showEmptyState();


    showToast(
        "Folder deleted.",
        "success"
    );
}


/* =========================================================
   20. SEARCH
   ========================================================= */

notesSearch.addEventListener(
    "input",
    () => {

        if (!selectedFolderId) {
            return;
        }


        renderNotes(
            notesSearch.value
        );

    }
);


/* =========================================================
   21. TEXT FORMATTING
   ========================================================= */

toolbarButtons.forEach(
    button => {

        button.addEventListener(
            "mousedown",
            event => {

                event.preventDefault();

            }
        );


        button.addEventListener(
            "click",
            () => {

                const command =
                    button.dataset.command;

                const fontSize =
                    button.dataset.fontSize;


                if (command) {

                    applyFormatting(
                        command
                    );

                }


                if (fontSize) {

                    applyFontSize(
                        fontSize
                    );

                }

            }
        );

    }
);


/* ---------- Bold / underline / highlight ---------- */

function applyFormatting(command) {

    noteBody.focus();


    if (command === "bold") {

        document.execCommand(
            "bold",
            false,
            null
        );

    }


    if (command === "underline") {

        document.execCommand(
            "underline",
            false,
            null
        );

    }


    if (command === "highlight") {

        document.execCommand(
            "hiliteColor",
            false,
            "#E8D8A8"
        );

    }


    updateToolbarState();
}


/* =========================================================
   22. FONT SIZE
   ========================================================= */

function applyFontSize(size) {

    noteBody.focus();


    let pixelSize = "16px";


    if (size === "small") {
        pixelSize = "13px";
    }


    if (size === "medium") {
        pixelSize = "16px";
    }


    if (size === "large") {
        pixelSize = "21px";
    }


    document.execCommand(
        "fontSize",
        false,
        "7"
    );


    const fonts =
        noteBody.querySelectorAll(
            'font[size="7"]'
        );


    fonts.forEach(
        font => {

            font.removeAttribute(
                "size"
            );

            font.style.fontSize =
                pixelSize;

        }
    );


    updateToolbarState();
}


/* =========================================================
   23. TOOLBAR STATE
   ========================================================= */

function updateToolbarState() {

    const commands = [
        "bold",
        "underline"
    ];


    toolbarButtons.forEach(
        button => {

            const command =
                button.dataset.command;


            if (
                commands.includes(
                    command
                )
            ) {

                try {

                    const active =
                        document.queryCommandState(
                            command
                        );

                    button.classList.toggle(
                        "active",
                        active
                    );

                } catch (error) {

                    button.classList.remove(
                        "active"
                    );

                }

            }

        }
    );
}


function clearToolbarSelection() {

    toolbarButtons.forEach(
        button => {

            button.classList.remove(
                "active"
            );

        }
    );
}


/* =========================================================
   24. WORD COUNT
   ========================================================= */

noteBody.addEventListener(
    "input",
    () => {

        updateWordCount();

    }
);


function updateWordCount() {

    const text =
        noteBody.innerText
            .replace(/\s+/g, " ")
            .trim();


    const words =
        text
            ? text.split(" ").length
            : 0;


    wordCount.textContent =
        `${words} ${
            words === 1
                ? "word"
                : "words"
        }`;
}


/* =========================================================
   25. UPLOAD DOCUMENT
   ========================================================= */

uploadDocumentBtn.addEventListener(
    "click",
    () => {

        documentInput.value = "";

        documentInput.click();

    }
);


documentInput.addEventListener(
    "change",
    async () => {

        const file =
            documentInput.files[0];


        if (!file) {
            return;
        }


        const extension =
            getFileExtension(
                file.name
            );


        try {

            showToast(
                "Reading document...",
                "info"
            );


            let text = "";


            if (extension === "txt") {

                text =
                    await readTextFile(
                        file
                    );

            } else if (
                extension === "docx"
            ) {

                text =
                    await readDocxFile(
                        file
                    );

            } else if (
                extension === "doc"
            ) {

                throw new Error(
                    "Old .doc files are not supported. Please upload a .docx or .txt file."
                );

            } else {

                throw new Error(
                    "This file format is not supported."
                );

            }


            if (!text.trim()) {

                throw new Error(
                    "No readable text was found in this document."
                );

            }


            await createNoteFromDocument(
                file.name,
                text
            );


        } catch (error) {

            console.error(
                "Document extraction error:",
                error
            );


            showToast(
                error.message ||
                "Could not read this document.",
                "error"
            );

        }

    }
);


/* =========================================================
   26. READ TXT
   ========================================================= */

function readTextFile(file) {

    return new Promise(
        (resolve, reject) => {

            const reader =
                new FileReader();


            reader.onload =
                event => {

                    resolve(
                        event.target.result
                    );

                };


            reader.onerror =
                () => {

                    reject(
                        new Error(
                            "Could not read the text file."
                        )
                    );

                };


            reader.readAsText(file);

        }
    );
}


/* =========================================================
   27. READ DOCX
   ========================================================= */

async function readDocxFile(file) {

    const arrayBuffer =
        await file.arrayBuffer();


    const zip =
        await loadJSZip();


    const zipFile =
        await zip.loadAsync(
            arrayBuffer
        );


    const documentFile =
        zipFile.file(
            "word/document.xml"
        );


    if (!documentFile) {

        throw new Error(
            "The DOCX file does not contain readable document text."
        );

    }


    const xml =
        await documentFile.async(
            "text"
        );


    const parser =
        new DOMParser();


    const xmlDocument =
        parser.parseFromString(
            xml,
            "application/xml"
        );


    const paragraphs =
        Array.from(
            xmlDocument.getElementsByTagName(
                "w:p"
            )
        );


    const text =
        paragraphs
            .map(
                paragraph =>
                    Array.from(
                        paragraph.getElementsByTagName(
                            "w:t"
                        )
                    )
                    .map(
                        node =>
                            node.textContent
                    )
                    .join("")
            )
            .join("\n");


    return text;
}


/* =========================================================
   28. LOAD JSZIP
   ========================================================= */

function loadJSZip() {

    return new Promise(
        (resolve, reject) => {

            if (window.JSZip) {

                resolve(
                    window.JSZip
                );

                return;
            }


            const script =
                document.createElement(
                    "script"
                );


            script.src =
                "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";


            script.onload =
                () => {

                    if (window.JSZip) {

                        resolve(
                            window.JSZip
                        );

                    } else {

                        reject(
                            new Error(
                                "Could not load the DOCX reader."
                            )
                        );

                    }

                };


            script.onerror =
                () => {

                    reject(
                        new Error(
                            "Could not load the document reader. Check your internet connection."
                        )
                    );

                };


            document.head.appendChild(
                script
            );

        }
    );
}


/* =========================================================
   29. CREATE NOTE FROM DOCUMENT
   ========================================================= */

async function createNoteFromDocument(
    fileName,
    text
) {

    const folder =
        getSelectedFolder();


    if (!folder) {

        showToast(
            "Please select a folder first.",
            "error"
        );

        return;
    }


    const title =
        fileName
            .replace(
                /\.[^/.]+$/,
                ""
            );


    const paragraphs =
        text
            .split(/\r?\n/)
            .map(
                paragraph =>
                    paragraph.trim()
            )
            .filter(Boolean);


    const html =
        paragraphs
            .map(
                paragraph =>
                    `<p>${escapeHTML(
                        paragraph
                    )}</p>`
            )
            .join("");


    const newNote = {

        id:
            generateId("note"),

        title:
            title || "Imported Document",

        body:
            html,

        createdAt:
            new Date().toISOString(),

        updatedAt:
            new Date().toISOString()

    };


    folder.notes.unshift(
        newNote
    );

    const saved = await saveData();

    if (!saved) {
        folder.notes = folder.notes.filter(
            note => note.id !== newNote.id
        );
        renderNotes();
        updateFolderInfo(folder);
        renderFolders();
        return;
    }

    renderNotes();

    updateFolderInfo(folder);

    renderFolders();

    showToast(
        "Document text imported successfully.",
        "success"
    );
}


/* =========================================================
   30. FILE EXTENSION
   ========================================================= */

function getFileExtension(
    fileName
) {

    const parts =
        fileName
            .toLowerCase()
            .split(".");


    return parts.length > 1
        ? parts.pop()
        : "";
}


/* =========================================================
   31. CLEAN EDITOR HTML
   ========================================================= */

function cleanEditorHTML(html) {

    const container =
        document.createElement(
            "div"
        );


    container.innerHTML =
        html;


    container
        .querySelectorAll(
            "script, iframe, object, embed"
        )
        .forEach(
            element =>
                element.remove()
        );


    return container.innerHTML.trim();
}


/* =========================================================
   32. STRIP HTML
   ========================================================= */

function stripHTML(html) {

    const container =
        document.createElement(
            "div"
        );


    container.innerHTML =
        html || "";


    return (
        container.textContent ||
        container.innerText ||
        ""
    );
}


/* =========================================================
   33. ESCAPE HTML
   ========================================================= */

function escapeHTML(text) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        text;


    return div.innerHTML;
}


/* =========================================================
   34. WORD COUNT HELPER
   ========================================================= */

function countWords(html) {

    const text =
        stripHTML(html)
            .replace(/\s+/g, " ")
            .trim();


    if (!text) {
        return 0;
    }


    return text.split(" ").length;
}


/* =========================================================
   35. DATE HELPERS
   ========================================================= */

function formatDate(dateString) {

    if (!dateString) {
        return "";
    }


    const date =
        new Date(dateString);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {
        return "";
    }


    return date.toLocaleDateString(
        undefined,
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}


function formatDateTime(
    dateString
) {

    if (!dateString) {
        return "";
    }


    const date =
        new Date(dateString);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {
        return "";
    }


    return date.toLocaleString(
        undefined,
        {
            day: "numeric",
            month: "short",
            hour: "numeric",
            minute: "2-digit"
        }
    );
}


/* =========================================================
   36. ID GENERATOR
   ========================================================= */

function generateId(prefix) {

    return (
        prefix +
        "_" +
        Date.now() +
        "_" +
        Math.random()
            .toString(36)
            .substring(2, 8)
    );
}


/* =========================================================
   37. TOAST
   ========================================================= */

let toastTimer = null;


function showToast(
    message,
    type = "info"
) {

    toastMessage.textContent =
        message;


    toast.classList.remove(
        "show"
    );


    if (type === "success") {

        toastIcon.className =
            "fa-solid fa-circle-check";

    } else if (
        type === "error"
    ) {

        toastIcon.className =
            "fa-solid fa-circle-exclamation";

    } else {

        toastIcon.className =
            "fa-solid fa-circle-info";

    }


    requestAnimationFrame(
        () => {

            toast.classList.add(
                "show"
            );

        }
    );


    clearTimeout(
        toastTimer
    );


    toastTimer =
        setTimeout(
            () => {

                toast.classList.remove(
                    "show"
                );

            },
            3200
        );
}


/* =========================================================
   38. KEYBOARD SHORTCUT
   ========================================================= */

document.addEventListener(
    "keydown",
    event => {

        if (
            (event.ctrlKey ||
                event.metaKey) &&
            event.key.toLowerCase() ===
                "s"
        ) {

            if (
                !noteEditor.hidden &&
                selectedNoteId
            ) {

                event.preventDefault();

                saveCurrentNote();

            }

        }

    }
);


/* =========================================================
   39. EDITOR INPUT
   ========================================================= */

noteBody.addEventListener(
    "keyup",
    updateToolbarState
);

noteBody.addEventListener(
    "mouseup",
    updateToolbarState
);