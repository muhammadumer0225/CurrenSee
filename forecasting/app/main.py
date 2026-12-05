
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Literal

from app.forecast_service import generate_forecasts

app = FastAPI(
    title="CurrenSee Forecasting API",
    description="Currency forecasting using ARIMA and ETS models",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ForecastRequest(BaseModel):
    from_currency: str = Field(min_length=3, max_length=3)
    to_currency: str = Field(min_length=3, max_length=3)
    rates: list[dict] = Field(min_length=30)
    horizons: list[Literal[1, 7, 30]] = [1, 7, 30]


@app.get("/")
def root():
    return {
        "success": True,
        "message": "CurrenSee Forecasting API is running",
    }


@app.get("/health")
def health():
    return {
        "success": True,
        "service": "forecasting",
        "status": "healthy",
        "models": ["ARIMA", "ETS"],
    }


@app.post("/forecast")
def forecast(request: ForecastRequest):
    try:
        results = generate_forecasts(
            request.rates,
            request.horizons,
        )

        return {
            "success": True,
            "from": request.from_currency.upper(),
            "to": request.to_currency.upper(),
            "results": results,
        }

    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error))

    except RuntimeError as error:
        raise HTTPException(status_code=500, detail=str(error))
