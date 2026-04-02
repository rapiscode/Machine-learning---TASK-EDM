from fastapi import APIRouter, HTTPException, Query

from app.services.data_service import get_monthly_average

router = APIRouter()


@router.get('/trend')
def trend(commodity: str = Query(...)):
    try:
        monthly = get_monthly_average(commodity)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    return {
        'commodity': commodity,
        'data': [
            {
                'period': row['periode'],
                'price': round(float(row['harga']), 2),
            }
            for _, row in monthly.iterrows()
        ],
    }
