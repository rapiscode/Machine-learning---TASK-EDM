from __future__ import annotations

from collections import defaultdict

from sklearn.cluster import KMeans

from app.services.data_service import get_region_aggregates


CLUSTER_LABELS = ["Harga Rendah", "Harga Menengah", "Harga Tinggi", "Sangat Tinggi", "Premium"]


def cluster_regions(commodity: str, n_clusters: int = 3) -> dict:
    region_df = get_region_aggregates(commodity)
    X = region_df[["avg_price"]]

    model = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    region_df["cluster"] = model.fit_predict(X)

    # rank cluster by center so label order is meaningful
    centers = {
        cluster_id: float(center[0])
        for cluster_id, center in enumerate(model.cluster_centers_)
    }
    ordered_clusters = sorted(centers, key=centers.get)
    label_map = {cluster_id: CLUSTER_LABELS[i] for i, cluster_id in enumerate(ordered_clusters)}
    region_df["cluster_name"] = region_df["cluster"].map(label_map)

    groups = []
    for cluster_id in ordered_clusters:
        cluster_name = label_map[cluster_id]
        cluster_rows = region_df[region_df["cluster"] == cluster_id].sort_values("avg_price")
        groups.append(
            {
                "name": cluster_name,
                "average_price": round(float(cluster_rows["avg_price"].mean()), 2),
                "range": {
                    "min": round(float(cluster_rows["avg_price"].min()), 2),
                    "max": round(float(cluster_rows["avg_price"].max()), 2),
                },
                "total_regions": int(len(cluster_rows)),
                "regions": [
                    {
                        "name": row["wilayah"],
                        "avg_price": round(float(row["avg_price"]), 2),
                        "min_price": round(float(row["min_price"]), 2),
                        "max_price": round(float(row["max_price"]), 2),
                        "total_records": int(row["total_records"]),
                    }
                    for _, row in cluster_rows.iterrows()
                ],
            }
        )

    return {
        "commodity": commodity,
        "algorithm": "K-Means",
        "n_clusters": n_clusters,
        "groups": groups,
    }
