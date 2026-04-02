from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    r = client.get('/api/health')
    assert r.status_code == 200
    data = r.json()
    assert data['status'] == 'ok'
    assert data['total_records'] == 9653


def test_summary():
    r = client.get('/api/dataset/summary')
    assert r.status_code == 200
    data = r.json()
    assert data['total_commodities'] == 6
    assert data['total_regions'] == 31
    assert data['start_period'] == '2020-01'
    assert data['end_period'] == '2025-07'


def test_prediction():
    r = client.post('/api/prediction', json={
        'commodity': 'JAGUNG PIPIL KERING',
        'model_name': 'random_forest',
        'forecast_periods': 6,
    })
    assert r.status_code == 200, r.text
    data = r.json()
    assert data['commodity'] == 'JAGUNG PIPIL KERING'
    assert len(data['chart_data']) >= 70
    assert data['model'] == 'Random Forest'


def test_clustering():
    r = client.post('/api/clustering', json={
        'commodity': 'KEDELAI',
        'n_clusters': 3,
    })
    assert r.status_code == 200, r.text
    data = r.json()
    assert data['algorithm'] == 'K-Means'
    assert len(data['groups']) == 3
    assert sum(group['total_regions'] for group in data['groups']) == 31
