import json
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

DATA_DIR = Path(__file__).parent.parent / "data"
DATASETS = ["countries", "history", "forecasts", "accuracy", "movers"]


def load(name):
    with open(DATA_DIR / f"{name}.json", encoding="utf-8") as f:
        return json.load(f)


# Load everything once, when the server starts
DATA = {name: load(name) for name in DATASETS}

app = FastAPI(title="EnergyShift API")

# CORS: lets the website (a different address) ask this server for data
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/country/{name}")
def get_country(name: str):
    """History and forecast for one country."""
    if name not in DATA["forecasts"]:
        raise HTTPException(status_code=404, detail=f"No forecast for '{name}'")
    return {
        "country": name,
        "history": DATA["history"][name],
        "forecast": DATA["forecasts"][name],
    }


@app.get("/api/{name}")
def get_dataset(name: str):
    """Return one whole dataset (countries, history, forecasts, accuracy, movers)."""
    if name not in DATA:
        raise HTTPException(status_code=404, detail=f"Unknown dataset '{name}'")
    return DATA[name]