# CappyHub – Student Resource Finder

CappyHub is a web-based Student Resource Finder designed to help students discover nearby educational resources and useful facilities.

The platform provides an interactive map to explore libraries, study spaces, printing shops, and educational classes based on location.

## ✨ Features

- **User Authentication:** User registration and login.
- **Interactive Map:** Explore nearby resources through an interactive map.
- **Real-Time Location:** Find resources around your current location.
- **Nearby Resource Search:** Discover resources within a 5 km radius.
- **Category Filtering:** Browse Libraries, Study Spaces, Printing Shops, and Classes.
- **Resource Details:** View information about available places.
- **Dashboard:** Access the student dashboard.
- **Notes:** Create and manage study notes.
- **Favourites:** Save useful resources for future reference.

## 🛠️ Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript
- Leaflet.js

**Backend**
- Python
- Flask

**Database**
- MySQL

**APIs and Services**
- OpenStreetMap
- Overpass API
- Nominatim
- OSRM Routing Service

## 📁 Project Structure

```text
CappyHub/
│
├── app.py
├── requirements.txt
├── .gitignore
├── README.md
│
├── public/
│   ├── css/
│   ├── js/
│   └── images/
│
├── templates/
│
└── database/
    └── schema.sql
```

*Note: This is an example structure. Refer to the actual project folders for the exact structure.*

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Folder

```bash
cd CappyHub
```

### 3. Create a Virtual Environment

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

## 🔐 Environment Configuration

CappyHub uses environment variables to store sensitive configuration details, such as database credentials and the Flask secret key.

The `.env` file is not included in this repository for security reasons.

### Create a `.env` File

Create a new file named `.env` in the root directory of the project, alongside `app.py`.

Add the following configuration:

```env
SECRET_KEY=your_secret_key
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=cappyhub
```

### Environment Variables Explained

| Variable | Description |
|---|---|
| SECRET_KEY | Used by Flask to secure sessions. |
| DB_HOST | MySQL database host. |
| DB_USER | MySQL username. |
| DB_PASSWORD | MySQL password. |
| DB_NAME | Name of the database. |

**Important:**
- Replace the placeholder values with your own local configuration.
- Never share your actual database password or secret key.
- Never upload your `.env` file to GitHub.
- Make sure `.env` is included in `.gitignore`.

## 🗄️ Database Setup

1. Install and open MySQL.
2. Create a database named `cappyhub`.
3. Import the database schema provided in the project.
4. Configure your MySQL credentials in the `.env` file.

## ▶️ Run the Application

After completing the configuration, run:

```bash
python app.py
```

Open your browser and visit:

```text
http://127.0.0.1:5000/
```

## 🎯 Project Objective

The objective of CappyHub is to make it easier for students to discover educational resources and nearby facilities through a simple, accessible, and interactive platform.

## 👩‍💻 Author

Developed as an academic web development project.
