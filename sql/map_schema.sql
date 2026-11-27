CREATE DATABASE IF NOT EXISTS cappyhub;
USE cappyhub;

-- Existing users table is kept. The IF NOT EXISTS makes this safe to run.

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS resources (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    address VARCHAR(500),
    latitude DECIMAL(10,7) NULL,
    longitude DECIMAL(10,7) NULL,
    phone VARCHAR(100),
    website VARCHAR(1000),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_resources_category (category),
    INDEX idx_resources_coordinates (latitude, longitude)
);

CREATE TABLE IF NOT EXISTS note_folders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    client_id VARCHAR(120) NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_folder_user_client (user_id, client_id),
    CONSTRAINT fk_folder_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    folder_id INT NOT NULL,
    client_id VARCHAR(120) NOT NULL,
    title VARCHAR(255) NOT NULL,
    body LONGTEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_note_folder_client (folder_id, client_id),
    INDEX idx_notes_updated (updated_at),
    CONSTRAINT fk_note_folder
        FOREIGN KEY (folder_id) REFERENCES note_folders(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS favorites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    resource_id INT NULL,
    note_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_resource (user_id, resource_id),
    UNIQUE KEY uq_user_note (user_id, note_id),
    INDEX idx_favorites_user (user_id),
    CONSTRAINT fk_favorite_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_favorite_resource
        FOREIGN KEY (resource_id) REFERENCES resources(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_favorite_note
        FOREIGN KEY (note_id) REFERENCES notes(id)
        ON DELETE CASCADE
);

SHOW TABLES;
