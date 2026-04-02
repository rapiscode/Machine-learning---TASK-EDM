HEAD
# Agriculture ML Analytics

Project demo mirip video TikTok yang kamu kirim: analisis harga komoditas pertanian Jawa Timur dengan FastAPI.

## Fitur backend
- Ringkasan dataset
- Statistik komoditas
- Visualisasi tren harga bulanan
- Prediksi machine learning
- Clustering wilayah dengan K-Means

## Jalankan backend
```bash
cd backend
uvicorn app.main:app --reload
```

Buka:
- API root: http://127.0.0.1:8000/
- Swagger docs: http://127.0.0.1:8000/docs

## Endpoint utama
- `GET /api/health`
- `GET /api/dataset/summary`
- `GET /api/dataset/commodities`
- `GET /api/dataset/regions`
- `GET /api/dataset/statistics/{commodity}`
- `GET /api/visualization/trend?commodity=KEDELAI`
- `GET /api/prediction/models`
- `POST /api/prediction`
- `POST /api/clustering`

## Dataset
Dataset demo sudah disiapkan di:
`backend/data/harga_pertanian_jatim.csv`

Jumlah data diset supaya mirip video:
- 9,653 records
- 6 komoditas
- 31 wilayah
- periode 2020-01 sampai 2025-07
# Machine-learning---TASK-EDM
3b66cd3ed5397cdb07d6d69e9a321455723b5640
