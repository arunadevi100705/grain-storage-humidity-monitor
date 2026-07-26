/*
  Grain Storage Humidity & Temperature Monitoring System
  ESP32 DHT22 Sensor Sketch for Wokwi Simulation
  
  Features:
  - Reads Humidity (%) and Temperature (°C) from DHT22 Sensor.
  - Calculates Health Score = 100 - (humidity - 60) * 2.
  - Classifies Status: Safe (<60%), Warning (60-75%), Danger (>75%).
  - Triggers Red Warning LED & LCD Alert when Humidity > 75%.
  - Sends JSON Payload via HTTP POST directly to Supabase REST API endpoint.
*/

#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

// WiFi Configuration (Wokwi Virtual WiFi)
const char* ssid = "Wokwi-GUEST";
const char* password = "";

// Supabase REST API Configuration
// Replace with your actual Supabase URL & Anon Key from your Dashboard
const char* supabase_url = "YOUR_SUPABASE_URL/rest/v1/grain_readings";
const char* supabase_key = "YOUR_SUPABASE_ANON_KEY";
const char* warehouse_id = "WH-ESP32-S1";

// Hardware Pins
#define DHTPIN 15
#define DHTTYPE DHT22
#define ALERT_LED_PIN 2

DHT dht(DHTPIN, DHTTYPE);
LiquidCrystal_I2C lcd(0x27, 16, 2);

unsigned long lastSendTime = 0;
const unsigned long sendInterval = 10000; // Send reading every 10 seconds

void setup() {
  Serial.begin(115200);
  pinMode(ALERT_LED_PIN, OUTPUT);
  
  // Initialize LCD Display
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Grain Storage");
  lcd.setCursor(0, 1);
  lcd.print("Sensor System");

  // Initialize DHT Sensor
  dht.begin();

  // Connect to WiFi
  Serial.print("Connecting to WiFi");
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi Connected successfully!");
  delay(1500);
  lcd.clear();
}

void loop() {
  float humidity = dht.readHumidity();
  float tempC = dht.readTemperature();

  if (isnan(humidity) || isnan(tempC)) {
    Serial.println("Failed to read from DHT sensor!");
    lcd.setCursor(0, 0);
    lcd.print("Sensor Error!   ");
    delay(2000);
    return;
  }

  // Calculate Health Score: 100 - (humidity - 60) * 2
  float healthScore = 100.0;
  if (humidity > 60.0) {
    healthScore = 100.0 - (humidity - 60.0) * 2.0;
    if (healthScore < 0.0) healthScore = 0.0;
  }

  // Determine Status & Alert
  bool isDanger = (humidity > 75.0);
  bool isWarning = (humidity >= 60.0 && humidity <= 75.0);
  
  // Update Alert LED
  digitalWrite(ALERT_LED_PIN, isDanger ? HIGH : LOW);

  // Update LCD Display
  lcd.setCursor(0, 0);
  lcd.print("H:" + String(humidity, 1) + "% T:" + String(tempC, 1) + "C  ");
  
  lcd.setCursor(0, 1);
  if (isDanger) {
    lcd.print("STATUS: DANGER! ");
  } else if (isWarning) {
    lcd.print("STATUS: WARNING ");
  } else {
    lcd.print("STATUS: SAFE    ");
  }

  // Periodically send data to Supabase REST API
  if (millis() - lastSendTime >= sendInterval) {
    lastSendTime = millis();
    sendDataToSupabase(warehouse_id, humidity, tempC, healthScore, isDanger);
  }

  delay(1000);
}

void sendDataToSupabase(const char* whId, float humidity, float temp, float health, bool alert) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi not connected. Skipping HTTP POST.");
    return;
  }

  HTTPClient http;
  http.begin(supabase_url);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("apikey", supabase_key);
  http.addHeader("Authorization", String("Bearer ") + supabase_key);
  http.addHeader("Prefer", "return=representation");

  // Create JSON Payload
  String jsonPayload = "{";
  jsonPayload += "\"warehouse_id\":\"" + String(whId) + "\",";
  jsonPayload += "\"humidity_pct\":" + String(humidity, 2) + ",";
  jsonPayload += "\"temperature_c\":" + String(temp, 2) + ",";
  jsonPayload += "\"health_score\":" + String(health, 2) + ",";
  jsonPayload += "\"alert_flag\":" + String(alert ? "true" : "false");
  jsonPayload += "}";

  Serial.println("Sending HTTP POST to Supabase:");
  Serial.println(jsonPayload);

  int httpResponseCode = http.POST(jsonPayload);
  
  if (httpResponseCode > 0) {
    Serial.print("HTTP Response code: ");
    Serial.println(httpResponseCode);
    String response = http.getString();
    Serial.println("Response: " + response);
  } else {
    Serial.print("HTTP Error code: ");
    Serial.println(httpResponseCode);
  }

  http.end();
}
