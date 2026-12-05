
import warnings

import numpy as np
import pandas as pd
from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tsa.holtwinters import ExponentialSmoothing

warnings.filterwarnings("ignore")


def prepare_series(rates):
    """Validate and prepare historical daily exchange rates."""
    if not isinstance(rates, list) or len(rates) < 30:
        raise ValueError("At least 30 historical rates are required.")

    frame = pd.DataFrame(rates)

    if not {"date", "rate"}.issubset(frame.columns):
        raise ValueError("Each rate must contain date and rate fields.")

    frame["date"] = pd.to_datetime(frame["date"], errors="coerce")
    frame["rate"] = pd.to_numeric(frame["rate"], errors="coerce")

    frame = frame.dropna(subset=["date", "rate"])
    frame = frame[frame["rate"] > 0]
    frame = frame.sort_values("date").drop_duplicates("date")
    frame = frame.set_index("date").asfreq("D")

    frame["rate"] = frame["rate"].interpolate(method="time").ffill().bfill()

    series = frame["rate"].astype(float)

    if len(series) < 30 or not np.isfinite(series).all():
        raise ValueError("Insufficient valid historical rates.")

    return series


def calculate_trend(last_rate, forecast_rate):
    change = ((forecast_rate - last_rate) / last_rate) * 100

    if change > 0.1:
        trend = "up"
    elif change < -0.1:
        trend = "down"
    else:
        trend = "stable"

    return trend, round(float(change), 4)


def forecast_arima(series, horizon):
    model = ARIMA(
        series,
        order=(1, 1, 1),
        enforce_stationarity=False,
        enforce_invertibility=False,
    )

    fitted = model.fit()
    result = fitted.get_forecast(steps=horizon)

    predicted = np.maximum(result.predicted_mean.to_numpy(), 0.000001)
    intervals = result.conf_int(alpha=0.05)

    lower = np.maximum(intervals.iloc[:, 0].to_numpy(), 0.000001)
    upper = np.maximum(intervals.iloc[:, 1].to_numpy(), 0.000001)

    return predicted, lower, upper


def forecast_ets(series, horizon):
    model = ExponentialSmoothing(
        series,
        trend="add",
        seasonal=None,
        initialization_method="estimated",
    )

    fitted = model.fit(optimized=True)
    predicted = np.maximum(fitted.forecast(horizon).to_numpy(), 0.000001)

    residuals = np.asarray(fitted.resid)
    residuals = residuals[np.isfinite(residuals)]

    if len(residuals) > 1:
        residual_std = float(np.std(residuals, ddof=1))
    else:
        residual_std = 0.0

    steps = np.arange(1, horizon + 1)
    margin = 1.96 * residual_std * np.sqrt(steps)

    lower = np.maximum(predicted - margin, 0.000001)
    upper = np.maximum(predicted + margin, 0.000001)

    return predicted, lower, upper


def build_forecast(series, model_name, horizon, predicted, lower, upper):
    last_rate = float(series.iloc[-1])
    final_rate = float(predicted[-1])

    trend, change_percent = calculate_trend(last_rate, final_rate)

    forecast_dates = pd.date_range(
        start=series.index[-1] + pd.Timedelta(days=1),
        periods=horizon,
        freq="D",
    )

    forecasts = []

    for index, date in enumerate(forecast_dates):
        forecasts.append({
            "date": date.strftime("%Y-%m-%d"),
            "rate": round(float(predicted[index]), 6),
            "lower": round(float(lower[index]), 6),
            "upper": round(float(upper[index]), 6),
        })

    return {
        "model": model_name,
        "horizon": horizon,
        "lastHistoricalRate": round(last_rate, 6),
        "predictedRate": round(final_rate, 6),
        "trend": trend,
        "changePercent": change_percent,
        "confidenceLevel": 0.95,
        "forecasts": forecasts,
    }


def generate_forecasts(rates, horizons=None):
    series = prepare_series(rates)
    horizons = horizons or [1, 7, 30]

    if not isinstance(horizons, list) or not horizons:
        raise ValueError("At least one forecast horizon is required.")

    if any(
        isinstance(day, bool) or not isinstance(day, int) or day not in [1, 7, 30]
        for day in horizons
    ):
        raise ValueError("Supported forecast horizons are 1, 7 and 30 days.")

    results = {}

    for model_name, model_function in [
        ("ARIMA", forecast_arima),
        ("ETS", forecast_ets),
    ]:
        model_results = {}

        try:
            for horizon in horizons:
                predicted, lower, upper = model_function(series, horizon)

                model_results[f"{horizon}d"] = build_forecast(
                    series,
                    model_name,
                    horizon,
                    predicted,
                    lower,
                    upper,
                )

            results[model_name.lower()] = {
                "success": True,
                "forecasts": model_results,
            }

        except Exception as error:
            results[model_name.lower()] = {
                "success": False,
                "error": str(error),
                "forecasts": {},
            }

    if not any(result["success"] for result in results.values()):
        raise RuntimeError("Both forecasting models failed.")

    return results
