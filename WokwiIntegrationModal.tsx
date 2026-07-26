import React, { useState } from 'react';
import { X, Copy, Check, ExternalLink, Cpu, BookOpen } from 'lucide-react';

interface WokwiIntegrationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DIAGRAM_JSON = `{
  "version": 1,
  "author": "Grain Storage Monitor",
  "editor": "wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp", "top": 0, "left": 0 },
    { "type": "wokwi-dht22", "id": "dht1", "top": -120, "left": 140 },
    { "type": "wokwi-lcd1602-i2c", "id": "lcd1", "top": 180, "left": 120 }
  ],
  "connections": [
    [ "dht1:VCC", "esp:3V3", "red", [] ],
    [ "dht1:SDA", "esp:15", "green", [] ],
    [ "dht1:GND", "esp:GND.1", "black", [] ],
    [ "lcd1:GND", "esp:GND.1", "black", [] ],
    [ "lcd1:VCC", "esp:5V", "red", [] ],
    [ "lcd1:SDA", "esp:21", "blue", [] ],
    [ "lcd1:SCL", "esp:22", "yellow", [] ]
  ]
}`;

const SKETCH_CODE = `/* ESP32 DHT22 Grain Storage Sensor for Wokwi */
#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

#define DHTPIN 15
#define DHTTYPE DHT22

DHT dht(DHTPIN, DHTTYPE);
const char* ssid = "Wokwi-GUEST";
const char* password = "";

// Configure your Supabase or API Endpoint
const char* supabase_url = "YOUR_SUPABASE_URL/rest/v1/grain_readings";
const char* supabase_key = "YOUR_SUPABASE_ANON_KEY";

void setup() {
  Serial.begin(115200);
  dht.begin();
  WiFi.begin(ssid, password);
}

void loop() {
  float h = dht.readHumidity();
  float t = dht.readTemperature();
  if (!isnan(h) && !isnan(t)) {
    Serial.printf("Humidity: %.1f%%, Temp: %.1f C\\n", h, t);
    // Send HTTP POST to Supabase...
  }
  delay(10000);
}`;

export const WokwiIntegrationModal: React.FC<WokwiIntegrationModalProps> = ({ isOpen, onClose }) => {
  const [copiedDiagram, setCopiedDiagram] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, type: 'diagram' | 'code') => {
    navigator.clipboard.writeText(text);
    if (type === 'diagram') {
      setCopiedDiagram(true);
      setTimeout(() => setCopiedDiagram(false), 2000);
    } else {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                ESP32 Sensor Wokwi Setup Guide
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Connect physical or virtual ESP32 hardware to your dashboard
              </p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-700 dark:text-slate-300">
          
          {/* Step 1 */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2 font-bold text-slate-900 dark:text-white text-base">
              <span className="w-6 h-6 rounded-full bg-emerald-500 text-white text-xs flex items-center justify-center">1</span>
              <span>Open Wokwi ESP32 Simulator</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 pl-8">
              Open Wokwi.com online simulator and select the ESP32 project template.
            </p>
            <div className="pl-8">
              <a
                href="https://wokwi.com/projects/470623986376064001"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs shadow-sm transition-all"
              >
                <span>Launch Wokwi ESP32 Simulator</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Step 2 */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2 font-bold text-slate-900 dark:text-white text-base">
              <span className="w-6 h-6 rounded-full bg-emerald-500 text-white text-xs flex items-center justify-center">2</span>
              <span>Copy Circuit Diagram (`diagram.json`)</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 pl-8">
              Paste into the `diagram.json` tab on Wokwi to auto-connect ESP32, DHT22 sensor, and LCD display.
            </p>
            <div className="pl-8">
              <button
                onClick={() => copyToClipboard(DIAGRAM_JSON, 'diagram')}
                className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs transition-all border border-slate-200 dark:border-slate-700"
              >
                {copiedDiagram ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                <span>{copiedDiagram ? 'Copied diagram.json!' : 'Copy diagram.json'}</span>
              </button>
            </div>
          </div>

          {/* Step 3 */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2 font-bold text-slate-900 dark:text-white text-base">
              <span className="w-6 h-6 rounded-full bg-emerald-500 text-white text-xs flex items-center justify-center">3</span>
              <span>Copy Arduino C++ Sketch (`sketch.ino`)</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 pl-8">
              Paste into `sketch.ino` file on Wokwi. Configure your Supabase URL & Anon key to push live sensor metrics.
            </p>
            <div className="pl-8">
              <button
                onClick={() => copyToClipboard(SKETCH_CODE, 'code')}
                className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs transition-all border border-slate-200 dark:border-slate-700"
              >
                {copiedCode ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                <span>{copiedCode ? 'Copied sketch.ino!' : 'Copy sketch.ino C++ Code'}</span>
              </button>
            </div>
          </div>

          {/* Location of local files */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
            <div className="font-semibold text-slate-900 dark:text-white mb-1 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-amber-500" />
              <span>Project Wokwi Files Location:</span>
            </div>
            <code className="text-amber-600 dark:text-amber-400 font-mono">
              d:/grain-storage-monitor/wokwi/diagram.json<br />
              d:/grain-storage-monitor/wokwi/sketch.ino
            </code>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold text-xs transition-all"
          >
            Close Guide
          </button>
        </div>

      </div>
    </div>
  );
};
