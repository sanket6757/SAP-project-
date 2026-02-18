
# HygieneSense AI - Single Sensor Backend with BME688 support
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import random
import time

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/predict")
async def predict():
    # Simulate inference for BME688 sensor unit
    time.sleep(0.05)
    
    # BME688 Realistic data ranges
    temp = round(random.uniform(22.0, 31.0), 2)
    humid = round(random.uniform(40.0, 75.0), 2)
    press = round(random.uniform(1005.0, 1018.0), 2)
    # Gas resistance usually drops when VOCs/Odors increase
    gas_res = random.randint(80000, 250000)
    
    # Simple logic: higher humidity/temp = lower hygiene score
    hygiene_score = max(0, 100 - (humid * 0.5) - (temp * 1.5))
    odor_level = round((250000 - gas_res) / 25000, 1) # Normalizing gas res to 0-10 odor scale
    
    results = [
        {
            "locationId": "SNSR-001",
            "hygieneScore": int(hygiene_score),
            "odorLevel": max(1.0, odor_level),
            "wasteLevel": random.randint(30, 80),
            "temperature": temp,
            "humidity": humid,
            "pressure": press,
            "gasResistance": gas_res,
            "detectedAlerts": []
        }
    ]
    
    return results

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
