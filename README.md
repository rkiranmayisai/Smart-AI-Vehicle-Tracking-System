# 🚗 Registered Vehicle Tracking, ANPR & Fleet Intelligence System

[![Python](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Backend-Flask-000000.svg)](https://flask.palletsprojects.com/)
[![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1.svg)](https://www.mysql.com/)
[![OpenCV / YOLO](https://img.shields.io/badge/AI%2FVision-YOLOv8%20%2F%20OpenCV-EE4C2C.svg)](https://opencv.org/)
[![ESP32](https://img.shields.io/badge/Hardware-ESP32%20%2B%20SIM7600-red.svg)](https://www.espressif.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Project Stage](https://img.shields.io/badge/Final%20Year%20Project-Engineering%20Cap-orange.svg)](#)

> An end-to-end, privacy-compliant **Registered Vehicle Tracking Platform** combining **ANPR (Automatic License Plate Recognition)**, **AI Stolen Vehicle Threat Detection**, **QR Code Fleet Tagging**, and **ESP32 + SIM7600 4G GPS Telematics**.

---

## 📌 System Architecture & Workflow

```text
                  +-----------------------------------+
                  |   User Enters Vehicle Number      |
                  |     (e.g., TS09EA1234 / AP39AB1234)|
                  +-----------------------------------+
                                    |
                                    v
                  +-----------------------------------+
                  |     Search Vehicle Database       |
                  |         (MySQL Registry)          |
                  +-----------------------------------+
                                    |
                    +---------------+---------------+
                    |                               |
              [ YES: Found ]                  [ NO: Unregistered ]
                    |                               |
                    v                               v
        +-----------------------+       +-----------------------+
        |  Get GPS Device ID    |       | Show "Vehicle Not     |
        |  (ESP32_TELANGANA_01) |       | Registered" Alert     |
        +-----------------------+       +-----------------------+
                    |
                    v
        +-----------------------+
        | Receive Live GPS Data |
        | (WebSocket / Telemetry|
        +-----------------------+
                    |
                    v
        +-----------------------+
        | Display Live Location |
        | on Interactive Map    |
        +-----------------------+
```

---

## ✨ Key Features & Capabilities

### 1. 🔍 Registered Vehicle Database Search
- **Number Plate Lookup**: Users search vehicles by registration number (`TS09EA1234`, `AP39AB1234`, etc.).
- **Privacy-Compliant Mapping**: Only registered vehicles linked to an authorized ESP32 GPS Device ID display live coordinates.
- **Detailed Telematics Card**:
  - Registered Owner Name & Authorized Driver
  - Vehicle Type & Model
  - Live Location & Speed
  - Fuel Level (%) & Battery Health Status
  - Route Trajectory History
  - Last Telemetry Sync Timestamp

### 2. 🚨 AI Stolen Vehicle Detection & Threat Alerting
- **Immediate Threat Highlighting**: Vehicles marked as **STOLEN** trigger high-visibility pulsing red map markers.
- **Emergency Broadcast**: Automatic push alerts to registered owners, police networks, and fleet administrators.
- **Remote ECU Immobilizer**: Sends an encrypted relay signal to the ESP32 microcontroller to cut off engine ignition.

### 3. 📸 Automatic License Plate Recognition (ANPR)
- **Computer Vision Gate Scanner**: Real-time license plate detection powered by **YOLOv8** plate detector + **OpenCV / Tesseract OCR**.
- **Automated Registry Match**: Automatically extracts number plate text from gate cameras, matches against the MySQL database, and links the live GPS tracking feed.

### 4. 📲 Encrypted QR Code Fleet Tagging
- **Dynamic QR Generator**: Each registered vehicle gets a unique encrypted QR Code.
- **Mobile Scanning**: Scanning the QR tag instantly displays vehicle maintenance history, owner verification, and authorized live location.

---

## 🛠 Tech Stack Specification

| Tier | Technologies Used |
| :--- | :--- |
| **Frontend UI** | HTML5, JavaScript (ES6+), CSS3 (Glassmorphism), Leaflet.js Maps, Chart.js |
| **Backend Framework** | **Flask (Python 3.10+)** REST API & WebSocket Gateway |
| **Database** | **MySQL Server** (Vehicle Registry, Telematics Logs, User Credentials) |
| **Computer Vision / AI** | **YOLOv8** (Plate Bounding Box Detection) + **OpenCV** + **Tesseract OCR** |
| **Hardware Telematics** | **ESP32 Microcontroller** + **NEO-6M GPS Module** + **SIM7600 4G LTE Modem** |
| **Security & Auth** | JWT Tokens with Role-Based Access Control (Admin / Fleet Manager / Owner) |

---

## 📊 MySQL Database Schema Blueprint

```sql
-- Registered Vehicle Master Registry
CREATE TABLE registered_vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    plate_number VARCHAR(20) UNIQUE NOT NULL,
    gps_device_id VARCHAR(50) UNIQUE NOT NULL,
    owner_name VARCHAR(100) NOT NULL,
    driver_name VARCHAR(100),
    vehicle_type VARCHAR(50),
    is_stolen BOOLEAN DEFAULT FALSE,
    qr_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Live Telematics Log Stream
CREATE TABLE telemetry_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    gps_device_id VARCHAR(50) NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    speed_kmh DECIMAL(5, 2) DEFAULT 0.00,
    fuel_percent DECIMAL(5, 2),
    battery_voltage DECIMAL(4, 2),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (gps_device_id) REFERENCES registered_vehicles(gps_device_id)
);
```

---

## 📥 Quick Setup Guide

### 1. Web Application & Dashboard
Directly launch the frontend dashboard:
- Open **[index.html](file:///c:/Users/sai%20Prakash%20N/OneDrive/Desktop/Documents/PROJECT/Vehicle%20Tracking%20System/index.html)** in any web browser.

### 2. Flask Backend API
```bash
cd backend/
pip install flask flask-cors mysql-connector-python opencv-python ultralytics
python app.py
```

---

## 👨‍🎓 Final Year Engineering Project Credits

- **Developer**: Reddy Kiranmayi
- **Domain**: Artificial Intelligence, Computer Vision, IoT & Web Engineering
- **Institution**: Department of Computer Science & Engineering / ECE
