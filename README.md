Grain Storage Humidity Monitoring System
Demo Video
Project demonstration video:
https://drive.google.com/file/d/1N0z11YWmfWBA5qO6nldXnYlooHlocWH6/view?usp=sharing


## Wokwi Simulation Link
https://wokwi.com/projects/470623986376064001
ESP32 Simulation (Wokwi)
The sensing node is implemented using **ESP32 simulation in Wokwi**.
The ESP32 reads humidity and temperature values using a **DHT22 sensor** and generates storage condition readings.


## Components Used
- ESP32
- DHT22 Humidity and Temperature Sensor
- Wokwi Simulator
## Features Implemented
- Humidity and temperature monitoring
- Non-blocking sensor reading
- Invalid value checking
- Reading smoothing to reduce false alarms
- High humidity alert generation

1. Project Overview

Grain stored in village warehouses can get damaged due to increased humidity and temperature conditions, especially after rainfall. Since these conditions are not continuously monitored, spoilage is often detected only after major losses occur.
This project presents a **Grain Storage Humidity Monitoring System** that monitors warehouse environmental conditions, detects unsafe humidity levels, generates alerts, and provides a dashboard for warehouse operators.
The system uses an **ESP32 sensing node simulation using Wokwi**, **Supabase PostgreSQL database**, and a **React-based monitoring dashboard** for real-time visualization and analysis.

2. Problem Statement

Traditional grain storage warehouses do not have continuous monitoring of humidity and temperature.

High humidity can cause:

- Fungus growth
- Grain spoilage
- Reduced grain quality
- Economic loss

The objective is to develop a system that measures storage conditions and alerts the warehouse operator when conditions become unsafe.

3. Proposed Solution

The proposed solution consists of:

1. ESP32-based sensor simulation to generate humidity and temperature readings.
2. Supabase database to store sensor data.
3. React dashboard to visualize warehouse conditions.
4. Alert system to notify unsafe humidity conditions.
5. Analytics features to monitor storage health.

4. System Architecture

    ESP32 Simulation (Wokwi)
            |
            |
    Humidity & Temperature Data
            |
            |
      Supabase Database
      (PostgreSQL Storage)
            |
            |
    React Monitoring Dashboard
            |
            |
   Alerts | Charts | Reports | Analytics

5. Technologies Used

## Frontend

- React.js
- Tailwind CSS
- Recharts

## Database

- Supabase
- PostgreSQL

## Simulation

- ESP32
- DHT22 Sensor
- Wokwi Simulator

## Development Tools

- Antigravity
- GitHub

---

6. Features

## 1. Dashboard Cards

The dashboard provides a quick overview of warehouse conditions.

Displays:

- Total Readings
- Active Alerts
- Average Humidity
- Average Temperature


Example:
Total Readings : 42
Active Alerts : 5
Average Humidity : 71%
Average Temperature : 29°C

# 2. Humidity Status Classification

The system classifies storage conditions based on humidity levels.

| Humidity Range | Status |
|---|---|
| Below 60% | Safe 🟢 |
| 60% - 75% | Warning 🟡 |
| Above 75% | Danger 🔴 |


# 3. Live Alert System

When humidity crosses the unsafe limit, the system generates an alert.

Example:
⚠ High Humidity Detected

Open Warehouse Ventilation
This helps the warehouse keeper take immediate corrective action.

# 4. Data Visualization

The dashboard provides graphical analysis.
Available charts:
### Humidity Trend
Shows humidity variation over time.
### Temperature Trend
Displays temperature changes inside the warehouse.
### Alert Frequency
Shows the frequency of unsafe storage conditions.

# 5. Warehouse Health Score

The system calculates storage health using humidity values.

Formula:
healthScore = 100 - (humidity - 60) * 2
example :
Humidity = 80%
Health Score:
100 - (80 - 60) * 2 = 60

The health score represents the overall storage condition.

# 6. Search and Filter

Users can:

- Search readings by warehouse ID
- Filter readings based on condition

Filters:

- All
- Safe
- Warning
- Danger

# 7. Priority-Based Sorting

Readings are arranged based on severity.

Priority:
Danger 🔴
↓
Warning 🟡
↓
Safe 🟢

Critical readings are displayed first.

# 8. CSV Export
The system allows users to export warehouse readings into CSV format for reporting and analysis.

# 9. Dark / Light Mode
The dashboard supports:
- Dark mode
- Light mode

for improved user experience.

# 📊 Database Design
## Table Name - grain_readings

## Fields
| Field | Description |
|---|---|
| reading_id | Unique reading identifier |
| warehouse_id | Warehouse identifier |
| humidity_pct | Humidity percentage |
| temperature_c | Temperature in Celsius |
| alert_flag | Unsafe condition indicator |
| health_score | Calculated storage health |
| recorded_at | Date and time of reading |


6. Sensor Simulation

The sensing node is implemented using:
ESP32 + DHT22 Sensor

using Wokwi simulation.
The sensor performs:
## 1. Periodic Data Reading
Humidity and temperature values are generated at fixed intervals.
## 2. Plausibility Check
Invalid values are rejected.
Examples:
Humidity < 0%
Humidity > 100%


## 3. Reading Smoothing

Moving average smoothing is applied to reduce sudden spikes and prevent false alarms.

# 🚀 Installation and Setup

## Clone Repository

git clone <your-github-link>

## Install Dependencies
npm install

## Configure Supabase

Create a `.env` file:

VITE_SUPABASE_URL=[your_supabase_url](https://eoujbnritiqrbxxqldgo.supabase.co)
VITE_SUPABASE_ANON_KEY=sb_publishable_T4ua1yuPREqXAuPlJ0mMlw_Qg5JLPfo

## Run Application

npm run dev

# 🧪 Testing

The system was tested using:

## Normal Condition
Humidity: 50%
Status: Safe

## Warning Condition
Humidity: 70%
Status: Warning

## Extreme Condition
Humidity: 85%
Status: Danger

## Faulty Cases Tested

- Missing humidity values
- Out-of-range humidity values
- Sensor stuck values



SIH 2026 Level 2 – On-Spot Changes
Project - Grain Storage Humidity Monitoring for a Village Warehouse**

Change 1 – Threshold Modification
Requirement:
Modify the humidity threshold and show the system reacting at the new value.
Changes Made:
The danger threshold was changed from **75%** to **70%**.
**Before**

* Safe: < 60%
* Warning: 60% – 75%
* Danger: > 75%

**After**

* Safe: < 60%
* Warning: 60% – 70%
* Danger: > 70%

Result

The system now generates alerts earlier when humidity exceeds 70%, helping prevent grain spoilage.

Change 2 – Broken Sensor Reading Handling

Requirement:
Handle impossible sensor readings and prevent false alarms.
Changes Made:

Added validation to reject humidity values outside the valid range (0%–100%).

```cpp
if(humidity < 0 || humidity > 100)
{
    Serial.println("Invalid humidity value");
    Serial.println("Reading discarded");
    return;
}
```

Result

Invalid sensor readings are ignored and do not trigger false alerts.

Files Updated

* https://wokwi.com/projects/470623986376064001 – Updated threshold logic and sensor validation
* Demo Video – `411723205006_ARUNA_DEVI_C.mp4`
https://drive.google.com/file/d/1ry_otALrNApkb8y5vphTp60_77M8BSEm/view?usp=sharing
