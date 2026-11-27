from flask import Flask, send_from_directory, jsonify, request, session
from werkzeug.security import generate_password_hash, check_password_hash

import mysql.connector
from dotenv import load_dotenv

import os
import json

from urllib.request import Request, urlopen
from urllib.parse import urlencode
from urllib.error import HTTPError, URLError


load_dotenv()


app = Flask(
    __name__,
    static_folder="public",
    static_url_path=""
)

app.secret_key = os.getenv("SECRET_KEY")


# =========================================================
# DATABASE CONNECTION
# =========================================================

def get_db_connection():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT")),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME")
    )


# =========================================================
# HOME PAGE
# =========================================================

@app.route("/")
def home():
    return send_from_directory(
        "public",
        "index.html"
    )


# =========================================================
# DATABASE TEST
# =========================================================

@app.route("/test-db")
def test_db():

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("SELECT DATABASE();")

        database = cursor.fetchone()[0]

        cursor.close()
        connection.close()

        return f"Database connected successfully: {database}"

    except Exception as e:

        return (
            f"Database connection failed: {e}",
            500
        )


# =========================================================
# AUTHENTICATION
# =========================================================

@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    email = data.get("email", "").strip()
    username = data.get("username", "").strip()
    password = data.get("password", "")

    if not email or not username or not password:
        return jsonify({"success": False, "message": "All fields are required."}), 400

    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""SELECT id FROM users WHERE email = %s OR username = %s LIMIT 1""", (email, username))
        if cursor.fetchone():
            return jsonify({"success": False, "message": "Email or username already exists."}), 409
        password_hash = generate_password_hash(password)
        cursor.execute("""INSERT INTO users (email, username, password_hash) VALUES (%s, %s, %s)""", (email, username, password_hash))
        connection.commit()
        return jsonify({"success": True, "message": "Account created successfully."}), 201
    except Exception as e:
        if connection: connection.rollback()
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        if cursor: cursor.close()
        if connection: connection.close()

@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    identifier = data.get("identifier", "").strip()
    password = data.get("password", "")

    if not identifier or not password:
        return jsonify({"success": False, "message": "Please enter your login details."}), 400

    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""SELECT id, email, username, password_hash FROM users WHERE email = %s OR username = %s LIMIT 1""", (identifier, identifier))
        user = cursor.fetchone()
        if not user or not check_password_hash(user["password_hash"], password):
            return jsonify({"success": False, "message": "Invalid email/username or password."}), 401
        session["user_id"] = user["id"]
        session["username"] = user["username"]
        return jsonify({"success": True, "message": "Login successful.", "username": user["username"]})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        if cursor: cursor.close()
        if connection: connection.close()



# =========================================================
# CATEGORY CONVERSION
# =========================================================

def display_category(category):

    category = (
        category or ""
    ).lower().strip()


    if category == "library":

        return "Libraries"


    if category in [
        "cafe",
        "computer",
        "coworking",
        "study space"
    ]:

        return "Study Space"


    if category in [
        "printing",
        "printing shop",
        "copyshop"
    ]:

        return "Printing Shops"


    if category in [
        "course",
        "class",
        "school",
        "college",
        "university",
        "training"
    ]:

        return "Classes"


    return "Other"


# =========================================================
# DATABASE RESOURCES
# =========================================================

@app.route("/api/resources")
def get_resources():

    connection = None
    cursor = None

    try:

        connection = get_db_connection()

        cursor = connection.cursor(
            dictionary=True
        )


        cursor.execute("""
            SELECT
                id,
                name,
                category,
                description,
                address,
                latitude,
                longitude,
                phone,
                website
            FROM resources
            WHERE latitude IS NOT NULL
              AND longitude IS NOT NULL
            ORDER BY name
        """)


        resources = cursor.fetchall()


        for resource in resources:

            resource["display_category"] = (
                display_category(
                    resource.get("category")
                )
            )

            resource["source"] = "cappyhub"


        return jsonify({
            "success": True,
            "resources": resources
        })


    except Exception as e:

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# SINGLE RESOURCE
# =========================================================

@app.route("/api/resources/<int:resource_id>")
def get_resource(resource_id):

    connection = None
    cursor = None

    try:

        connection = get_db_connection()

        cursor = connection.cursor(
            dictionary=True
        )


        cursor.execute("""
            SELECT
                id,
                name,
                category,
                description,
                address,
                latitude,
                longitude,
                phone,
                website
            FROM resources
            WHERE id = %s
            LIMIT 1
        """, (resource_id,))


        resource = cursor.fetchone()


        if not resource:

            return jsonify({
                "success": False,
                "message": "Resource not found."
            }), 404


        resource["display_category"] = (
            display_category(
                resource.get("category")
            )
        )

        resource["source"] = "cappyhub"


        return jsonify({
            "success": True,
            "resource": resource
        })


    except Exception as e:

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# VASAI-VIRAR MAP
# =========================================================

VASAI_VIRAR_BOUNDS = {

    "south": 19.35,

    "west": 72.72,

    "north": 19.58,

    "east": 72.95
}


def is_inside_vasai_virar(
    latitude,
    longitude
):

    return (
        VASAI_VIRAR_BOUNDS["south"]
        <= latitude
        <= VASAI_VIRAR_BOUNDS["north"]

        and

        VASAI_VIRAR_BOUNDS["west"]
        <= longitude
        <= VASAI_VIRAR_BOUNDS["east"]
    )


# =========================================================
# OPENSTREETMAP CATEGORY FILTERS
# =========================================================

OVERPASS_CATEGORY_FILTERS = {

    "Libraries": """
        nwr["amenity"="library"]
        (around:{radius},{lat},{lon});
    """,


    "Study Space": """
        (
            nwr["amenity"="cafe"]
            (around:{radius},{lat},{lon});

            nwr["office"="coworking"]
            (around:{radius},{lat},{lon});

            nwr["amenity"="library"]
            (around:{radius},{lat},{lon});
        );
    """,


    "Printing Shops": """
        (
            nwr["shop"="copyshop"]
            (around:{radius},{lat},{lon});

            nwr["shop"="printing"]
            (around:{radius},{lat},{lon});
        );
    """,


    "Classes": """
        (
            nwr["amenity"="school"]
            (around:{radius},{lat},{lon});

            nwr["amenity"="college"]
            (around:{radius},{lat},{lon});

            nwr["amenity"="university"]
            (around:{radius},{lat},{lon});

            nwr["amenity"="training"]
            (around:{radius},{lat},{lon});
        );
    """
}


# =========================================================
# REAL OPENSTREETMAP PLACES
# =========================================================

@app.route("/api/nearby")
@app.route("/api/nearby")
def get_nearby():
    """Find nearby OpenStreetMap places, with a database fallback."""

    try:
        latitude = float(request.args.get("lat"))
        longitude = float(request.args.get("lon"))
    except (TypeError, ValueError):
        return jsonify({
            "success": False,
            "error": "Invalid latitude or longitude."
        }), 400

    category = request.args.get("category", "All")
    search_query = request.args.get("search", "").strip().lower()

    valid_categories = [
        "All",
        "Libraries",
        "Study Space",
        "Printing Shops",
        "Classes"
    ]

    if category not in valid_categories:
        return jsonify({
            "success": False,
            "error": "Invalid category."
        }), 400

    if not is_inside_vasai_virar(latitude, longitude):
        return jsonify({
            "success": False,
            "error": "This map currently supports the Vasai-Virar area."
        }), 400

    radius = 5000

    all_query = (
        f'nwr["amenity"="library"](around:{radius},{latitude},{longitude});'
        f'nwr["amenity"="cafe"](around:{radius},{latitude},{longitude});'
        f'nwr["office"="coworking"](around:{radius},{latitude},{longitude});'
        f'nwr["shop"~"^(copyshop|printing|printer|stationery)$"]'
        f'(around:{radius},{latitude},{longitude});'
        f'nwr["service:printing"="yes"]'
        f'(around:{radius},{latitude},{longitude});'
        f'nwr["craft"="printer"](around:{radius},{latitude},{longitude});'
        f'nwr["amenity"~"^(school|college|university|training|language_school|music_school|driving_school)$"]'
        f'(around:{radius},{latitude},{longitude});'
        f'nwr["office"="educational_institution"]'
        f'(around:{radius},{latitude},{longitude});'
    )

    category_queries = {
        "Libraries": (
            f'nwr["amenity"="library"]'
            f'(around:{radius},{latitude},{longitude});'
        ),

        "Study Space": (
            f'nwr["amenity"="cafe"]'
            f'(around:{radius},{latitude},{longitude});'
            f'nwr["office"="coworking"]'
            f'(around:{radius},{latitude},{longitude});'
            f'nwr["amenity"="library"]'
            f'(around:{radius},{latitude},{longitude});'
        ),

        "Printing Shops": (
            f'nwr["shop"~"^(copyshop|printing|printer|stationery)$"]'
            f'(around:{radius},{latitude},{longitude});'
            f'nwr["service:printing"="yes"]'
            f'(around:{radius},{latitude},{longitude});'
            f'nwr["craft"="printer"]'
            f'(around:{radius},{latitude},{longitude});'
        ),

        "Classes": (
            f'nwr["amenity"~"^(school|college|university|training|language_school|music_school|driving_school)$"]'
            f'(around:{radius},{latitude},{longitude});'
            f'nwr["office"="educational_institution"]'
            f'(around:{radius},{latitude},{longitude});'
        )
    }

    body_query = (
        all_query
        if category == "All"
        else category_queries[category]
    )

    query = f"[out:json][timeout:12];({body_query})out center tags;"

    def filter_places(places):
        filtered = []

        for place in places:
            if (
                category != "All"
                and place.get("category") != category
            ):
                continue

            if search_query:
                searchable = " ".join(
                    str(place.get(key) or "")
                    for key in (
                        "name",
                        "address",
                        "description",
                        "category"
                    )
                ).lower()

                if search_query not in searchable:
                    continue

            filtered.append(place)

        return filtered

    def get_database_fallback():
        connection = None
        cursor = None

        try:
            connection = get_db_connection()
            cursor = connection.cursor(dictionary=True)

            cursor.execute("""
                SELECT
                    id,
                    name,
                    category,
                    description,
                    address,
                    latitude,
                    longitude,
                    phone,
                    website
                FROM resources
                WHERE latitude IS NOT NULL
                  AND longitude IS NOT NULL
                ORDER BY name
            """)

            rows = cursor.fetchall()
            places = []

            for row in rows:
                try:
                    place_lat = float(row["latitude"])
                    place_lon = float(row["longitude"])
                except (TypeError, ValueError):
                    continue

                if not is_inside_vasai_virar(
                    place_lat,
                    place_lon
                ):
                    continue

                display = display_category(
                    row.get("category")
                )

                if display == "Other":
                    continue

                places.append({
                    "id": row.get("id"),
                    "osm_id": None,
                    "name": row.get("name") or "Unnamed resource",
                    "category": display,
                    "description": (
                        row.get("description")
                        or "Saved CappyHub resource."
                    ),
                    "address": row.get("address") or "",
                    "latitude": place_lat,
                    "longitude": place_lon,
                    "phone": row.get("phone"),
                    "website": row.get("website"),
                    "source": "CappyHub database"
                })

            return filter_places(places)

        finally:
            if cursor:
                cursor.close()

            if connection:
                connection.close()

    encoded_data = urlencode({
        "data": query
    }).encode("utf-8")

    overpass_urls = [
        "https://overpass-api.de/api/interpreter",
        "https://overpass.private.coffee/api/interpreter",
        "https://overpass.kumi.systems/api/interpreter"
    ]

    last_error = (
        "All OpenStreetMap servers timed out or were unavailable."
    )

    for overpass_url in overpass_urls:
        try:
            req = Request(
                overpass_url,
                data=encoded_data,
                headers={
                    "User-Agent": "CappyHub/1.0 (Student Resource Finder)",
                    "Content-Type": "application/x-www-form-urlencoded"
                }
            )

            with urlopen(req, timeout=12) as response:
                result = json.loads(
                    response.read().decode("utf-8")
                )

            places = []

            for element in result.get("elements", []):
                tags = element.get("tags") or {}

                name = (
                    tags.get("name")
                    or tags.get("official_name")
                )

                if not name:
                    continue

                place_lat = element.get("lat")
                place_lon = element.get("lon")

                if place_lat is None or place_lon is None:
                    center = element.get("center") or {}

                    place_lat = center.get("lat")
                    place_lon = center.get("lon")

                if place_lat is None or place_lon is None:
                    continue

                amenity = str(
                    tags.get("amenity") or ""
                ).lower()

                shop = str(
                    tags.get("shop") or ""
                ).lower()

                office = str(
                    tags.get("office") or ""
                ).lower()

                craft = str(
                    tags.get("craft") or ""
                ).lower()

                printing_service = str(
                    tags.get("service:printing") or ""
                ).lower()

                if amenity == "library":
                    map_category = "Libraries"

                elif (
                    shop in {
                        "copyshop",
                        "printing",
                        "printer",
                        "stationery"
                    }
                    or craft == "printer"
                    or printing_service == "yes"
                ):
                    map_category = "Printing Shops"

                elif (
                    amenity in {
                        "school",
                        "college",
                        "university",
                        "training",
                        "language_school",
                        "music_school",
                        "driving_school"
                    }
                    or office == "educational_institution"
                ):
                    map_category = "Classes"

                elif (
                    amenity == "cafe"
                    or office == "coworking"
                ):
                    map_category = "Study Space"

                else:
                    continue

                address_parts = [
                    tags[key]
                    for key in (
                        "addr:housenumber",
                        "addr:street",
                        "addr:suburb",
                        "addr:city"
                    )
                    if tags.get(key)
                ]

                places.append({
                    "id": None,
                    "osm_id": element.get("id"),
                    "name": name,
                    "category": map_category,
                    "description": tags.get(
                        "description",
                        f"{map_category} near the selected location."
                    ),
                    "address": ", ".join(address_parts),
                    "latitude": float(place_lat),
                    "longitude": float(place_lon),
                    "phone": (
                        tags.get("phone")
                        or tags.get("contact:phone")
                    ),
                    "website": (
                        tags.get("website")
                        or tags.get("contact:website")
                    ),
                    "source": "OpenStreetMap"
                })

            places = filter_places(places)

            if places:
                return jsonify({
                    "success": True,
                    "places": places,
                    "source": "OpenStreetMap"
                })

            last_error = (
                "OpenStreetMap returned no matching places."
            )
            break

        except (
            HTTPError,
            URLError,
            TimeoutError,
            OSError,
            ValueError
        ) as exc:
            last_error = f"{type(exc).__name__}: {exc}"

            app.logger.warning(
                "Overpass endpoint failed (%s): %s",
                overpass_url,
                exc
            )

        except Exception as exc:
            last_error = f"{type(exc).__name__}: {exc}"

            app.logger.exception(
                "Unexpected Overpass error at %s",
                overpass_url
            )

    try:
        fallback_places = get_database_fallback()

        if fallback_places:
            return jsonify({
                "success": True,
                "places": fallback_places,
                "source": "CappyHub database",
                "fallback": True,
                "message": (
                    "Showing saved CappyHub places because "
                    "live map data is unavailable."
                )
            })

        return jsonify({
            "success": True,
            "places": [],
            "source": "CappyHub database",
            "fallback": True,
            "message": (
                "Live map data is unavailable and no saved "
                "places match this search."
            ),
            "detail": last_error
        })

    except Exception as exc:
        app.logger.exception(
            "CappyHub database fallback failed"
        )

        return jsonify({
            "success": False,
            "places": [],
            "error": (
                "Live map search failed and saved-place "
                "fallback could not be loaded."
            ),
            "detail": str(exc)
        }), 502

    # -----------------------------------------------------
    # CATEGORY
    # -----------------------------------------------------

    category = request.args.get(
        "category",
        "All"
    )


    # -----------------------------------------------------
    # SEARCH
    # -----------------------------------------------------

    search_query = request.args.get(
        "search",
        ""
    ).strip().lower()


    # -----------------------------------------------------
    # VALID CATEGORY CHECK
    # -----------------------------------------------------

    valid_categories = [
        "All",
        "Libraries",
        "Study Space",
        "Printing Shops",
        "Classes"
    ]


    if category not in valid_categories:

        return jsonify({
            "success": False,
            "error": "Invalid category."
        }), 400


    # -----------------------------------------------------
    # VASAI-VIRAR CHECK
    # -----------------------------------------------------

    if not is_inside_vasai_virar(
        latitude,
        longitude
    ):

        return jsonify({
            "success": False,
            "error":
                "This map currently supports "
                "the Vasai-Virar area."
        }), 400


    # -----------------------------------------------------
    # SEARCH RADIUS
    # -----------------------------------------------------

    radius = 5000


    # =====================================================
    # BUILD OVERPASS QUERY
    # =====================================================

    
    # =====================================================
    # BUILD OVERPASS QUERY
    # =====================================================

    if category == "All":

        query = f"""
        [out:json][timeout:25];

        (
            nwr["amenity"="library"](around:{radius},{latitude},{longitude});
            nwr["amenity"="cafe"](around:{radius},{latitude},{longitude});
            nwr["office"="coworking"](around:{radius},{latitude},{longitude});

            nwr["shop"~"^(copyshop|printing|printer|stationery)$"](around:{radius},{latitude},{longitude});
            nwr["service:printing"="yes"](around:{radius},{latitude},{longitude});
            nwr["craft"="printer"](around:{radius},{latitude},{longitude});

            nwr["amenity"~"^(school|college|university|training|language_school|music_school|driving_school)$"](around:{radius},{latitude},{longitude});
            nwr["office"="educational_institution"](around:{radius},{latitude},{longitude});
        );

        out center tags;
        """

    else:

        category_filter = OVERPASS_CATEGORY_FILTERS.get(category)

        category_query = category_filter.format(
            radius=radius,
            lat=latitude,
            lon=longitude
        )

        query = f"""
        [out:json][timeout:25];

        {category_query}

        out center tags;
        """

    # =====================================================
    # CALL OPENSTREETMAP OVERPASS
    # =====================================================

    try:

        data = urlencode({
            "data": query
        }).encode("utf-8")


        overpass_url = (
            "https://overpass.private.coffee/api/interpreter"
        )


        req = Request(
            overpass_url,
            data=data,
            headers={
                "User-Agent":
                    "CappyHub/1.0 "
                    "Student Resource Finder"
            }
        )


        with urlopen(
            req,
            timeout=40,
        ) as response:

            result = json.loads(
                response.read().decode("utf-8")
            )


        places = []


        # =================================================
        # PARSE OSM RESULTS
        # =================================================

        for element in result.get(
            "elements",
            []
        ):

            tags = element.get(
                "tags",
                {}
            )


            # ---------------------------------------------
            # NAME
            # ---------------------------------------------

            name = (
                tags.get("name")
                or tags.get("official_name")
            )


            if not name:
                continue


            # ---------------------------------------------
            # LOCATION
            # ---------------------------------------------

            place_lat = element.get(
                "lat"
            )

            place_lon = element.get(
                "lon"
            )


            if place_lat is None:

                center = element.get(
                    "center",
                    {}
                )

                place_lat = center.get(
                    "lat"
                )

                place_lon = center.get(
                    "lon"
                )


            if (
                place_lat is None
                or place_lon is None
            ):

                continue


            # ---------------------------------------------
            # OSM TAGS
            # ---------------------------------------------

            amenity = (
                tags.get(
                    "amenity"
                )
                or ""
            ).lower()


            shop = (
                tags.get(
                    "shop"
                )
                or ""
            ).lower()


            office = (
                tags.get(
                    "office"
                )
                or ""
            ).lower()


            # ---------------------------------------------
            # CATEGORY
            # ---------------------------------------------

            if amenity == "library":

                map_category = "Libraries"


            elif shop in [
                "copyshop",
                "printing"
            ]:

                map_category = "Printing Shops"


            elif amenity in [
                "school",
                "college",
                "university",
                "training"
            ]:

                map_category = "Classes"


            elif (
                amenity == "cafe"
                or office == "coworking"
            ):

                map_category = "Study Space"


            else:

                continue


            # ---------------------------------------------
            # CATEGORY SAFETY CHECK
            # ---------------------------------------------

            if (
                category != "All"
                and map_category != category
            ):

                continue


            # ---------------------------------------------
            # ADDRESS
            # ---------------------------------------------

            address_parts = []


            for key in [

                "addr:housenumber",
                "addr:street",
                "addr:suburb",
                "addr:city"

            ]:

                if tags.get(key):

                    address_parts.append(
                        tags.get(key)
                    )


            address = ", ".join(
                address_parts
            )


            # ---------------------------------------------
            # ADD PLACE
            # ---------------------------------------------

            places.append({

                "id": None,

                "osm_id":
                    element.get("id"),

                "name":
                    name,

                "category":
                    map_category,

                "description":
                    tags.get(
                        "description",
                        f"{map_category} "
                        "near your current location."
                    ),

                "address":
                    address,

                "latitude":
                    place_lat,

                "longitude":
                    place_lon,

                "phone":
                    (
                        tags.get("phone")
                        or
                        tags.get(
                            "contact:phone"
                        )
                    ),

                "website":
                    (
                        tags.get("website")
                        or
                        tags.get(
                            "contact:website"
                        )
                    ),

                "source":
                    "OpenStreetMap"
            })


        # =================================================
        # SEARCH FILTER
        # =================================================

        if search_query:

            places = [

                place

                for place in places

                if search_query in (
                    f"{place.get('name', '')} "
                    f"{place.get('address', '')} "
                    f"{place.get('description', '')} "
                    f"{place.get('category', '')}"
                ).lower()

            ]


        # =================================================
        # RETURN RESULTS
        # =================================================

        return jsonify({

            "success": True,

            "places": places

        })


    # =====================================================
    # OPENSTREETMAP ERRORS
    # =====================================================

    except HTTPError as e:

        return jsonify({

            "success": False,

            "error":
                f"OpenStreetMap search failed: "
                f"HTTP {e.code}"

        }), 502


    except URLError as e:

        return jsonify({

            "success": False,

            "error":
                "OpenStreetMap search unavailable: "
                f"{e.reason}"

        }), 502


    except Exception as e:

        print(
            "OVERPASS ERROR:",
            e
        )

        return jsonify({

            "success": False,

            "error": str(e)

        }), 500


# =========================================================


# =========================================================
# PAGE ROUTES
# =========================================================


PAGE_FILES = {
    "/dashboard": "dashboard.html",
    "/dashboard.html": "dashboard.html",

    "/resources": "resources.html",
    "/resources.html": "resources.html",

    "/map": "map.html",
    "/map.html": "map.html",

    "/notes": "notes.html",
    "/notes.html": "notes.html",

    "/favorites": "favorites.html",
    "/favorites.html": "favorites.html",

    "/profile": "profile.html",
    "/profile.html": "profile.html",

    "/about": "about.html",
    "/about.html": "about.html",
}


for _route, _filename in PAGE_FILES.items():
    app.add_url_rule(
        _route,
        endpoint=f"page_{_filename.replace('.', '_')}_{_route.replace('/', '_')}",
        view_func=lambda filename=_filename: send_from_directory("public", filename)
    )


# =========================================================
# AUTH HELPERS
# =========================================================

def login_required():
    user_id = session.get("user_id")
    if not user_id:
        return None, (
            jsonify({
                "success": False,
                "message": "Please log in first."
            }),
            401
        )
    return user_id, None


# =========================================================
# PROFILE
# =========================================================

@app.route("/api/profile", methods=["GET"])
def get_profile():
    user_id, error = login_required()
    if error:
        return error

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT id, email, username, created_at
            FROM users
            WHERE id = %s
            LIMIT 1
        """, (user_id,))
        user = cursor.fetchone()

        if not user:
            session.clear()
            return jsonify({
                "success": False,
                "message": "User account not found."
            }), 404

        return jsonify({
            "success": True,
            "user": user
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


@app.route("/api/profile", methods=["PUT"])
def update_profile():
    user_id, error = login_required()
    if error:
        return error

    data = request.get_json() or {}
    username = data.get("username", "").strip()
    email = data.get("email", "").strip()

    if not username or not email:
        return jsonify({
            "success": False,
            "message": "Username and email are required."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id
            FROM users
            WHERE (email = %s OR username = %s)
              AND id <> %s
            LIMIT 1
        """, (email, username, user_id))

        if cursor.fetchone():
            return jsonify({
                "success": False,
                "message": "Email or username is already in use."
            }), 409

        cursor.execute("""
            UPDATE users
            SET username = %s, email = %s
            WHERE id = %s
        """, (username, email, user_id))

        connection.commit()

        session["username"] = username

        cursor.execute("""
            SELECT id, email, username, created_at
            FROM users
            WHERE id = %s
            LIMIT 1
        """, (user_id,))

        user = cursor.fetchone()

        return jsonify({
            "success": True,
            "message": "Profile updated successfully.",
            "user": user
        })

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


@app.route("/api/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({
        "success": True,
        "message": "Logged out successfully."
    })


@app.route("/api/profile", methods=["DELETE"])
def delete_account():
    user_id, error = login_required()
    if error:
        return error

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        cursor.execute(
            "DELETE FROM users WHERE id = %s",
            (user_id,)
        )
        connection.commit()
        session.clear()

        return jsonify({
            "success": True,
            "message": "Account deleted successfully."
        })

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# =========================================================
# NOTES — MYSQL STORAGE
# =========================================================

@app.route("/api/notes", methods=["GET"])
def get_notes():
    user_id, error = login_required()
    if error:
        return error

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                id,
                client_id,
                name,
                created_at
            FROM note_folders
            WHERE user_id = %s
            ORDER BY created_at ASC, id ASC
        """, (user_id,))
        folder_rows = cursor.fetchall()

        cursor.execute("""
            SELECT
                n.id,
                n.folder_id,
                n.client_id,
                n.title,
                n.body,
                n.created_at,
                n.updated_at
            FROM notes n
            INNER JOIN note_folders f
                ON f.id = n.folder_id
            WHERE f.user_id = %s
            ORDER BY n.updated_at DESC, n.id DESC
        """, (user_id,))
        note_rows = cursor.fetchall()

        folders = []

        for folder in folder_rows:
            folders.append({
                "id": folder["client_id"],
                "dbId": folder["id"],
                "name": folder["name"],
                "createdAt": (
                    folder["created_at"].isoformat()
                    if folder["created_at"] else None
                ),
                "notes": []
            })

        folder_by_db_id = {
            folder["dbId"]: folder
            for folder in folders
        }

        for note in note_rows:
            folder = folder_by_db_id.get(note["folder_id"])
            if not folder:
                continue

            folder["notes"].append({
                "id": note["client_id"],
                "dbId": note["id"],
                "title": note["title"],
                "body": note["body"] or "",
                "createdAt": (
                    note["created_at"].isoformat()
                    if note["created_at"] else None
                ),
                "updatedAt": (
                    note["updated_at"].isoformat()
                    if note["updated_at"] else None
                )
            })

        return jsonify({
            "success": True,
            "folders": folders
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


@app.route("/api/notes/sync", methods=["PUT"])
def sync_notes():
    user_id, error = login_required()
    if error:
        return error

    data = request.get_json() or {}
    folders = data.get("folders", [])

    if not isinstance(folders, list):
        return jsonify({
            "success": False,
            "message": "Invalid notes data."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        # Existing folders for this user.
        cursor.execute("""
            SELECT id, client_id
            FROM note_folders
            WHERE user_id = %s
        """, (user_id,))
        existing_folder_rows = cursor.fetchall()

        existing_folders = {
            row["client_id"]: row["id"]
            for row in existing_folder_rows
        }

        incoming_folder_ids = set()

        for folder in folders:
            client_id = str(folder.get("id", "")).strip()
            name = str(folder.get("name", "")).strip()

            if not client_id or not name:
                continue

            incoming_folder_ids.add(client_id)

            if client_id in existing_folders:
                folder_db_id = existing_folders[client_id]

                cursor.execute("""
                    UPDATE note_folders
                    SET name = %s
                    WHERE id = %s
                      AND user_id = %s
                """, (name, folder_db_id, user_id))

            else:
                cursor.execute("""
                    INSERT INTO note_folders
                    (user_id, client_id, name)
                    VALUES (%s, %s, %s)
                """, (user_id, client_id, name))

                folder_db_id = cursor.lastrowid
                existing_folders[client_id] = folder_db_id

            incoming_note_ids = set()

            for note in folder.get("notes", []):
                note_client_id = str(
                    note.get("id", "")
                ).strip()

                if not note_client_id:
                    continue

                incoming_note_ids.add(note_client_id)

                title = str(
                    note.get("title", "Untitled Note")
                ).strip() or "Untitled Note"

                body = str(
                    note.get("body", "")
                )

                created_at = note.get("createdAt")
                updated_at = note.get("updatedAt")

                cursor.execute("""
                    SELECT id
                    FROM notes
                    WHERE folder_id = %s
                      AND client_id = %s
                    LIMIT 1
                """, (
                    folder_db_id,
                    note_client_id
                ))

                existing_note = cursor.fetchone()

                if existing_note:
                    cursor.execute("""
                        UPDATE notes
                        SET title = %s,
                            body = %s,
                            updated_at = CURRENT_TIMESTAMP
                        WHERE id = %s
                    """, (
                        title,
                        body,
                        existing_note["id"]
                    ))

                else:
                    cursor.execute("""
                        INSERT INTO notes
                        (
                            folder_id,
                            client_id,
                            title,
                            body,
                            created_at,
                            updated_at
                        )
                        VALUES
                        (
                            %s,
                            %s,
                            %s,
                            %s,
                            CURRENT_TIMESTAMP,
                            CURRENT_TIMESTAMP
                        )
                    """, (
                        folder_db_id,
                        note_client_id,
                        title,
                        body
                    ))

            # Delete notes removed from this folder in the UI.
            cursor.execute("""
                SELECT id, client_id
                FROM notes
                WHERE folder_id = %s
            """, (folder_db_id,))
            existing_notes = cursor.fetchall()

            for row in existing_notes:
                if row["client_id"] not in incoming_note_ids:
                    cursor.execute(
                        "DELETE FROM notes WHERE id = %s",
                        (row["id"],)
                    )

        # Delete folders removed from the UI.
        cursor.execute("""
            SELECT id, client_id
            FROM note_folders
            WHERE user_id = %s
        """, (user_id,))
        all_user_folders = cursor.fetchall()

        for row in all_user_folders:
            if row["client_id"] not in incoming_folder_ids:
                cursor.execute(
                    "DELETE FROM note_folders WHERE id = %s",
                    (row["id"],)
                )

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Notes saved successfully."
        })

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# =========================================================
# GET FAVORITES
# =========================================================

@app.route("/api/favorites", methods=["GET"])
def get_favorites():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    connection = None
    cursor = None

    try:

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                f.id,
                f.resource_id,
                r.name,
                r.category,
                r.description,
                r.address,
                r.latitude,
                r.longitude,
                r.phone,
                r.website
            FROM favorites f
            INNER JOIN resources r
                ON r.id = f.resource_id
            WHERE f.user_id = %s
            ORDER BY f.created_at DESC
        """, (user_id,))

        favorites = cursor.fetchall()

        return jsonify({
            "success": True,
            "favorites": favorites
        })

    except Exception as e:

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# ADD PLACE TO FAVORITES
# =========================================================

@app.route("/api/favorites", methods=["POST"])
def add_favorite():
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    data = request.get_json(silent=True) or {}

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        resource_id = data.get("resource_id")

        # If this place already exists in the database
        if resource_id:
            cursor.execute("""
                SELECT id
                FROM resources
                WHERE id = %s
                LIMIT 1
            """, (resource_id,))

            resource = cursor.fetchone()

            if not resource:
                return jsonify({
                    "success": False,
                    "message": "Resource not found."
                }), 404

        # Otherwise, save the selected map place first
        else:
            name = data.get("name")
            latitude = data.get("latitude")
            longitude = data.get("longitude")

            if (
                not name
                or latitude is None
                or longitude is None
            ):
                return jsonify({
                    "success": False,
                    "message": "Incomplete place information."
                }), 400

            # Avoid creating duplicate resource records
            cursor.execute("""
                SELECT id
                FROM resources
                WHERE name = %s
                  AND ABS(latitude - %s) < 0.00001
                  AND ABS(longitude - %s) < 0.00001
                LIMIT 1
            """, (name, latitude, longitude))

            existing = cursor.fetchone()

            if existing:
                resource_id = existing["id"]

            else:
                category_map = {
                    "Libraries": "library",
                    "Study Space": "cafe",
                    "Printing Shops": "printing",
                    "Classes": "class"
                }

                category = category_map.get(
                    data.get("category"),
                    "other"
                )

                cursor.execute("""
                    INSERT INTO resources (
                        name,
                        category,
                        description,
                        address,
                        latitude,
                        longitude,
                        phone,
                        website
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """, (
                    name,
                    category,
                    data.get("description", ""),
                    data.get("address", ""),
                    latitude,
                    longitude,
                    data.get("phone", ""),
                    data.get("website", "")
                ))

                resource_id = cursor.lastrowid

        # Check whether this user already saved the place
        cursor.execute("""
            SELECT id
            FROM favorites
            WHERE user_id = %s
              AND resource_id = %s
            LIMIT 1
        """, (user_id, resource_id))

        existing_favorite = cursor.fetchone()

        if existing_favorite:
            connection.commit()

            return jsonify({
                "success": True,
                "already_favorite": True,
                "resource_id": resource_id,
                "message": "Already in your favorites."
            })

        # Save the favorite
        cursor.execute("""
            INSERT INTO favorites (user_id, resource_id)
            VALUES (%s, %s)
        """, (user_id, resource_id))

        connection.commit()

        return jsonify({
            "success": True,
            "already_favorite": False,
            "resource_id": resource_id,
            "message": "Added to favorites."
        })

    except Exception as e:
        if connection:
            connection.rollback()

        print("ADD FAVORITE ERROR:", e)

        return jsonify({
            "success": False,
            "message": "Could not save favorite. Check the Flask terminal."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()

# =========================================================
# REMOVE RESOURCE FROM FAVORITES
# =========================================================

@app.route(
    "/api/favorites/<int:resource_id>",
    methods=["DELETE"]
)
def delete_favorite(resource_id):

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            DELETE FROM favorites
            WHERE user_id = %s
              AND resource_id = %s
              AND note_id IS NULL
        """, (user_id, resource_id))

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Resource removed from favorites."
        })

    except Exception as e:
        if connection:
            connection.rollback()

        print("REMOVE FAVORITE ERROR:", e)

        return jsonify({
            "success": False,
            "message": "Could not remove favorite."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()

# =========================================================
# NOTE FAVORITES - GET
# =========================================================

@app.route("/api/note-favorites", methods=["GET"])
def get_note_favorites():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    connection = None
    cursor = None

    try:

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                f.id,
                f.note_id,
                n.client_id AS note_client_id,
                n.title,
                n.body,
                n.created_at,
                n.updated_at
            FROM favorites f
            INNER JOIN notes n
                ON n.id = f.note_id
            INNER JOIN note_folders nf
                ON nf.id = n.folder_id
            WHERE f.user_id = %s
              AND f.note_id IS NOT NULL
              AND nf.user_id = %s
            ORDER BY f.created_at DESC
        """, (user_id, user_id))

        favorites = cursor.fetchall()

        return jsonify({
            "success": True,
            "favorites": favorites
        })

    except Exception as e:

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# NOTE FAVORITES - ADD
# =========================================================

@app.route("/api/note-favorites", methods=["POST"])
def add_note_favorite():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    data = request.get_json() or {}

    note_id = data.get("note_id")

    if not note_id:
        return jsonify({
            "success": False,
            "message": "Note ID is required."
        }), 400

    connection = None
    cursor = None

    try:

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        # Make sure this note belongs to the logged-in user
        cursor.execute("""
            SELECT
                n.id,
                n.client_id,
                n.title
            FROM notes n
            INNER JOIN note_folders nf
                ON nf.id = n.folder_id
            WHERE n.id = %s
              AND nf.user_id = %s
            LIMIT 1
        """, (note_id, user_id))

        note = cursor.fetchone()

        if not note:
            return jsonify({
                "success": False,
                "message": "Note not found."
            }), 404

        # Check whether it is already a favorite
        cursor.execute("""
            SELECT id
            FROM favorites
            WHERE user_id = %s
              AND note_id = %s
            LIMIT 1
        """, (user_id, note_id))

        existing = cursor.fetchone()

        if existing:
            return jsonify({
                "success": True,
                "already_favorite": True,
                "note_id": note_id,
                "message": "Already in your favorites."
            })

        cursor.execute("""
            INSERT INTO favorites
            (
                user_id,
                resource_id,
                note_id
            )
            VALUES
            (
                %s,
                NULL,
                %s
            )
        """, (user_id, note_id))

        connection.commit()

        return jsonify({
            "success": True,
            "already_favorite": False,
            "note_id": note_id,
            "message": "Note added to favorites."
        })

    except Exception as e:

        if connection:
            connection.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# NOTE FAVORITES - DELETE
# =========================================================

@app.route("/api/note-favorites/<int:note_id>", methods=["DELETE"])
def delete_note_favorite(note_id):

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    connection = None
    cursor = None

    try:

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            DELETE f
            FROM favorites f
            INNER JOIN notes n
                ON n.id = f.note_id
            INNER JOIN note_folders nf
                ON nf.id = n.folder_id
            WHERE f.user_id = %s
              AND f.note_id = %s
              AND nf.user_id = %s
        """, (user_id, note_id, user_id))

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Note removed from favorites."
        })

    except Exception as e:

        if connection:
            connection.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()

# =========================================================
# RUN APPLICATION
# =========================================================

if __name__ == "__main__":

    app.run(
        debug=True
    )