
# HygieneSense AI - Single Sensor Backend with BME688 support
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import random

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/predict")
async def predict():
    # Simulate inference for BME688 sensor unit
    await asyncio.sleep(0.05)
    
    # BME688 Realistic data ranges
    temp = round(random.uniform(22.0, 31.0), 2)
    humid = round(random.uniform(40.0, 75.0), 2)
    press = round(random.uniform(1005.0, 1018.0), 2)
    # Gas resistance usually drops when VOCs/Odors increase
    gas_res = random.randint(80000, 250000)
    
    # Gas resistance drops when VOCs/odors rise; map it to a 0-10 odor scale
    odor_level = round(max(1.0, (250000 - gas_res) / 25000), 1)
    # Score starts at 100 and loses points for odor and for heat/humidity above comfort
    hygiene_score = 100 - odor_level * 5 - max(0, humid - 55) * 0.6 - max(0, temp - 27) * 2
    hygiene_score = max(0, min(100, hygiene_score))

    results = [
        {
            "locationId": "SNSR-001",
            "hygieneScore": int(hygiene_score),
            "odorLevel": odor_level,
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
