from fastapi import APIRouter, HTTPException

from app.services.data_service import get_commodities, get_regions, get_summary, get_commodity_df

router = APIRouter()


@router.get('/summary')
def dataset_summary():
    return get_summary()


@router.get('/commodities')
def commodities():
    return {'commodities': get_commodities()}


@router.get('/regions')
def regions():
    return {'regions': get_regions()}


@router.get('/statistics/{commodity}')
def commodity_statistics(commodity: str):
    try:
        df = get_commodity_df(commodity)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    return {
        'commodity': commodity,
        'average_price': round(float(df['harga'].mean()), 2),
        'min_price': round(float(df['harga'].min()), 2),
        'max_price': round(float(df['harga'].max()), 2),
        'std_dev': round(float(df['harga'].std()), 2),
        'records': int(len(df)),
    }
