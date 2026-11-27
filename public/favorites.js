/* =========================================================
   CAPPYHUB — FAVORITES JAVASCRIPT
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    const favoritesGrid =
        document.getElementById("favoritesGrid");

    const favoritesEmpty =
        document.getElementById("favoritesEmpty");

    const favoritesNoResults =
        document.getElementById("favoritesNoResults");

    const favoritesCount =
        document.getElementById("favoritesCount");

    const favoritesSearch =
        document.getElementById("favoritesSearch");

    const filterButtons =
        document.querySelectorAll(".filter-btn");

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");


    let favorites = [];

    let currentFilter = "all";

    let currentSearch = "";


    /* =====================================================
       1. LOAD FAVORITES
       ===================================================== */

    async function loadFavorites() {

    try {

        showLoading();

        /*
         * Load RESOURCE favorites.
         * This is the existing API and is NOT changed.
         */
        const resourceResponse =
            await fetch(
                "/api/favorites",
                {
                    credentials: "include"
                }
            );

        if (!resourceResponse.ok) {

            throw new Error(
                "Could not load resource favorites."
            );
        }

        const resourceData =
            await resourceResponse.json();


        let resourceFavorites = [];


        if (Array.isArray(resourceData)) {

            resourceFavorites =
                resourceData;

        } else if (
            Array.isArray(
                resourceData.favorites
            )
        ) {

            resourceFavorites =
                resourceData.favorites;

        } else if (
            Array.isArray(
                resourceData.results
            )
        ) {

            resourceFavorites =
                resourceData.results;
        }


        /*
         * Load NOTE favorites separately.
         */
        const noteResponse =
            await fetch(
                "/api/note-favorites",
                {
                    credentials: "include"
                }
            );


        let noteFavorites = [];


        if (noteResponse.ok) {

            const noteData =
                await noteResponse.json();


            if (
                Array.isArray(
                    noteData.favorites
                )
            ) {

                noteFavorites =
                    noteData.favorites.map(
                        note => ({

                            ...note,

                            type: "note",

                            favorite_id:
                                note.id,

                            note_id:
                                note.note_id

                        })
                    );
            }
        }


        /*
         * Combine both types.
         *
         * Resource favorites remain exactly
         * as returned by /api/favorites.
         */
        favorites = [
            ...resourceFavorites,
            ...noteFavorites
        ];


        renderFavorites();

    } catch (error) {

        console.error(
            "Favorites loading error:",
            error
        );

        showLoadError();
    }
}

    /* =====================================================
       2. RENDER FAVORITES
       ===================================================== */

    function renderFavorites() {

        if (!favoritesGrid) {
            return;
        }


        const filteredFavorites =
            getFilteredFavorites();


        updateCount(
            filteredFavorites.length
        );


        /*
         * No favorites saved at all.
         */

        if (favorites.length === 0) {

            favoritesGrid.innerHTML = "";

            favoritesEmpty.hidden = false;

            favoritesNoResults.hidden = true;

            return;
        }


        /*
         * Favorites exist but search/filter returned
         * nothing.
         */

        if (filteredFavorites.length === 0) {

            favoritesGrid.innerHTML = "";

            favoritesEmpty.hidden = true;

            favoritesNoResults.hidden = false;

            return;
        }


        favoritesEmpty.hidden = true;

        favoritesNoResults.hidden = true;


        favoritesGrid.innerHTML = "";


        filteredFavorites.forEach(
            favorite => {

                const card =
                    createFavoriteCard(
                        favorite
                    );

                favoritesGrid.appendChild(card);
            }
        );
    }


    /* =====================================================
       3. FILTER FAVORITES
       ===================================================== */

    function getFilteredFavorites() {

        return favorites.filter(
            favorite => {

                const type =
                    getFavoriteType(
                        favorite
                    );


                /*
                 * Filter by type.
                 */

                if (
                    currentFilter !== "all" &&
                    type !== currentFilter
                ) {

                    return false;
                }


                /*
                 * Search through useful fields.
                 */

                if (currentSearch) {

                    const searchableText = [

                        favorite.name,

                        favorite.title,

                        favorite.description,

                        favorite.category,

                        favorite.address,

                        favorite.website

                    ]
                        .filter(Boolean)
                        .join(" ")
                        .toLowerCase();


                    if (
                        !searchableText.includes(
                            currentSearch
                        )
                    ) {

                        return false;
                    }
                }


                return true;
            }
        );
    }


    /* =====================================================
       4. DETERMINE FAVORITE TYPE
       ===================================================== */

    function getFavoriteType(favorite) {

    /*
     * NOTE FAVORITE
     */
    if (
        favorite.type === "note" ||
        favorite.note_id
    ) {

        return "note";
    }


    /*
     * The backend may return type as:
     * resource / place
     */

    if (favorite.type) {

        const type =
            String(
                favorite.type
            ).toLowerCase();


        if (
            type.includes("place") ||
            type.includes("location") ||
            type.includes("nearby")
        ) {

            return "place";
        }


        return "resource";
    }


    /*
     * If the object contains map-style fields,
     * treat it as a place.
     */

    if (
        favorite.latitude !== undefined ||
        favorite.longitude !== undefined ||
        favorite.address
    ) {

        /*
         * Resources can also have addresses, so
         * explicitly check common resource fields.
         */

        if (
            favorite.website ||
            favorite.category ||
            favorite.resource_id
        ) {

            return "resource";
        }

        return "place";
    }


    return "resource";
}

    /* =====================================================
       5. CREATE FAVORITE CARD
       ===================================================== */

    function createFavoriteCard(favorite) {

        const type =
            getFavoriteType(
                favorite
            );


        const card =
            document.createElement("article");

        card.className =
            `favorite-card ${type}-card`;


        const name =
            favorite.name ||
            favorite.title ||
            "Untitled";


        const category =
            favorite.category ||
            (
                type === "place"
                    ? "Nearby Place"
                    : "Resource"
            );


        const description =
            favorite.description ||
            (
                type === "place"
                    ? "Saved nearby place."
                    : "Saved study resource."
            );


        const address =
            favorite.address ||
            "";


        const icon =
            getFavoriteIcon(
                favorite,
                type
            );


        const id =
            favorite.favorite_id ||
            favorite.id ||
            favorite.resource_id ||
            favorite.place_id;


        card.innerHTML = `

            <div class="favorite-card-top">

                <div class="favorite-card-icon">
                    <i class="${icon}"></i>
                </div>

                <button
                    type="button"
                    class="remove-favorite-btn"
                    title="Remove from favorites"
                    aria-label="Remove ${escapeHTML(name)} from favorites"
                    data-favorite-id="${escapeHTML(String(id ?? ""))}"
                >
                    <i class="fa-solid fa-heart"></i>
                </button>

            </div>


            <span class="favorite-card-category">
                ${escapeHTML(category)}
            </span>


            <h3>
                ${escapeHTML(name)}
            </h3>


            <p class="favorite-card-description">
                ${escapeHTML(description)}
            </p>


            ${
                address
                    ? `
                        <div class="favorite-card-location">

                            <i class="fa-solid fa-location-dot"></i>

                            <span>
                                ${escapeHTML(address)}
                            </span>

                        </div>
                    `
                    : ""
            }


            <div class="favorite-card-footer">

                <a
                    href="${getFavoriteLink(favorite, type)}"
                    class="favorite-card-link"
                >
                    ${
                        type === "place"
                            ? "View on Map"
                            : "View Resource"
                    }

                    <i class="fa-solid fa-arrow-right"></i>

                </a>

            </div>

        `;


        const removeButton =
            card.querySelector(
                ".remove-favorite-btn"
            );


        removeButton.addEventListener(
            "click",
            () => {

                removeFavorite(
                    favorite,
                    id
                );
            }
        );


        return card;
    }


    /* =====================================================
       6. FAVORITE ICON
       ===================================================== */

    function getFavoriteIcon(
        favorite,
        type
    ) {

        if (type === "note") {
            return "fa-regular fa-note-sticky";
        }

        if (type === "place") {

            const category =
                String(
                    favorite.category || ""
                ).toLowerCase();


            if (
                category.includes("library")
            ) {

                return "fa-solid fa-book-open";
            }


            if (
                category.includes("printing") ||
                category.includes("print")
            ) {

                return "fa-solid fa-print";
            }


            if (
                category.includes("class") ||
                category.includes("course")
            ) {

                return "fa-solid fa-chalkboard-user";
            }


            if (
                category.includes("study")
            ) {

                return "fa-solid fa-book";
            }


            return "fa-solid fa-location-dot";
        }


        const category =
            String(
                favorite.category || ""
            ).toLowerCase();


        if (
            category.includes("java")
        ) {

            return "fa-brands fa-java";
        }


        if (
            category.includes("javascript") ||
            category.includes("js")
        ) {

            return "fa-brands fa-js";
        }


        if (
            category.includes("python")
        ) {

            return "fa-brands fa-python";
        }


        if (
            category.includes("database") ||
            category.includes("sql")
        ) {

            return "fa-solid fa-database";
        }


        if (
            category.includes("web")
        ) {

            return "fa-solid fa-code";
        }


        if (
            category.includes("machine learning") ||
            category.includes("artificial intelligence") ||
            category === "ai"
        ) {

            return "fa-solid fa-robot";
        }


        return "fa-solid fa-book-open";
    }


    /* =====================================================
       7. FAVORITE LINK
       ===================================================== */

    function getFavoriteLink(
    favorite,
    type
) {

    if (type === "note") {

        return "/notes";
    }


    if (type === "place") {

        /*
         * Existing map behavior.
         */

        if (favorite.id) {

            return `/map?place=${encodeURIComponent(
                favorite.id
            )}`;
        }

        return "/map";
    }


    /*
     * Existing resource behavior.
     */

    if (favorite.id) {

        return `/resources?id=${encodeURIComponent(
            favorite.id
        )}`;
    }


    return "/resources";
}

    /* =====================================================
       8. REMOVE FAVORITE
       ===================================================== */

    async function removeFavorite(
    favorite,
    favoriteId
) {

    if (
        favoriteId === undefined ||
        favoriteId === null ||
        favoriteId === ""
    ) {

        showToast(
            "Could not identify this favorite."
        );

        return;
    }


    try {

        const type =
            getFavoriteType(
                favorite
            );


        let deleteUrl;


        /*
         * NOTE FAVORITE
         */
        if (type === "note") {

            deleteUrl =
                `/api/note-favorites/${encodeURIComponent(
                    favorite.note_id
                )}`;

        }

        /*
         * RESOURCE / PLACE FAVORITE
         *
         * Existing behavior remains unchanged.
         */
        else {

            deleteUrl =
                `/api/favorites/${encodeURIComponent(
                    favoriteId
                )}`;
        }


        const response =
            await fetch(
                deleteUrl,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Could not remove favorite."
            );
        }


        /*
         * Remove it from the current page
         * immediately.
         */
        favorites =
            favorites.filter(
                item => {

                    if (
                        type === "note"
                    ) {

                        return String(
                            item.note_id
                        ) !== String(
                            favorite.note_id
                        );
                    }


                    /*
                     * Existing resource behavior.
                     */
                    const itemId =
                        item.favorite_id ??
                        item.id ??
                        item.resource_id ??
                        item.place_id;


                    return String(itemId) !==
                        String(favoriteId);
                }
            );


        renderFavorites();


        showToast(
            "Removed from favorites."
        );


    } catch (error) {

        console.error(
            "Remove favorite error:",
            error
        );

        showToast(
            "Could not remove favorite."
        );
    }
}


    /* =====================================================
       9. SEARCH
       ===================================================== */

    if (favoritesSearch) {

        favoritesSearch.addEventListener(
            "input",
            event => {

                currentSearch =
                    event.target.value
                        .trim()
                        .toLowerCase();

                renderFavorites();
            }
        );
    }


    /* =====================================================
       10. FILTER BUTTONS
       ===================================================== */

    filterButtons.forEach(
        button => {

            button.addEventListener(
                "click",
                () => {

                    filterButtons.forEach(
                        item => {

                            item.classList.remove(
                                "active"
                            );
                        }
                    );


                    button.classList.add(
                        "active"
                    );


                    currentFilter =
                        button.dataset.filter ||
                        "all";


                    renderFavorites();
                }
            );
        }
    );


    /* =====================================================
       11. UPDATE COUNT
       ===================================================== */

    function updateCount(count) {

        if (!favoritesCount) {
            return;
        }


        favoritesCount.textContent =
            `${count} ${
                count === 1
                    ? "saved"
                    : "saved"
            }`;
    }


    /* =====================================================
       12. LOADING STATE
       ===================================================== */

    function showLoading() {

        favoritesEmpty.hidden = true;

        favoritesNoResults.hidden = true;

        favoritesGrid.innerHTML = `

            <div
                class="favorites-loading"
                style="
                    grid-column: 1 / -1;
                    padding: 70px 20px;
                    text-align: center;
                    color: #516345;
                "
            >

                <i
                    class="fa-solid fa-spinner fa-spin"
                    style="
                        font-size: 25px;
                        margin-bottom: 12px;
                    "
                ></i>

                <p
                    style="
                        margin: 0;
                        font-size: 13px;
                        font-weight: 600;
                    "
                >
                    Loading your favorites...
                </p>

            </div>
        `;
    }


    /* =====================================================
       13. LOAD ERROR
       ===================================================== */

    function showLoadError() {

        favoritesGrid.innerHTML = `

            <div
                class="favorites-loading"
                style="
                    grid-column: 1 / -1;
                    padding: 60px 20px;
                    text-align: center;
                "
            >

                <div
                    style="
                        width: 58px;
                        height: 58px;
                        margin: 0 auto 15px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-radius: 50%;
                        background: rgba(139, 44, 61, 0.07);
                        color: #8B2C3D;
                        font-size: 20px;
                    "
                >
                    <i class="fa-solid fa-heart-crack"></i>
                </div>

                <h3
                    style="
                        margin: 0 0 5px;
                        color: #516345;
                        font-family: 'DM Serif Display', serif;
                        font-size: 25px;
                        font-weight: 400;
                    "
                >
                    Couldn't load favorites
                </h3>

                <p
                    style="
                        margin: 0 0 18px;
                        color: rgba(41, 43, 36, 0.55);
                        font-size: 12px;
                    "
                >
                    Please check your connection and try again.
                </p>

                <button
                    type="button"
                    id="retryFavorites"
                    style="
                        padding: 9px 15px;
                        border: none;
                        border-radius: 8px;
                        background: #516345;
                        color: #FFFDF8;
                        font-size: 11px;
                        font-weight: 600;
                        cursor: pointer;
                    "
                >
                    Try Again
                </button>

            </div>
        `;


        favoritesEmpty.hidden = true;

        favoritesNoResults.hidden = true;


        const retryButton =
            document.getElementById(
                "retryFavorites"
            );


        if (retryButton) {

            retryButton.addEventListener(
                "click",
                loadFavorites
            );
        }
    }


    /* =====================================================
       14. TOAST
       ===================================================== */

    let toastTimer = null;


    function showToast(message) {

        if (!toast || !toastMessage) {
            return;
        }


        toastMessage.textContent =
            message;


        toast.classList.add(
            "show"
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
                2500
            );
    }


    /* =====================================================
       15. ESCAPE HTML
       ===================================================== */

    function escapeHTML(value) {

        const div =
            document.createElement("div");

        div.textContent =
            String(value ?? "");

        return div.innerHTML;
    }


    /* =====================================================
       16. INITIALIZE
       ===================================================== */

    loadFavorites();

});