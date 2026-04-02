from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Any

import pandas as pd


BASE_DIR = Path(__file__).resolve().parents[2]
DATA_PATH = BASE_DIR / "data" / "harga_pertanian_jatim.csv"


@lru_cache(maxsize=1)
def load_data() -> pd.DataFrame:
    df = pd.read_csv(DATA_PATH)
    df["tanggal"] = pd.to_datetime(df["tanggal"])
    return df


@lru_cache(maxsize=1)
def get_summary() -> dict[str, Any]:
    df = load_data()
    return {
        "total_records": int(len(df)),
        "total_commodities": int(df["komoditas"].nunique()),
        "total_regions": int(df["wilayah"].nunique()),
        "start_period": df["periode"].min(),
        "end_period": df["periode"].max(),
    }


def get_commodities() -> list[str]:
    df = load_data()
    return sorted(df["komoditas"].dropna().unique().tolist())


def get_regions() -> list[str]:
    df = load_data()
    return sorted(df["wilayah"].dropna().unique().tolist())


def validate_commodity(commodity: str) -> None:
    if commodity not in get_commodities():
        raise ValueError(f"Komoditas '{commodity}' tidak ditemukan")


def get_commodity_df(commodity: str) -> pd.DataFrame:
    validate_commodity(commodity)
    df = load_data()
    return df[df["komoditas"] == commodity].copy()


def get_monthly_average(commodity: str) -> pd.DataFrame:
    commodity_df = get_commodity_df(commodity)
    monthly = (
        commodity_df.groupby(["periode", "tanggal"], as_index=False)["harga"]
        .mean()
        .sort_values("tanggal")
        .reset_index(drop=True)
    )
    return monthly


def get_region_aggregates(commodity: str) -> pd.DataFrame:
    commodity_df = get_commodity_df(commodity)
    region_df = (
        commodity_df.groupby("wilayah", as_index=False)
        .agg(avg_price=("harga", "mean"), min_price=("harga", "min"), max_price=("harga", "max"), total_records=("harga", "count"))
        .sort_values("avg_price")
        .reset_index(drop=True)
    )
    return region_df
