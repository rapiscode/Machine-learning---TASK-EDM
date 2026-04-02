from typing import List, Literal, Optional
from pydantic import BaseModel, Field


ModelName = Literal["linear_regression", "random_forest", "gradient_boosting"]


class PredictionRequest(BaseModel):
    commodity: str = Field(..., description="Nama komoditas")
    model_name: ModelName = Field(..., description="Model machine learning")
    forecast_periods: int = Field(6, ge=1, le=12)


class TrendPoint(BaseModel):
    period: str
    actual: Optional[float] = None
    predicted: Optional[float] = None
    lower_bound: Optional[float] = None
    upper_bound: Optional[float] = None
    is_future: bool = False


class PredictionResponse(BaseModel):
    commodity: str
    model: str
    accuracy: float
    rmse: float
    trend: str
    average_change_per_period: float
    notes: str
    chart_data: List[TrendPoint]


class ClusteringRequest(BaseModel):
    commodity: str = Field(..., description="Nama komoditas")
    n_clusters: int = Field(3, ge=2, le=5)

