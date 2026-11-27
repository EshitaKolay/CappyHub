// =========================================================
// CAPPYHUB MAP
// Live OpenStreetMap data + database + demo fallback
// =========================================================

// DEFAULT LOCATION: VIRAR WEST
const DEFAULT_LOCATION = [19.4559, 72.8114];

// VARTAK COLLEGE AREA — APPROXIMATE DEMO CENTER
const VARTAK_LOCATION = [19.3770, 72.8320];

// Search radius used by the frontend
const SEARCH_RADIUS_KM = 5;

// Variables
let map;
let userMarker = null;
let placeMarkers = [];
let routeLine = null;
let currentLocation = null;
let allPlaces = [];
let filteredPlaces = [];
let selectedPlace = null;
let selectedCategory = "All";
let currentDataSource = "None";

// DOM elements
const placeSearch = document.getElementById("placeSearch");
const categoryButtons = document.querySelectorAll(".category-btn");
const currentLocationBtn = document.getElementById("currentLocationBtn");

const locationStatus = document.getElementById("locationStatus");
const locationStatusTitle = document.getElementById("locationStatusTitle");
const locationStatusText = document.getElementById("locationStatusText");

const placesLoading = document.getElementById("placesLoading");
const placesError = document.getElementById("placesError");
const placesErrorText = document.getElementById("placesErrorText");

const resultsView = document.getElementById("resultsView");
const detailsView = document.getElementById("detailsView");

const resultsNumber = document.getElementById("resultsNumber");
const resultsDescription = document.getElementById("resultsDescription");
const resultsList = document.getElementById("resultsList");

const backResultsBtn = document.getElementById("backResultsBtn");

const detailsCategory = document.getElementById("detailsCategory");
const detailsName = document.getElementById("detailsName");
const detailsDescription = document.getElementById("detailsDescription");
const detailsAddress = document.getElementById("detailsAddress");
const detailsDistance = document.getElementById("detailsDistance");
const detailsPhone = document.getElementById("detailsPhone");
const detailsWebsite = document.getElementById("detailsWebsite");

const phoneDetailRow = document.getElementById("phoneDetailRow");
const websiteDetailRow = document.getElementById("websiteDetailRow");

const favoriteBtn = document.getElementById("favoriteBtn");
const directionsBtn = document.getElementById("directionsBtn");
const favoriteMessage = document.getElementById("favoriteMessage");

const mapCount = document.getElementById("mapCount");
const mapSelectedCard = document.getElementById("mapSelectedCard");
const closeSelectedCard = document.getElementById("closeSelectedCard");

const selectedCardCategory = document.getElementById("selectedCardCategory");
const selectedCardName = document.getElementById("selectedCardName");
const selectedCardDistance = document.getElementById("selectedCardDistance");

// Category icons
const categoryIcons = {
    "Libraries": "fa-solid fa-book",
    "Study Space": "fa-solid fa-mug-hot",
    "Printing Shops": "fa-solid fa-print",
    "Classes": "fa-solid fa-graduation-cap"
};

// =========================================================
// DEMO DATA
// These are illustrative entries, not verified businesses.
// Coordinates are approximate and intended for demonstration.
// =========================================================

const DEMO_PLACES = [
    // -----------------------------------------------------
    // VIRAR WEST / VIRAR AREA
    // -----------------------------------------------------

    {
        id: "demo-virar-1",
        name: "Demo Reading Library",
        category: "Libraries",
        description: "Sample library entry for demonstrating CappyHub.",
        address: "Virar West — approximate demo location",
        latitude: 19.4550,
        longitude: 72.8120,
        phone: "",
        website: "",
        source: "Demo Data",
        is_demo: true
    },
    {
        id: "demo-virar-2",
        name: "Demo Student Study Cafe",
        category: "Study Space",
        description: "Sample study-space entry for demonstrating CappyHub.",
        address: "Virar West — approximate demo location",
        latitude: 19.4590,
        longitude: 72.8170,
        phone: "",
        website: "",
        source: "Demo Data",
        is_demo: true
    },
    {
        id: "demo-virar-3",
        name: "Demo Printing Centre",
        category: "Printing Shops",
        description: "Sample printing-shop entry for demonstrating CappyHub.",
        address: "Virar West — approximate demo location",
        latitude: 19.4500,
        longitude: 72.8080,
        phone: "",
        website: "",
        source: "Demo Data",
        is_demo: true
    },
    {
        id: "demo-virar-4",
        name: "Demo Learning Classes",
        category: "Classes",
        description: "Sample educational-class entry for demonstrating CappyHub.",
        address: "Virar — approximate demo location",
        latitude: 19.4630,
        longitude: 72.8230,
        phone: "",
        website: "",
        source: "Demo Data",
        is_demo: true
    },
    {
        id: "demo-virar-5",
        name: "Demo Computer Study Space",
        category: "Study Space",
        description: "Sample computer-study-space entry for demonstrating CappyHub.",
        address: "Virar East — approximate demo location",
        latitude: 19.4520,
        longitude: 72.8250,
        phone: "",
        website: "",
        source: "Demo Data",
        is_demo: true
    },

    // -----------------------------------------------------
    // VARTAK COLLEGE / VASAI AREA
    // Approximate coordinates for presentation testing.
    // -----------------------------------------------------

    {
        id: "demo-vartak-1",
        name: "Demo Library — Vartak Area",
        category: "Libraries",
        description: "Illustrative library entry near the Vartak demo area.",
        address: "Vartak College area, Vasai — approximate demo location",
        latitude: 19.3780,
        longitude: 72.8320,
        phone: "",
        website: "",
        source: "Demo Data",
        is_demo: true
    },
    {
        id: "demo-vartak-2",
        name: "Demo Study Space — Vartak Area",
        category: "Study Space",
        description: "Illustrative study-space entry near the Vartak demo area.",
        address: "Vartak College area, Vasai — approximate demo location",
        latitude: 19.3740,
        longitude: 72.8290,
        phone: "",
        website: "",
        source: "Demo Data",
        is_demo: true
    },
    {
        id: "demo-vartak-3",
        name: "Demo Printing Shop — Vartak Area",
        category: "Printing Shops",
        description: "Illustrative printing-shop entry near the Vartak demo area.",
        address: "Vartak College area, Vasai — approximate demo location",
        latitude: 19.3800,
        longitude: 72.8370,
        phone: "",
        website: "",
        source: "Demo Data",
        is_demo: true
    },
    {
        id: "demo-vartak-4",
        name: "Demo Classes — Vartak Area",
        category: "Classes",
        description: "Illustrative classes entry near the Vartak demo area.",
        address: "Vartak College area, Vasai — approximate demo location",
        latitude: 19.3710,
        longitude: 72.8350,
        phone: "",
        website: "",
        source: "Demo Data",
        is_demo: true
    },
    {
        id: "demo-vartak-5",
        name: "Demo Computer Learning Space",
        category: "Study Space",
        description: "Illustrative computer-learning entry for the demo.",
        address: "Vartak College area, Vasai — approximate demo location",
        latitude: 19.3820,
        longitude: 72.8270,
        phone: "",
        website: "",
        source: "Demo Data",
        is_demo: true
    }
];

// =========================================================
// INITIALIZE MAP
// =========================================================

function initializeMap() {
    if (typeof L === "undefined") {
        showError("The map library could not load. Check your internet connection.");
        updateLocationStatus(
            "Map unavailable",
            "Leaflet could not be loaded."
        );
        return;
    }

    map = L.map("map", {
        zoomControl: true
    }).setView(DEFAULT_LOCATION, 14);

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            attribution: "&copy; OpenStreetMap contributors"
        }
    ).addTo(map);

    requestCurrentLocation();
}

// =========================================================
// CHECK SUPPORTED VASAI-VIRAR AREA
// =========================================================

function isInsideSupportedArea(latitude, longitude) {
    return (
        latitude >= 19.35 &&
        latitude <= 19.58 &&
        longitude >= 72.72 &&
        longitude <= 72.95
    );
}

// =========================================================
// USER LOCATION
// =========================================================

function requestCurrentLocation() {
    updateLocationStatus(
        "Getting your location...",
        "Please allow location access if prompted."
    );

    if (!navigator.geolocation) {
        useDefaultLocation(
            "Location is unavailable in this browser. Using Virar demo area."
        );
        return;
    }

    navigator.geolocation.getCurrentPosition(
        function (position) {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            if (!isInsideSupportedArea(latitude, longitude)) {
                useDefaultLocation(
                    "Outside the supported area. Using the Virar demo location."
                );
                return;
            }

            currentLocation = [latitude, longitude];

            showUserLocation(latitude, longitude);

            map.setView(currentLocation, 14);

            updateLocationStatus(
                "Location found",
                "Showing resources within the search radius."
            );

            loadPlaces();
        },

        function (error) {
            console.warn("Geolocation error:", error);

            useDefaultLocation(
                "Location permission unavailable. Using the Virar demo location."
            );
        },

        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 300000
        }
    );
}

// =========================================================
// DEFAULT LOCATION
// =========================================================

function useDefaultLocation(message = "") {
    currentLocation = [
        DEFAULT_LOCATION[0],
        DEFAULT_LOCATION[1]
    ];

    showUserLocation(
        DEFAULT_LOCATION[0],
        DEFAULT_LOCATION[1]
    );

    map.setView(DEFAULT_LOCATION, 14);

    updateLocationStatus(
        "Virar demo area",
        message || "Showing resources near the default Virar location."
    );

    loadPlaces();
}

// =========================================================
// LOCATION STATUS
// =========================================================

function updateLocationStatus(title, text) {
    if (locationStatusTitle) {
        locationStatusTitle.textContent = title;
    }

    if (locationStatusText) {
        locationStatusText.textContent = text;
    }

    if (locationStatus) {
        locationStatus.classList.add("active");
    }
}

// =========================================================
// USER MARKER
// =========================================================

function showUserLocation(latitude, longitude) {
    if (!map) {
        return;
    }

    if (userMarker) {
        map.removeLayer(userMarker);
    }

    const icon = L.divIcon({
        className: "cappyhub-user-marker",
        html: `
            <div class="user-location-marker">
                <i class="fa-solid fa-location-dot"></i>
            </div>
        `,
        iconSize: [38, 38],
        iconAnchor: [19, 38]
    });

    userMarker = L.marker(
        [latitude, longitude],
        { icon: icon }
    ).addTo(map);

    userMarker.bindPopup("<strong>Your selected location</strong>");
}

// =========================================================
// LOAD PLACES
// =========================================================

async function loadPlaces() {
    if (!currentLocation || !map) {
        return;
    }

    showLoading(true);
    hideError();

    if (resultsList) {
        resultsList.innerHTML = `
            <div class="results-loading">
                <i class="fa-solid fa-spinner fa-spin"></i>
                <p>Loading results...</p>
                <span>Finding resources near your location.</span>
            </div>
        `;
    }

    if (resultsDescription) {
        resultsDescription.textContent =
            "Searching for nearby resources...";
    }

    clearPlaceMarkers();
    clearRoute();

    selectedPlace = null;
    hideSelectedCard();

    const params = new URLSearchParams();

    params.set("lat", currentLocation[0]);
    params.set("lon", currentLocation[1]);
    params.set("category", selectedCategory);
    params.set("search", "");

    try {
        const response = await fetch(
            `/api/nearby?${params.toString()}`
        );

        let data = {};

        try {
            data = await response.json();
        } catch {
            throw new Error("The server returned an invalid response.");
        }

        if (!response.ok || !data.success) {
            throw new Error(
                data.error ||
                data.message ||
                "Unable to load nearby places."
            );
        }

        const receivedPlaces = Array.isArray(data.places)
            ? data.places
            : Array.isArray(data.resources)
                ? data.resources
                : Array.isArray(data.data)
                    ? data.data
                    : [];

        const normalized = receivedPlaces
            .map(normalizePlace)
            .filter(isValidPlace);

        // Keep only records within the selected location's radius.
        const nearbyPlaces = filterByRadius(normalized);

        // When the server reports a live-data fallback, supplement
        // saved results with demo entries if appropriate.
        if (data.fallback === true) {
            const combined = mergePlaces(
                nearbyPlaces,
                getNearbyDemoPlaces()
            );

            allPlaces = combined;
            currentDataSource = "Fallback";
        } else if (nearbyPlaces.length > 0) {
            // Live places are available.
            allPlaces = nearbyPlaces;
            currentDataSource = "OpenStreetMap";
        } else {
            // A successful response with no nearby places is still
            // an opportunity to show clearly labelled demo entries.
            allPlaces = getNearbyDemoPlaces();
            currentDataSource = "Demo Data";
        }

        if (allPlaces.length === 0) {
            updateLocationStatus(
                "No nearby places",
                "No saved or demo places were found within 5 km."
            );
        } else if (currentDataSource === "Fallback") {
            updateLocationStatus(
                "Fallback resources",
                "Showing saved and demo places near your selected location."
            );
        } else if (currentDataSource === "Demo Data") {
            updateLocationStatus(
                "Demo mode",
                "Showing illustrative sample places near your location."
            );
        } else {
            updateLocationStatus(
                "Live resources",
                "Showing places returned by OpenStreetMap."
            );
        }

        applySearch();

    } catch (error) {
        console.error("Place loading error:", error);

        // If the backend is unavailable, still allow the map to
        // demonstrate its search, category and marker features.
        allPlaces = getNearbyDemoPlaces();
        currentDataSource = "Demo Data";

        updateLocationStatus(
            "Demo mode",
            "Live data is unavailable. Showing illustrative sample places."
        );

        if (allPlaces.length === 0) {
            showError(
                "Live data is unavailable and no demo places are within 5 km."
            );
        } else {
            hideError();
        }

        applySearch();

    } finally {
        showLoading(false);
    }
}

// =========================================================
// NORMALIZE PLACE
// =========================================================

function normalizePlace(place) {
    return {
        id: place.id ?? null,
        osm_id: place.osm_id ?? null,
        name: place.name || "Unnamed place",
        category:
            place.category ||
            place.display_category ||
            "Other",
        description: place.description || "",
        address: place.address || "",
        latitude: Number(place.latitude),
        longitude: Number(place.longitude),
        phone: place.phone || "",
        website: place.website || "",
        source: place.source || "OpenStreetMap",
        is_demo:
            place.is_demo === true ||
            place.source === "Demo Data"
    };
}

// =========================================================
// VALIDATE PLACE
// =========================================================

function isValidPlace(place) {
    return (
        Number.isFinite(place.latitude) &&
        Number.isFinite(place.longitude) &&
        place.latitude >= -90 &&
        place.latitude <= 90 &&
        place.longitude >= -180 &&
        place.longitude <= 180
    );
}

// =========================================================
// DISTANCE FILTER
// =========================================================

function filterByRadius(places) {
    if (!currentLocation) {
        return [];
    }

    return places.filter(function (place) {
        const distance = calculateDistance(
            currentLocation[0],
            currentLocation[1],
            place.latitude,
            place.longitude
        );

        return distance <= SEARCH_RADIUS_KM;
    });
}

// =========================================================
// GET NEARBY DEMO PLACES
// =========================================================

function getNearbyDemoPlaces() {
    if (!currentLocation) {
        return [];
    }

    return filterByRadius(
        DEMO_PLACES.map(normalizePlace)
    );
}

// =========================================================
// MERGE DATABASE AND DEMO PLACES
// =========================================================

function mergePlaces(savedPlaces, demoPlaces) {
    const result = [...savedPlaces];
    const existingKeys = new Set();

    result.forEach(function (place) {
        existingKeys.add(
            `${place.name.toLowerCase()}|${place.latitude.toFixed(5)}|${place.longitude.toFixed(5)}`
        );
    });

    demoPlaces.forEach(function (place) {
        const key =
            `${place.name.toLowerCase()}|${place.latitude.toFixed(5)}|${place.longitude.toFixed(5)}`;

        if (!existingKeys.has(key)) {
            result.push(place);
            existingKeys.add(key);
        }
    });

    return result;
}

// =========================================================
// ADD PLACE MARKERS
// =========================================================

function addPlaceMarkers(places) {
    places.forEach(function (place) {
        if (!isValidPlace(place)) {
            return;
        }

        const icon = createPlaceIcon(place.category);

        const marker = L.marker(
            [place.latitude, place.longitude],
            { icon: icon }
        ).addTo(map);

        const markerLabel = place.is_demo
            ? `${place.name} (Demo data)`
            : place.name;

        marker.bindTooltip(
            escapeHtml(markerLabel),
            {
                direction: "top",
                offset: [0, -15]
            }
        );

        marker.on("click", function () {
            selectPlace(place);
        });

        placeMarkers.push(marker);
        place._marker = marker;
    });
}

// =========================================================
// CREATE PLACE ICON
// =========================================================

function createPlaceIcon(category) {
    const iconClass =
        categoryIcons[category] ||
        "fa-solid fa-location-dot";

    return L.divIcon({
        className: "cappyhub-place-marker",
        html: `
            <div class="place-marker">
                <i class="${iconClass}"></i>
            </div>
        `,
        iconSize: [42, 42],
        iconAnchor: [21, 42],
        popupAnchor: [0, -42]
    });
}

// =========================================================
// CLEAR PLACE MARKERS
// =========================================================

function clearPlaceMarkers() {
    if (!map) {
        return;
    }

    placeMarkers.forEach(function (marker) {
        map.removeLayer(marker);
    });

    placeMarkers = [];

    allPlaces.forEach(function (place) {
        delete place._marker;
    });
}

// =========================================================
// RENDER RESULTS
// =========================================================

function renderPlaces() {
    if (!resultsList) {
        return;
    }

    resultsList.innerHTML = "";

    if (resultsNumber) {
        resultsNumber.textContent = filteredPlaces.length;
    }

    if (mapCount) {
        mapCount.innerHTML = `
            <i class="fa-solid fa-location-dot"></i>
            <span>${filteredPlaces.length} places</span>
        `;
    }

    if (resultsDescription) {
        if (filteredPlaces.length === 0) {
            resultsDescription.textContent =
                "No resources found within 5 km.";
        } else if (currentDataSource === "Fallback") {
            resultsDescription.textContent =
                "Showing saved and demo resources near your location.";
        } else if (currentDataSource === "Demo Data") {
            resultsDescription.textContent =
                "Showing illustrative demo resources near your location.";
        } else {
            resultsDescription.textContent =
                "Showing nearby resources from live map data.";
        }
    }

    if (filteredPlaces.length === 0) {
        const searchText = placeSearch
            ? placeSearch.value.trim()
            : "";

        resultsList.innerHTML = `
            <div class="empty-results">
                <i class="fa-solid fa-magnifying-glass"></i>
                <h3>No places found</h3>
                <p>
                    ${
                        searchText
                            ? `No nearby places match "${escapeHtml(searchText)}". Try another search.`
                            : "Try another category or select a different location."
                    }
                </p>
            </div>
        `;

        return;
    }

    filteredPlaces.forEach(function (place) {
        const card = createResultCard(place);
        resultsList.appendChild(card);
    });
}

// =========================================================
// CREATE RESULT CARD
// =========================================================

function createResultCard(place) {
    const card = document.createElement("div");
    card.className = "result-card";

    const distance = calculateDistance(
        currentLocation[0],
        currentLocation[1],
        place.latitude,
        place.longitude
    );

    const demoLabel = place.is_demo
        ? `<span class="result-distance">Demo data · approximate location</span>`
        : "";

    card.innerHTML = `
        <div class="result-card-icon">
            <i class="${
                categoryIcons[place.category] ||
                "fa-solid fa-location-dot"
            }"></i>
        </div>

        <div class="result-card-content">
            <div class="result-card-category">
                ${escapeHtml(place.category)}
            </div>

            <h3>${escapeHtml(place.name)}</h3>

            <p>
                ${escapeHtml(
                    place.address ||
                    place.description ||
                    "Location available on map."
                )}
            </p>

            <span class="result-distance">
                <i class="fa-solid fa-location-arrow"></i>
                ${formatDistance(distance)}
            </span>

            ${demoLabel}
        </div>
    `;

    card.addEventListener("click", function () {
        selectPlace(place);
    });

    return card;
}

// =========================================================
// SELECT PLACE
// =========================================================

function selectPlace(place) {
    selectedPlace = place;

    map.setView(
        [place.latitude, place.longitude],
        16,
        { animate: true }
    );

    drawRoute(place);
    showDetails(place);
    showSelectedCard(place);
}

// =========================================================
// SHOW DETAILS
// =========================================================

function showDetails(place) {
    if (resultsView) {
        resultsView.style.display = "none";
    }

    if (detailsView) {
        detailsView.classList.remove("hidden");
        detailsView.style.display = "block";
    }

    if (detailsCategory) {
        detailsCategory.textContent = place.is_demo
            ? `${place.category} · Demo`
            : place.category;
    }

    if (detailsName) {
        detailsName.textContent = place.name;
    }

    if (detailsDescription) {
        detailsDescription.textContent =
            place.is_demo
                ? `${place.description} This is illustrative demo data, not a verified business.`
                : place.description || "No description available.";
    }

    if (detailsAddress) {
        detailsAddress.textContent =
            place.address || "Address not available.";
    }

    const distance = calculateDistance(
        currentLocation[0],
        currentLocation[1],
        place.latitude,
        place.longitude
    );

    if (detailsDistance) {
        detailsDistance.textContent = formatDistance(distance);
    }

    if (place.phone && phoneDetailRow && detailsPhone) {
        phoneDetailRow.style.display = "flex";
        detailsPhone.textContent = place.phone;
    } else if (phoneDetailRow) {
        phoneDetailRow.style.display = "none";
    }

    if (place.website && websiteDetailRow && detailsWebsite) {
        websiteDetailRow.style.display = "flex";
        detailsWebsite.textContent = cleanWebsite(place.website);
        detailsWebsite.href = normalizeWebsite(place.website);
        detailsWebsite.target = "_blank";
        detailsWebsite.rel = "noopener noreferrer";
    } else if (websiteDetailRow) {
        websiteDetailRow.style.display = "none";
    }

    if (favoriteMessage) {
        favoriteMessage.textContent = place.is_demo
            ? "Demo entries are not real businesses."
            : "";
    }

    // Do not allow demo entries to be saved as actual favorites.
    if (favoriteBtn) {
        favoriteBtn.disabled = place.is_demo;
        favoriteBtn.title = place.is_demo
            ? "Demo entries cannot be saved as real places."
            : "Add to favorites";
    }
}

// =========================================================
// BACK TO RESULTS
// =========================================================

if (backResultsBtn) {
    backResultsBtn.addEventListener("click", function () {
        if (detailsView) {
            detailsView.style.display = "none";
        }

        if (resultsView) {
            resultsView.style.display = "block";
        }

        clearRoute();
        hideSelectedCard();
        selectedPlace = null;

        if (favoriteBtn) {
            favoriteBtn.disabled = false;
        }
    });
}

// =========================================================
// SHOW SELECTED MAP CARD
// =========================================================

function showSelectedCard(place) {
    if (!mapSelectedCard) {
        return;
    }

    const distance = calculateDistance(
        currentLocation[0],
        currentLocation[1],
        place.latitude,
        place.longitude
    );

    if (selectedCardCategory) {
        selectedCardCategory.textContent = place.is_demo
            ? `${place.category} · Demo`
            : place.category;
    }

    if (selectedCardName) {
        selectedCardName.textContent = place.name;
    }

    if (selectedCardDistance) {
        selectedCardDistance.textContent = formatDistance(distance);
    }

    mapSelectedCard.classList.remove("hidden");
    mapSelectedCard.style.display = "block";
}

// =========================================================
// HIDE SELECTED CARD
// =========================================================

function hideSelectedCard() {
    if (mapSelectedCard) {
        mapSelectedCard.style.display = "none";
    }
}

// =========================================================
// CLOSE SELECTED CARD
// =========================================================

if (closeSelectedCard) {
    closeSelectedCard.addEventListener("click", function () {
        hideSelectedCard();
        clearRoute();
        selectedPlace = null;

        if (detailsView && resultsView) {
            detailsView.style.display = "none";
            resultsView.style.display = "block";
        }

        if (favoriteBtn) {
            favoriteBtn.disabled = false;
        }
    });
}

// =========================================================
// DRAW ROUTE
// =========================================================

async function drawRoute(place) {
    clearRoute();

    if (!currentLocation) {
        return;
    }

    const startLat = currentLocation[0];
    const startLon = currentLocation[1];
    const endLat = place.latitude;
    const endLon = place.longitude;

    try {
        const response = await fetch(
            `https://router.project-osrm.org/route/v1/driving/` +
            `${startLon},${startLat};${endLon},${endLat}` +
            `?overview=full&geometries=geojson`
        );

        if (!response.ok) {
            throw new Error("Directions service unavailable.");
        }

        const data = await response.json();

        if (
            data.code !== "Ok" ||
            !data.routes ||
            !data.routes.length
        ) {
            drawStraightLine(place);
            return;
        }

        const coordinates = data.routes[0]
            .geometry
            .coordinates
            .map(function (coord) {
                return [coord[1], coord[0]];
            });

        routeLine = L.polyline(
            coordinates,
            {
                weight: 5,
                opacity: 0.85
            }
        ).addTo(map);

        map.fitBounds(
            routeLine.getBounds(),
            {
                padding: [50, 50]
            }
        );

    } catch (error) {
        console.warn("Route service failed:", error);
        drawStraightLine(place);
    }
}

// =========================================================
// STRAIGHT LINE FALLBACK
// =========================================================

function drawStraightLine(place) {
    if (!currentLocation) {
        return;
    }

    routeLine = L.polyline(
        [
            currentLocation,
            [place.latitude, place.longitude]
        ],
        {
            weight: 4,
            dashArray: "8 8",
            opacity: 0.75
        }
    ).addTo(map);

    map.fitBounds(
        routeLine.getBounds(),
        {
            padding: [50, 50]
        }
    );
}

// =========================================================
// CLEAR ROUTE
// =========================================================

function clearRoute() {
    if (routeLine && map) {
        map.removeLayer(routeLine);
        routeLine = null;
    }
}

// =========================================================
// DIRECTIONS BUTTON
// =========================================================

if (directionsBtn) {
    directionsBtn.addEventListener("click", function () {
        if (!selectedPlace || !currentLocation) {
            return;
        }

        const origin =
            `${currentLocation[0]},${currentLocation[1]}`;

        const destination =
            `${selectedPlace.latitude},${selectedPlace.longitude}`;

        const url =
            "https://www.google.com/maps/dir/" +
            `${origin}/${destination}`;

        window.open(url, "_blank", "noopener,noreferrer");
    });
}

// =========================================================
// FAVORITES
// =========================================================

if (favoriteBtn) {
    favoriteBtn.addEventListener("click", async function () {
        if (!selectedPlace || selectedPlace.is_demo) {
            return;
        }

        try {
            favoriteBtn.disabled = true;

            const response = await fetch(
                "/api/favorites",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(selectedPlace)
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                if (favoriteMessage) {
                    favoriteMessage.textContent =
                        "Please log in first.";
                }
                return;
            }

            if (!data.success) {
                throw new Error(
                    data.message ||
                    "Could not save favorite."
                );
            }

            if (favoriteMessage) {
                favoriteMessage.textContent =
                    data.already_favorite
                        ? "Already in your favorites."
                        : "Added to favorites.";
            }

        } catch (error) {
            console.error("Favorite error:", error);

            if (favoriteMessage) {
                favoriteMessage.textContent =
                    error.message ||
                    "Could not save favorite.";
            }

        } finally {
            if (favoriteBtn && selectedPlace && !selectedPlace.is_demo) {
                favoriteBtn.disabled = false;
            }
        }
    });
}

// =========================================================
// CATEGORY BUTTONS
// =========================================================

categoryButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        categoryButtons.forEach(function (btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedCategory =
            button.dataset.category || "All";

        loadPlaces();
    });
});

// =========================================================
// CURRENT LOCATION BUTTON
// =========================================================

if (currentLocationBtn) {
    currentLocationBtn.addEventListener("click", function () {
        requestCurrentLocation();
    });
}

// =========================================================
// SEARCH
// =========================================================

let searchTimer = null;

if (placeSearch) {
    placeSearch.addEventListener("input", function () {
        clearTimeout(searchTimer);

        searchTimer = setTimeout(function () {
            applySearch();
        }, 300);
    });
}

// =========================================================
// APPLY SEARCH AND CATEGORY
// =========================================================

function applySearch() {
    const searchText = placeSearch
        ? placeSearch.value.trim().toLowerCase()
        : "";

    filteredPlaces = allPlaces.filter(function (place) {
        const matchesCategory =
            selectedCategory === "All" ||
            place.category.toLowerCase() ===
                selectedCategory.toLowerCase();

        const searchableText = [
            place.name,
            place.category,
            place.address,
            place.description,
            place.source
        ].join(" ").toLowerCase();

        const matchesSearch =
            !searchText || searchableText.includes(searchText);

        return matchesCategory && matchesSearch;
    });

    clearPlaceMarkers();
    addPlaceMarkers(filteredPlaces);
    renderPlaces();
}

// =========================================================
// LOADING
// =========================================================

function showLoading(isLoading) {
    if (!placesLoading) {
        return;
    }

    if (isLoading) {
        placesLoading.style.display = "flex";

        placesLoading.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            <span>Finding nearby places...</span>
        `;
    } else {
        placesLoading.style.display = "none";
    }
}

// =========================================================
// ERROR
// =========================================================

function showError(message) {
    if (placesError) {
        placesError.style.display = "block";
    }

    if (placesErrorText) {
        placesErrorText.textContent = message;
    }
}

function hideError() {
    if (placesError) {
        placesError.style.display = "none";
    }
}

// =========================================================
// DISTANCE CALCULATION
// =========================================================

function calculateDistance(lat1, lon1, lat2, lon2) {
    const earthRadius = 6371;

    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) ** 2;

    const boundedA = Math.min(1, Math.max(0, a));

    const c = 2 * Math.atan2(
        Math.sqrt(boundedA),
        Math.sqrt(1 - boundedA)
    );

    return earthRadius * c;
}

// =========================================================
// RADIANS
// =========================================================

function toRadians(degrees) {
    return degrees * Math.PI / 180;
}

// =========================================================
// FORMAT DISTANCE
// =========================================================

function formatDistance(distance) {
    if (
        distance === null ||
        distance === undefined ||
        !Number.isFinite(distance)
    ) {
        return "";
    }

    if (distance < 1) {
        return Math.round(distance * 1000) + " m";
    }

    return distance.toFixed(1) + " km";
}

// =========================================================
// WEBSITE HELPERS
// =========================================================

function normalizeWebsite(website) {
    if (!website) {
        return "#";
    }

    if (/^https?:\/\//i.test(website)) {
        return website;
    }

    return "https://" + website;
}

function cleanWebsite(website) {
    return String(website || "")
        .replace(/^https?:\/\//i, "")
        .replace(/\/$/, "");
}

// =========================================================
// HTML ESCAPE
// =========================================================

function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = value ?? "";
    return div.innerHTML;
}

// =========================================================
// START MAP
// =========================================================

document.addEventListener("DOMContentLoaded", function () {
    initializeMap();
});