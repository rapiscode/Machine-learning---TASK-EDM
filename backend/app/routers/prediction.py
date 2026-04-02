from fastapi import APIRouter, HTTPException

from app.schemas.request_response import PredictionRequest
from app.services.ml_service import predict_commodity

router = APIRouter()


@router.get('/models')
def models():
    return {
        'models': [
            {'value': 'linear_regression', 'label': 'Linear Regression - Baseline'},
            {'value': 'random_forest', 'label': 'Random Forest - Akurat & Robust'},
            {'value': 'gradient_boosting', 'label': 'Gradient Boosting - High Performance'},
        ]
    }


@router.post('')
def run_prediction(payload: PredictionRequest):
    try:
        return predict_commodity(payload.commodity, payload.model_name, payload.forecast_periods)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
