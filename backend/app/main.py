from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import clustering, dataset, prediction, visualization
from app.services.data_service import get_summary

app = FastAPI(
    title='Agriculture ML Analytics API',
    description='API analisis harga komoditas Jawa Timur dengan FastAPI dan machine learning.',
    version='1.0.0',
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(dataset.router, prefix='/api/dataset', tags=['Dataset'])
app.include_router(visualization.router, prefix='/api/visualization', tags=['Visualization'])
app.include_router(prediction.router, prefix='/api/prediction', tags=['Prediction'])
app.include_router(clustering.router, prefix='/api/clustering', tags=['Clustering'])


@app.get('/')
def root():
    summary = get_summary()
    return {
        'message': 'Agriculture ML Analytics API is running',
        'backend_connected': True,
        'total_records': summary['total_records'],
    }


@app.get('/api/health')
def health():
    summary = get_summary()
    return {
        'status': 'ok',
        'backend_connected': True,
        'total_records': summary['total_records'],
    }
