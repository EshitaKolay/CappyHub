document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("resourceSearch");
    const resourceGrid = document.getElementById("resourceGrid");
    const noResults = document.getElementById("noResults");

    if (!searchInput || !resourceGrid) {
        return;
    }

    const cards = Array.from(
        resourceGrid.querySelectorAll(".resource-card")
    );


    /* -------------------------------------------------------
       DATABASE RESOURCE IDs
    ------------------------------------------------------- */

    const resourceIds = {
        "Introduction to Java": 5,
        "Introduction to Information Technology": 6,
        "SQL for Beginners": 7,
        "Microsoft Power BI for Beginners": 8,
        "AI and Big Data": 9,
        "Best Free C++ Courses": 10,
        "MERN Full Stack": 11,
        "JavaScript Tutorial": 12,
        "Machine Learning Tutorial": 13
    };


    /* -------------------------------------------------------
       STORE THE USER'S CURRENT FAVORITES
    ------------------------------------------------------- */

    let savedFavoriteIds = new Set();


    /* -------------------------------------------------------
       UPDATE HEART APPEARANCE
    ------------------------------------------------------- */

    function updateHeart(button, isSaved, name) {

        if (isSaved) {

            button.classList.add("saved");

            button.innerHTML =
                '<i class="fa-solid fa-heart"></i>';

            button.title = "Remove from favorites";

            button.setAttribute(
                "aria-label",
                `Remove ${name} from favorites`
            );

        } else {

            button.classList.remove("saved");

            button.innerHTML =
                '<i class="fa-regular fa-heart"></i>';

            button.title = "Save to favorites";

            button.setAttribute(
                "aria-label",
                `Save ${name} to favorites`
            );
        }
    }


    /* -------------------------------------------------------
       LOAD EXISTING FAVORITES FROM DATABASE
    ------------------------------------------------------- */

    async function loadFavorites() {

        try {

            const response = await fetch(
                "/api/favorites",
                {
                    method: "GET",
                    credentials: "include"
                }
            );


            /*
             * User is not logged in.
             * Leave all hearts empty.
             */
            if (response.status === 401) {
                return;
            }


            const data = await response
                .json()
                .catch(() => ({}));


            if (!response.ok || !data.success) {
                return;
            }


            /*
             * The backend returns the favorite resources.
             */
            savedFavoriteIds = new Set(
                (data.favorites || [])
                    .map(function (favorite) {
                        return Number(favorite.resource_id);
                    })
                    .filter(function (id) {
                        return !Number.isNaN(id);
                    })
            );


            /*
             * Update every heart according to
             * the database.
             */
            cards.forEach(function (card) {

                const titleElement =
                    card.querySelector("h3");

                if (!titleElement) {
                    return;
                }

                const name =
                    titleElement.textContent.trim();

                const resourceId =
                    resourceIds[name];

                const button =
                    card.querySelector(
                        ".resource-favorite-btn"
                    );

                if (!button || !resourceId) {
                    return;
                }


                updateHeart(
                    button,
                    savedFavoriteIds.has(resourceId),
                    name
                );
            });


        } catch (error) {

            console.error(
                "Could not load favorites:",
                error
            );
        }
    }


    /* -------------------------------------------------------
       ADD FAVORITE BUTTON TO EACH RESOURCE CARD
    ------------------------------------------------------- */

    cards.forEach(function (card) {

        const footer =
            card.querySelector(".resource-footer");

        const openLink =
            card.querySelector(".open-resource");


        if (!footer || !openLink) {
            return;
        }


        /*
         * Prevent duplicate buttons.
         */
        if (
            footer.querySelector(
                ".resource-favorite-btn"
            )
        ) {
            return;
        }


        const titleElement =
            card.querySelector("h3");

        const descriptionElement =
            card.querySelector("p");

        const categoryElement =
            card.querySelector(
                ".resource-category"
            );

        const platformElement =
            card.querySelector(".platform");


        const name = titleElement
            ? titleElement.textContent.trim()
            : "Study Resource";


        const description = descriptionElement
            ? descriptionElement.textContent.trim()
            : "";


        const category = categoryElement
            ? categoryElement.textContent.trim()
            : "Study Resource";


        const website = openLink.href;


        const platform = platformElement
            ? platformElement.textContent.trim()
            : "";


        /*
         * Get the real MySQL ID.
         */
        const resourceId =
            resourceIds[name];


        /* ---------------------------------------------------
           CREATE HEART BUTTON
        --------------------------------------------------- */

        const button =
            document.createElement("button");


        button.type = "button";

        button.className =
            "resource-favorite-btn";


        button.innerHTML =
            '<i class="fa-regular fa-heart"></i>';


        updateHeart(
            button,
            false,
            name
        );


        /* ---------------------------------------------------
           HEART CLICK
        --------------------------------------------------- */

        button.addEventListener(
            "click",
            async function (event) {

                event.preventDefault();
                event.stopPropagation();


                if (!resourceId) {

                    alert(
                        "This resource could not be identified."
                    );

                    return;
                }


                button.disabled = true;


                const currentlySaved =
                    savedFavoriteIds.has(
                        resourceId
                    );


                try {

                    /* ==========================================
                       REMOVE FROM FAVORITES
                    ========================================== */

                    if (currentlySaved) {

                        const response =
                            await fetch(
                                `/api/favorites/${resourceId}`,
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

                            alert(
                                "Please log in first."
                            );

                            return;
                        }


                        if (
                            !response.ok ||
                            !data.success
                        ) {

                            throw new Error(
                                data.message ||
                                "Could not remove favorite."
                            );
                        }


                        /*
                         * Remove from our local set.
                         */
                        savedFavoriteIds.delete(
                            resourceId
                        );


                        /*
                         * Change filled heart
                         * back to empty heart.
                         */
                        updateHeart(
                            button,
                            false,
                            name
                        );


                    }

                    /* ==========================================
                       ADD TO FAVORITES
                    ========================================== */

                    else {

                        const response =
                            await fetch(
                                "/api/favorites",
                                {
                                    method: "POST",

                                    headers: {
                                        "Content-Type":
                                            "application/json"
                                    },

                                    credentials: "include",

                                    body: JSON.stringify({

                                        resource_id:
                                            resourceId,

                                        name:
                                            name,

                                        category:
                                            category,

                                        description:
                                            description,

                                        website:
                                            website,

                                        platform:
                                            platform
                                    })
                                }
                            );


                        const data =
                            await response
                                .json()
                                .catch(() => ({}));


                        if (response.status === 401) {

                            alert(
                                "Please log in first to save favorites."
                            );

                            return;
                        }


                        if (
                            !response.ok ||
                            !data.success
                        ) {

                            throw new Error(
                                data.message ||
                                "Could not save favorite."
                            );
                        }


                        /*
                         * Add to our local set.
                         */
                        savedFavoriteIds.add(
                            resourceId
                        );


                        /*
                         * Change empty heart
                         * to filled heart.
                         */
                        updateHeart(
                            button,
                            true,
                            name
                        );
                    }


                } catch (error) {

                    console.error(
                        "Resource favorite error:",
                        error
                    );


                    alert(
                        error.message ||
                        "Could not update favorite."
                    );


                } finally {

                    button.disabled = false;
                }
            }
        );


        /*
         * Add heart to existing footer.
         */
        footer.appendChild(button);
    });


    /* -------------------------------------------------------
       RESOURCE SEARCH
    ------------------------------------------------------- */

    searchInput.addEventListener(
        "input",
        function () {

            const searchTerm =
                searchInput.value
                    .trim()
                    .toLowerCase();


            let visibleCount = 0;


            cards.forEach(function (card) {

                const title =
                    card.dataset.title || "";


                const category =
                    card.dataset.category || "";


                const text =
                    card.textContent || "";


                const searchableText = (
                    title +
                    " " +
                    category +
                    " " +
                    text
                ).toLowerCase();


                const matches =
                    searchableText.includes(
                        searchTerm
                    );


                if (matches) {

                    card.style.display = "";

                    visibleCount++;

                } else {

                    card.style.display = "none";
                }
            });


            if (noResults) {

                noResults.hidden =
                    visibleCount !== 0;
            }
        }
    );


    /* -------------------------------------------------------
       LOAD FAVORITES AFTER CREATING THE BUTTONS
    ------------------------------------------------------- */

    loadFavorites();

});