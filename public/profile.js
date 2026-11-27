// =========================================================
// CappyHub — Profile Page
// =========================================================

document.addEventListener("DOMContentLoaded", () => {

    // =====================================================
    // ELEMENTS
    // =====================================================

    const profileUsername = document.getElementById("profileUsername");
    const profileEmail = document.getElementById("profileEmail");

    const usernameValue = document.getElementById("usernameValue");
    const emailValue = document.getElementById("emailValue");

    const profileAvatar = document.getElementById("profileAvatar");

    const favoritesCount = document.getElementById("favoritesCount");
    const notesCount = document.getElementById("notesCount");
    const foldersCount = document.getElementById("foldersCount");

    const editProfileBtn = document.getElementById("editProfileBtn");

    const editProfileModal =
        document.getElementById("editProfileModal");

    const closeEditModal =
        document.getElementById("closeEditModal");

    const cancelEdit =
        document.getElementById("cancelEdit");

    const editProfileForm =
        document.getElementById("editProfileForm");

    const editUsername =
        document.getElementById("editUsername");

    const editEmail =
        document.getElementById("editEmail");

    const logoutBtn =
        document.getElementById("logoutBtn");

    const deleteAccountBtn =
        document.getElementById("deleteAccountBtn");

    const deleteAccountModal =
        document.getElementById("deleteAccountModal");

    const cancelDelete =
        document.getElementById("cancelDelete");

    const confirmDelete =
        document.getElementById("confirmDelete");

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");


    // =====================================================
    // DEFAULT USER
    // =====================================================

    let currentUser = {
        username: "Student",
        email: "student@example.com"
    };


    // =====================================================
    // LOAD USER INFORMATION
    // =====================================================

    async function loadProfile() {

        try {

            /*
             * The Flask backend will provide the logged-in
             * user's information through /api/profile.
             */

            const response = await fetch("/api/profile", {
                method: "GET",
                credentials: "include"
            });

            if (response.ok) {

                const data = await response.json();

                if (data.user) {
                    currentUser = data.user;
                } else {
                    currentUser = data;
                }

            } else {

                /*
                 * Temporary fallback.
                 *
                 * This allows the page to still display a
                 * username/email while the backend is being
                 * connected.
                 */

                loadLocalUser();

            }

        } catch (error) {

            console.error(
                "Could not load profile:",
                error
            );

            loadLocalUser();
        }


        displayProfile();
    }


    // =====================================================
    // LOCAL USER FALLBACK
    // =====================================================

    function loadLocalUser() {

        const savedUser =
            localStorage.getItem("cappyhub_user");

        if (!savedUser) {
            return;
        }

        try {

            const parsedUser =
                JSON.parse(savedUser);

            if (parsedUser.username) {
                currentUser.username =
                    parsedUser.username;
            }

            if (parsedUser.email) {
                currentUser.email =
                    parsedUser.email;
            }

        } catch (error) {

            console.error(
                "Could not read saved user:",
                error
            );
        }
    }


    // =====================================================
    // DISPLAY PROFILE
    // =====================================================

    function displayProfile() {

        const username =
            currentUser.username || "Student";

        const email =
            currentUser.email || "student@example.com";


        profileUsername.textContent =
            username;

        profileEmail.textContent =
            email;

        usernameValue.textContent =
            username;

        emailValue.textContent =
            email;


        // First letter for avatar

        profileAvatar.textContent =
            username.charAt(0).toUpperCase();


        // Put current values into edit form

        editUsername.value =
            username;

        editEmail.value =
            email;
    }


    // =====================================================
    // LOAD ACTIVITY COUNTS
    // =====================================================

    function loadActivityCounts() {

        loadFavoritesCount();

        loadNotesCount();

        loadFoldersCount();
    }


    // =====================================================
    // FAVORITES COUNT
    // =====================================================

    async function loadFavoritesCount() {

        try {

            const response =
                await fetch(
                    "/api/favorites",
                    {
                        credentials: "include"
                    }
                );

            if (!response.ok) {
                return;
            }

            const data =
                await response.json();


            let favorites = [];


            if (Array.isArray(data)) {

                favorites = data;

            } else if (Array.isArray(data.favorites)) {

                favorites = data.favorites;

            } else if (Array.isArray(data.results)) {

                favorites = data.results;
            }


            favoritesCount.textContent =
                favorites.length;

        } catch (error) {

            console.error(
                "Could not load favorites count:",
                error
            );
        }
    }


    // =====================================================
    // NOTES COUNT
    // =====================================================

    async function loadNotesCount() {

        try {

            const response =
                await fetch(
                    "/api/notes",
                    {
                        credentials: "include"
                    }
                );

            if (!response.ok) {
                notesCount.textContent = "0";
                return;
            }

            const data =
                await response.json();

            let totalNotes = 0;

            if (Array.isArray(data.folders)) {

                data.folders.forEach(folder => {

                    if (Array.isArray(folder.notes)) {
                        totalNotes += folder.notes.length;
                    }

                });

            }

            notesCount.textContent =
                totalNotes;

        } catch (error) {

            console.error(
                "Could not load notes count:",
                error
            );

            notesCount.textContent = "0";
        }
    }

    // =====================================================
    // FOLDERS COUNT
    // =====================================================

    async function loadFoldersCount() {

        try {

            const response =
                await fetch(
                    "/api/notes",
                    {
                        credentials: "include"
                    }
                );

            if (!response.ok) {
                foldersCount.textContent = "0";
                return;
            }

            const data =
                await response.json();

            foldersCount.textContent =
                Array.isArray(data.folders)
                    ? data.folders.length
                    : "0";

        } catch (error) {

            console.error(
                "Could not load folders count:",
                error
            );

            foldersCount.textContent = "0";
        }
    }

    // =====================================================
    // OPEN EDIT PROFILE
    // =====================================================

    editProfileBtn.addEventListener(
        "click",
        () => {

            editUsername.value =
                currentUser.username || "";

            editEmail.value =
                currentUser.email || "";

            openModal(editProfileModal);
        }
    );


    // =====================================================
    // CLOSE EDIT PROFILE
    // =====================================================

    closeEditModal.addEventListener(
        "click",
        () => {

            closeModal(editProfileModal);
        }
    );


    cancelEdit.addEventListener(
        "click",
        () => {

            closeModal(editProfileModal);
        }
    );


    // =====================================================
    // SAVE PROFILE
    // =====================================================

    editProfileForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();


            const username =
                editUsername.value.trim();

            const email =
                editEmail.value.trim();


            if (!username) {

                showToast(
                    "Please enter a username."
                );

                editUsername.focus();

                return;
            }


            if (!email) {

                showToast(
                    "Please enter your email."
                );

                editEmail.focus();

                return;
            }


            try {

                const response =
                    await fetch(
                        "/api/profile",
                        {
                            method: "PUT",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            credentials: "include",

                            body: JSON.stringify({
                                username: username,
                                email: email
                            })
                        }
                    );


                if (!response.ok) {

                    const data =
                        await response.json()
                            .catch(() => ({}));


                    showToast(
                        data.message ||
                        "Could not update your profile."
                    );

                    return;
                }


                const data =
                    await response.json();


                if (data.user) {

                    currentUser =
                        data.user;

                } else {

                    currentUser.username =
                        username;

                    currentUser.email =
                        email;
                }


                // Keep a local copy as well

                localStorage.setItem(
                    "cappyhub_user",
                    JSON.stringify(currentUser)
                );


                displayProfile();

                closeModal(editProfileModal);

                showToast(
                    "Profile updated successfully."
                );

            } catch (error) {

                console.error(
                    "Profile update error:",
                    error
                );

                showToast(
                    "Unable to update profile right now."
                );
            }
        }
    );


    // =====================================================
    // LOGOUT
    // =====================================================

    logoutBtn.addEventListener(
        "click",
        async () => {

            logoutBtn.disabled = true;


            try {

                const response =
                    await fetch(
                        "/api/logout",
                        {
                            method: "POST",

                            credentials: "include"
                        }
                    );


                if (!response.ok) {

                    showToast(
                        "Could not log out. Please try again."
                    );

                    logoutBtn.disabled = false;

                    return;
                }


                /*
                 * Remove locally stored user information.
                 */

                localStorage.removeItem(
                    "cappyhub_user"
                );


                /*
                 * Send the user back to the
                 * login page.
                 */

                window.location.href =
                    "/login.html";

            } catch (error) {

                console.error(
                    "Logout error:",
                    error
                );

                showToast(
                    "Unable to log out right now."
                );

                logoutBtn.disabled = false;
            }
        }
    );


    // =====================================================
    // OPEN DELETE ACCOUNT MODAL
    // =====================================================

    deleteAccountBtn.addEventListener(
        "click",
        () => {

            openModal(deleteAccountModal);
        }
    );


    // =====================================================
    // CANCEL DELETE
    // =====================================================

    cancelDelete.addEventListener(
        "click",
        () => {

            closeModal(deleteAccountModal);
        }
    );


    // =====================================================
    // CONFIRM DELETE ACCOUNT
    // =====================================================

    confirmDelete.addEventListener(
        "click",
        async () => {

            confirmDelete.disabled = true;

            confirmDelete.textContent =
                "Deleting...";


            try {

                const response =
                    await fetch(
                        "/api/profile",
                        {
                            method: "DELETE",

                            credentials: "include"
                        }
                    );


                if (!response.ok) {

                    const data =
                        await response.json()
                            .catch(() => ({}));


                    showToast(
                        data.message ||
                        "Could not delete your account."
                    );

                    confirmDelete.disabled =
                        false;

                    confirmDelete.textContent =
                        "Delete Account";

                    return;
                }


                /*
                 * Remove local user information.
                 */

                localStorage.removeItem(
                    "cappyhub_user"
                );

                localStorage.removeItem(
                    "cappyhub_notes_data"
                );


                /*
                 * Account has been deleted.
                 */

                window.location.href =
                    "/login.html";

            } catch (error) {

                console.error(
                    "Delete account error:",
                    error
                );

                showToast(
                    "Unable to delete your account right now."
                );

                confirmDelete.disabled =
                    false;

                confirmDelete.textContent =
                    "Delete Account";
            }
        }
    );


    // =====================================================
    // MODAL HELPERS
    // =====================================================

    function openModal(modal) {

        modal.hidden = false;

        document.body.style.overflow =
            "hidden";
    }


    function closeModal(modal) {

        modal.hidden = true;

        /*
         * Only restore scrolling when both
         * modals are closed.
         */

        if (
            editProfileModal.hidden &&
            deleteAccountModal.hidden
        ) {

            document.body.style.overflow =
                "";
        }
    }


    // =====================================================
    // CLOSE MODAL WHEN CLICKING OUTSIDE
    // =====================================================

    editProfileModal.addEventListener(
        "click",
        (event) => {

            if (
                event.target ===
                editProfileModal
            ) {

                closeModal(
                    editProfileModal
                );
            }
        }
    );


    deleteAccountModal.addEventListener(
        "click",
        (event) => {

            if (
                event.target ===
                deleteAccountModal
            ) {

                closeModal(
                    deleteAccountModal
                );
            }
        }
    );


    // =====================================================
    // ESCAPE KEY
    // =====================================================

    document.addEventListener(
        "keydown",
        (event) => {

            if (event.key !== "Escape") {
                return;
            }


            if (!editProfileModal.hidden) {

                closeModal(
                    editProfileModal
                );
            }


            if (!deleteAccountModal.hidden) {

                closeModal(
                    deleteAccountModal
                );
            }
        }
    );


    // =====================================================
    // TOAST
    // =====================================================

    let toastTimer;


    function showToast(message) {

        toastMessage.textContent =
            message;

        toast.classList.add("show");


        clearTimeout(toastTimer);


        toastTimer =
            setTimeout(() => {

                toast.classList.remove(
                    "show"
                );

            }, 3000);
    }


    // =====================================================
    // INITIALIZE
    // =====================================================

    loadProfile();

    loadActivityCounts();

});