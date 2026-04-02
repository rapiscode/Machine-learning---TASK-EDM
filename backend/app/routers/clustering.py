from fastapi import APIRouter, HTTPException

from app.schemas.request_response import ClusteringRequest
from app.services.cluster_service import cluster_regions

router = APIRouter()


@router.post('')
def run_clustering(payload: ClusteringRequest):
    try:
        return cluster_regions(payload.commodity, payload.n_clusters)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
