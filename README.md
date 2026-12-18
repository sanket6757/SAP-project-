# HygieneSense AI Dashboard

A city-authority dashboard for public-toilet hygiene and odor monitoring. It shows readings from a BME688 gas sensor (temperature, humidity, pressure, gas resistance), hygiene and odor scores, an incident log, a crew-dispatch action, and an AI "command brief" written by Google Gemini.

Part of the Smart India Hackathon idea on smart odor analytics.

## Run it

Needs Node.js 18+ and Python 3.10+.

```bash
# 1. Dashboard
npm install
cp .env.example .env.local     # add your GEMINI_API_KEY (only needed for the AI brief)
npm run dev                    # http://localhost:3000

# 2. Sensor/model server (optional)
pip install -r requirements.txt
python server.py               # http://localhost:5000/predict
```

Without the server running, the dashboard falls back to simulated readings and shows the link as broken. Set the endpoint in the **Technical Gateway** tab.

## Notes
- `server.py` generates simulated BME688 values. To use real hardware, return the same JSON fields from your sensor or trained model (see `services/inferenceService.ts`).
- The Gemini key is built into the browser bundle by Vite, so use this only locally or with a restricted key. For a public deployment, call Gemini from a backend instead.
