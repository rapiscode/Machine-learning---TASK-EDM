from __future__ import annotations

from dataclasses import dataclass
from typing import Callable

import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, r2_score

from app.schemas.request_response import TrendPoint
from app.services.data_service import get_monthly_average


@dataclass
class ModelSpec:
    label: str
    factory: Callable[[], object]


MODELS: dict[str, ModelSpec] = {
    "linear_regression": ModelSpec("Linear Regression", lambda: LinearRegression()),
    "random_forest": ModelSpec(
        "Random Forest",
        lambda: RandomForestRegressor(n_estimators=250, random_state=42, max_depth=6),
    ),
    "gradient_boosting": ModelSpec(
        "Gradient Boosting",
        lambda: GradientBoostingRegressor(random_state=42),
    ),
}


def _build_features(series: pd.Series, lags: int = 3) -> tuple[np.ndarray, np.ndarray, list[str], np.ndarray]:
    values = series.to_numpy(dtype=float)
    X, y, periods, indices = [], [], [], []
    for i in range(lags, len(values)):
        lag_values = values[i - lags : i]
        X.append([i, *lag_values, np.mean(lag_values), np.std(lag_values)])
        y.append(values[i])
        indices.append(i)
    return np.array(X), np.array(y), periods, np.array(indices)


def _future_feature(history: list[float], step_index: int, lags: int = 3) -> np.ndarray:
    lag_values = history[-lags:]
    return np.array([[step_index, *lag_values, float(np.mean(lag_values)), float(np.std(lag_values))]])


def predict_commodity(commodity: str, model_name: str, forecast_periods: int = 6) -> dict:
    monthly = get_monthly_average(commodity)
    if len(monthly) < 16:
        raise ValueError("Data tidak cukup untuk prediksi")

    series = monthly["harga"].astype(float)
    periods = monthly["periode"].tolist()
    X, y, _, indices = _build_features(series, lags=3)
    split = max(8, int(len(X) * 0.8))
    X_train, X_test = X[:split], X[split:]
    y_train, y_test = y[:split], y[split:]
    test_indices = indices[split:]

    spec = MODELS[model_name]
    model = spec.factory()
    model.fit(X_train, y_train)

    train_pred = model.predict(X_train)
    test_pred = model.predict(X_test) if len(X_test) else np.array([])
    rmse = float(np.sqrt(mean_squared_error(y_test, test_pred))) if len(X_test) else float(np.sqrt(mean_squared_error(y_train, train_pred)))
    score_base = float(r2_score(y_test, test_pred)) if len(X_test) > 1 else float(r2_score(y_train, train_pred))
    accuracy = max(0.0, min(99.99, round(score_base * 100, 2)))

    prediction_map = {int(idx): float(pred) for idx, pred in zip(test_indices, test_pred)}

    history_values = monthly["harga"].round(2).tolist()
    future_predictions = []
    future_periods = []
    last_date = monthly["tanggal"].iloc[-1]
    rolling_history = history_values.copy()
    for step in range(1, forecast_periods + 1):
        next_idx = len(rolling_history)
        feat = _future_feature(rolling_history, next_idx)
        pred = float(model.predict(feat)[0])
        rolling_history.append(pred)
        future_predictions.append(pred)
        future_periods.append((last_date + pd.DateOffset(months=step)).strftime("%Y-%m"))

    chart_data: list[TrendPoint] = []
    for idx, row in monthly.iterrows():
        predicted = prediction_map.get(idx)
        chart_data.append(
            TrendPoint(
                period=row["periode"],
                actual=round(float(row["harga"]), 2),
                predicted=round(predicted, 2) if predicted is not None else None,
                lower_bound=round((predicted - rmse), 2) if predicted is not None else None,
                upper_bound=round((predicted + rmse), 2) if predicted is not None else None,
                is_future=False,
            )
        )

    for period, pred in zip(future_periods, future_predictions):
        chart_data.append(
            TrendPoint(
                period=period,
                actual=None,
                predicted=round(pred, 2),
                lower_bound=round(pred - rmse, 2),
                upper_bound=round(pred + rmse, 2),
                is_future=True,
            )
        )

    avg_change = float(np.mean(np.diff(future_predictions))) if len(future_predictions) > 1 else 0.0
    trend = "NAIK" if avg_change >= 0 else "TURUN"
    notes = (
        f"Prediksi menggunakan model {spec.label} dengan akurasi {accuracy:.2f}%. "
        f"Tren menunjukkan harga akan {trend.lower()} dengan perubahan sekitar Rp {abs(avg_change):.0f} per periode. "
        f"RMSE sebesar {rmse:.0f} menunjukkan tingkat kesalahan prediksi rata-rata model."
    )

    return {
        "commodity": commodity,
        "model": spec.label,
        "accuracy": accuracy,
        "rmse": round(rmse, 2),
        "trend": trend,
        "average_change_per_period": round(avg_change, 2),
        "notes": notes,
        "chart_data": [item.model_dump() for item in chart_data],
    }
