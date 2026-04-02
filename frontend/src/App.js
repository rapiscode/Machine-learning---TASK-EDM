import React, { useEffect, useMemo, useState } from "react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  ReferenceLine,
} from "recharts";

const API_BASE = "http://127.0.0.1:8000/api";

const theme = {
  bg: "#f5f7fb",
  card: "#ffffff",
  text: "#0f172a",
  muted: "#64748b",
  primary: "#2563eb",
  primarySoft: "#dbeafe",
  border: "#e2e8f0",
  success: "#16a34a",
  warning: "#f59e0b",
  danger: "#dc2626",
};

function formatCurrency(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "-";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "-";
  return new Intl.NumberFormat("id-ID").format(value);
}

function getTrendBadge(trend) {
  if (trend === "NAIK") {
    return {
      text: "Naik",
      bg: "#dcfce7",
      color: "#166534",
    };
  }
  if (trend === "TURUN") {
    return {
      text: "Turun",
      bg: "#fee2e2",
      color: "#991b1b",
    };
  }
  return {
    text: "-",
    bg: "#e2e8f0",
    color: "#334155",
  };
}

function Card({ title, value, subtitle }) {
  return (
    <div
      style={{
        background: theme.card,
        borderRadius: 18,
        padding: 20,
        boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
        border: `1px solid ${theme.border}`,
      }}
    >
      <div style={{ fontSize: 14, color: theme.muted, marginBottom: 10 }}>{title}</div>
      <div style={{ fontSize: 32, fontWeight: 800, color: theme.text }}>{value}</div>
      {subtitle ? (
        <div style={{ marginTop: 10, fontSize: 13, color: theme.muted }}>{subtitle}</div>
      ) : null}
    </div>
  );
}

function SectionCard({ title, subtitle, right, children }) {
  return (
    <div
      style={{
        background: theme.card,
        borderRadius: 22,
        padding: 24,
        border: `1px solid ${theme.border}`,
        boxShadow: "0 12px 36px rgba(15, 23, 42, 0.06)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          alignItems: "flex-start",
          flexWrap: "wrap",
          marginBottom: 20,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 28, color: theme.text }}>{title}</h2>
          {subtitle ? (
            <p style={{ margin: "8px 0 0", color: theme.muted, fontSize: 14 }}>{subtitle}</p>
          ) : null}
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

function TabButton({ active, children, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        border: "none",
        cursor: "pointer",
        padding: "12px 18px",
        borderRadius: 14,
        fontWeight: 700,
        fontSize: 14,
        background: active ? theme.primary : "#e9eef7",
        color: active ? "#fff" : theme.text,
        boxShadow: active ? "0 10px 24px rgba(37, 99, 235, 0.25)" : "none",
        transition: "0.2s ease",
      }}
    >
      {children}
    </button>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <label style={{ fontSize: 14, fontWeight: 600, color: theme.text }}>{label}</label>
      <select
        value={value}
        onChange={onChange}
        style={{
          padding: "12px 14px",
          borderRadius: 12,
          border: `1px solid ${theme.border}`,
          fontSize: 14,
          outline: "none",
          background: "#fff",
        }}
      >
        {options.map((item) => (
          <option key={item.value || item} value={item.value || item}>
            {item.label || item}
          </option>
        ))}
      </select>
    </div>
  );
}

function InputField({ label, value, onChange, type = "text", min, max }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <label style={{ fontSize: 14, fontWeight: 600, color: theme.text }}>{label}</label>
      <input
        type={type}
        value={value}
        min={min}
        max={max}
        onChange={onChange}
        style={{
          padding: "12px 14px",
          borderRadius: 12,
          border: `1px solid ${theme.border}`,
          fontSize: 14,
          outline: "none",
          background: "#fff",
        }}
      />
    </div>
  );
}

function PrimaryButton({ children, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        border: "none",
        cursor: disabled ? "not-allowed" : "pointer",
        padding: "12px 18px",
        borderRadius: 12,
        fontWeight: 700,
        background: disabled ? "#93c5fd" : theme.primary,
        color: "#fff",
        minHeight: 46,
        boxShadow: disabled ? "none" : "0 10px 24px rgba(37, 99, 235, 0.2)",
      }}
    >
      {children}
    </button>
  );
}

function LoadingBox({ text = "Loading..." }) {
  return (
    <div
      style={{
        background: "#fff",
        border: `1px dashed ${theme.border}`,
        borderRadius: 18,
        padding: 20,
        color: theme.muted,
      }}
    >
      {text}
    </div>
  );
}

function ErrorBox({ text }) {
  return (
    <div
      style={{
        background: "#fef2f2",
        border: "1px solid #fecaca",
        borderRadius: 16,
        padding: 16,
        color: "#991b1b",
        fontSize: 14,
      }}
    >
      {text}
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div
      style={{
        background: "#f8fafc",
        border: `1px solid ${theme.border}`,
        borderRadius: 16,
        padding: 16,
      }}
    >
      <div style={{ fontSize: 13, color: theme.muted, marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 800, color: theme.text }}>{value}</div>
    </div>
  );
}

function EmptyState({ title, text }) {
  return (
    <div
      style={{
        background: "#fff",
        border: `1px dashed ${theme.border}`,
        borderRadius: 18,
        padding: 26,
      }}
    >
      <h3 style={{ margin: 0, fontSize: 18, color: theme.text }}>{title}</h3>
      <p style={{ margin: "8px 0 0", color: theme.muted }}>{text}</p>
    </div>
  );
}

function formatAxisNumber(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  return new Intl.NumberFormat("id-ID").format(Math.round(value));
}

function formatShortPeriod(period) {
  if (!period) return "-";

  const [year, month] = String(period).split("-");
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
  ];

  if (year && month) {
    const m = Number(month);
    if (m >= 1 && m <= 12) {
      return `${monthNames[m - 1]} ${year}`;
    }
  }

  return period;
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  const item = payload[0];

  return (
    <div
      style={{
        background: "#ffffff",
        border: `1px solid ${theme.border}`,
        borderRadius: 14,
        padding: 12,
        boxShadow: "0 10px 30px rgba(15, 23, 42, 0.12)",
      }}
    >
      <div style={{ fontWeight: 700, color: theme.text, marginBottom: 6 }}>
        {formatShortPeriod(label)}
      </div>
      <div style={{ color: theme.muted, fontSize: 14 }}>
        Harga rata-rata: <b style={{ color: theme.text }}>{formatCurrency(item.value)}</b>
      </div>
    </div>
  );
}

function TrendAreaChart({ data, commodity }) {
  const chartData = (data || [])
    .map((item, index) => ({
      period:
        item.period ||
        item.month ||
        item.date ||
        item.label ||
        `P-${index + 1}`,
      value:
        item.actual ??
        item.price ??
        item.avg_price ??
        item.average_price ??
        item.value ??
        null,
    }))
    .filter((item) => item.value !== null && item.value !== undefined);

  if (!chartData.length) {
    return <EmptyState title="Grafik belum tersedia" text="Data grafik belum ada." />;
  }

  return (
    <div
      style={{
        background: "#fff",
        border: `1px solid ${theme.border}`,
        borderRadius: 18,
        padding: 18,
      }}
    >
      <div style={{ marginBottom: 14 }}>
        <h3 style={{ margin: 0, color: theme.text, fontSize: 24 }}>
          Tren Harga {commodity}
        </h3>
      </div>

      <div style={{ width: "100%", height: 380 }}>
        <ResponsiveContainer>
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 20, left: 10, bottom: 20 }}
          >
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34d399" stopOpacity={0.75} />
                <stop offset="55%" stopColor="#6ee7b7" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#d1fae5" stopOpacity={0.08} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />

            <XAxis
              dataKey="period"
              tickFormatter={formatShortPeriod}
              tick={{ fontSize: 11, fill: "#64748b" }}
              minTickGap={24}
              angle={-30}
              textAnchor="end"
              height={60}
            />

            <YAxis
              tickFormatter={formatAxisNumber}
              tick={{ fontSize: 11, fill: "#64748b" }}
              width={70}
            />

            <Tooltip content={<CustomTooltip />} />

            <Area
              type="monotone"
              dataKey="value"
              stroke="#34d399"
              strokeWidth={3}
              fill="url(#colorPrice)"
              dot={false}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function PredictionChart({ data }) {
  const chartData = (data || [])
    .map((item, index) => ({
      period:
        item.period ||
        item.month ||
        item.date ||
        item.label ||
        `P-${index + 1}`,
      actual: item.actual ?? null,
      predicted: item.predicted ?? null,
      lower_bound: item.lower_bound ?? null,
      upper_bound: item.upper_bound ?? null,
      is_future: item.is_future ?? (item.actual == null && item.predicted != null),
    }))
    .filter(
      (item) =>
        item.actual !== null ||
        item.predicted !== null ||
        item.lower_bound !== null ||
        item.upper_bound !== null
    );

  if (!chartData.length) {
    return <EmptyState title="Grafik prediksi belum tersedia" text="Data prediksi belum ada." />;
  }

  const forecastStartIndex = chartData.findIndex((item) => item.is_future);
  const forecastStartPeriod =
    forecastStartIndex >= 0 ? chartData[forecastStartIndex].period : null;
  const forecastEndPeriod =
    forecastStartIndex >= 0 ? chartData[chartData.length - 1].period : null;

  const values = chartData.flatMap((item) =>
    [item.actual, item.predicted, item.lower_bound, item.upper_bound].filter(
      (v) => v !== null && v !== undefined
    )
  );

  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const padding = Math.max((maxValue - minValue) * 0.12, 80);

  return (
    <div
      style={{
        background: "#fff",
        border: `1px solid ${theme.border}`,
        borderRadius: 18,
        padding: 20,
      }}
    >
      <div
        style={{
          marginBottom: 18,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h3 style={{ margin: 0, color: theme.text, fontSize: 24 }}>
            Grafik Prediksi Harga
          </h3>
          <p
            style={{
              margin: "6px 0 0",
              fontSize: 13,
              color: theme.muted,
            }}
          >
            Perbandingan data aktual dan hasil forecast periode berikutnya.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: 14,
            flexWrap: "wrap",
            fontSize: 13,
            color: theme.muted,
            alignItems: "center",
          }}
        >
          <span><span style={{ color: "#0f172a", fontWeight: 700 }}>●</span> Aktual</span>
          <span><span style={{ color: "#2563eb", fontWeight: 700 }}>●</span> Prediksi</span>
          <span><span style={{ color: "#94a3b8", fontWeight: 700 }}>●</span> Range</span>
        </div>
      </div>

      <div style={{ width: "100%", height: 420 }}>
        <ResponsiveContainer>
          <AreaChart
            data={chartData}
            margin={{ top: 16, right: 24, left: 6, bottom: 28 }}
          >
            <defs>
              <linearGradient id="predictionFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#2563eb" stopOpacity={0.05} />
              </linearGradient>

              <linearGradient id="futureRegionFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#93c5fd" stopOpacity={0.12} />
                <stop offset="100%" stopColor="#93c5fd" stopOpacity={0.04} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />

            {forecastStartPeriod && forecastEndPeriod ? (
              <ReferenceArea
                x1={forecastStartPeriod}
                x2={forecastEndPeriod}
                fill="url(#futureRegionFill)"
                ifOverflow="extendDomain"
              />
            ) : null}

            {forecastStartPeriod ? (
              <ReferenceLine
                x={forecastStartPeriod}
                stroke="#94a3b8"
                strokeDasharray="5 5"
              />
            ) : null}

            <XAxis
              dataKey="period"
              tickFormatter={formatShortPeriod}
              tick={{ fontSize: 11, fill: "#64748b" }}
              minTickGap={28}
              angle={-30}
              textAnchor="end"
              height={58}
            />

            <YAxis
              tickFormatter={formatAxisNumber}
              tick={{ fontSize: 11, fill: "#64748b" }}
              width={74}
              domain={[minValue - padding, maxValue + padding]}
            />

            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: `1px solid ${theme.border}`,
                boxShadow: "0 10px 30px rgba(15, 23, 42, 0.12)",
                fontSize: 13,
              }}
              labelFormatter={(label) => formatShortPeriod(label)}
              formatter={(value, name) => {
                const labelMap = {
                  actual: "Actual",
                  predicted: "Predicted",
                  lower_bound: "Lower Bound",
                  upper_bound: "Upper Bound",
                };
                return [formatCurrency(value), labelMap[name] || name];
              }}
            />

            <Area
              type="monotone"
              dataKey="lower_bound"
              stroke="#cbd5e1"
              strokeDasharray="4 4"
              strokeWidth={1.2}
              fill="none"
              dot={false}
              connectNulls
            />

            <Area
              type="monotone"
              dataKey="upper_bound"
              stroke="#94a3b8"
              strokeDasharray="4 4"
              strokeWidth={1.2}
              fill="none"
              dot={false}
              connectNulls
            />

            <Area
              type="monotone"
              dataKey="actual"
              stroke="#0f172a"
              strokeWidth={3}
              fill="none"
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls
            />

            <Area
              type="monotone"
              dataKey="predicted"
              stroke="#2563eb"
              strokeWidth={4}
              fill="url(#predictionFill)"
              dot={false}
              activeDot={{ r: 5 }}
              connectNulls
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {forecastStartPeriod ? (
        <div
          style={{
            marginTop: 12,
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            alignItems: "center",
            fontSize: 13,
            color: theme.muted,
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "#f8fafc",
              border: `1px solid ${theme.border}`,
              padding: "8px 12px",
              borderRadius: 999,
            }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: 999,
                background: "#93c5fd",
                display: "inline-block",
              }}
            />
            Forecast dimulai: <b style={{ color: theme.text }}>{formatShortPeriod(forecastStartPeriod)}</b>
          </span>
        </div>
      ) : null}

      <div
        style={{
          marginTop: 14,
          fontSize: 13,
          color: theme.muted,
          background: "#f8fafc",
          border: `1px solid ${theme.border}`,
          padding: 12,
          borderRadius: 12,
          lineHeight: 1.5,
        }}
      >
        Area biru muda menunjukkan periode forecast. Garis hitam adalah data aktual,
        garis biru adalah hasil prediksi model, dan garis putus-putus menunjukkan
        rentang prediksi.
      </div>
    </div>
  );
}

function CompactStatCard({ title, value, accent = "#2563eb" }) {
  return (
    <div
      style={{
        background: "#fff",
        border: `1px solid ${theme.border}`,
        borderRadius: 12,
        padding: 18,
        minHeight: 108,
        boxShadow: "0 4px 14px rgba(15, 23, 42, 0.04)",
      }}
    >
      <div
        style={{
          fontSize: 13,
          color: theme.muted,
          marginBottom: 10,
          fontWeight: 600,
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontSize: 22,
          fontWeight: 800,
          color: theme.text,
          lineHeight: 1.2,
        }}
      >
        {value}
      </div>
    </div>
  );
}

function ScrollListCard({ title, items, itemBg = "#eef6f1", bullet = "•" }) {
  return (
    <div
      style={{
        background: "#fff",
        border: `1px solid ${theme.border}`,
        borderRadius: 12,
        padding: 16,
        minHeight: 260,
      }}
    >
      <h3
        style={{
          margin: "0 0 14px",
          color: theme.text,
          fontSize: 18,
          fontWeight: 800,
        }}
      >
        {title}
      </h3>

      <div
        style={{
          maxHeight: 190,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          paddingRight: 4,
        }}
      >
        {items.map((item) => (
          <div
            key={item}
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              background: itemBg,
              fontSize: 13,
              color: "#334155",
              border: "1px solid rgba(148, 163, 184, 0.18)",
            }}
          >
            {bullet} {item}
          </div>
        ))}
      </div>
    </div>
  );
}

function buildMergedPredictionData(trendData = [], predictionData = []) {
  const normalizePeriod = (period) => {
    if (!period) return "";
    const str = String(period).trim();

    if (/^\d{4}-\d{2}$/.test(str)) return str;

    const date = new Date(str);
    if (!Number.isNaN(date.getTime())) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      return `${y}-${m}`;
    }

    return str;
  };

  const historical = trendData.map((item, index) => ({
    period: normalizePeriod(
      item.period || item.month || item.date || item.label || `2000-01`
    ),
    actual:
      item.actual ??
      item.price ??
      item.avg_price ??
      item.average_price ??
      item.value ??
      null,
    predicted: null,
    lower_bound: null,
    upper_bound: null,
    source: "history",
    order: index,
  }));

  const forecast = predictionData.map((item, index) => ({
    period: normalizePeriod(
      item.period || item.month || item.date || item.label || `2000-01`
    ),
    actual: item.actual ?? null,
    predicted: item.predicted ?? null,
    lower_bound: item.lower_bound ?? null,
    upper_bound: item.upper_bound ?? null,
    source: "forecast",
    order: index,
  }));

  const mergedMap = new Map();

  [...historical, ...forecast].forEach((item) => {
    const key = item.period;
    const existing = mergedMap.get(key);

    if (!existing) {
      mergedMap.set(key, { ...item });
      return;
    }

    mergedMap.set(key, {
      ...existing,
      actual: existing.actual ?? item.actual,
      predicted: existing.predicted ?? item.predicted,
      lower_bound: existing.lower_bound ?? item.lower_bound,
      upper_bound: existing.upper_bound ?? item.upper_bound,
    });
  });

  return Array.from(mergedMap.values()).sort((a, b) =>
    a.period.localeCompare(b.period)
  );
}

export default function App() {
  const tabs = ["Info Dataset", "Visualisasi", "Prediksi", "Clustering"];

  const [activeTab, setActiveTab] = useState("Info Dataset");

  const [summary, setSummary] = useState(null);
  const [commodities, setCommodities] = useState([]);
  const [regions, setRegions] = useState([]);
  const [models, setModels] = useState([]);

  const [selectedCommodity, setSelectedCommodity] = useState("");
  const [selectedModel, setSelectedModel] = useState("random_forest");
  const [forecastPeriods, setForecastPeriods] = useState(6);
  const [clusterCount, setClusterCount] = useState(3);

  const [stats, setStats] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [predictionResult, setPredictionResult] = useState(null);
  const [clusteringResult, setClusteringResult] = useState(null);

  const [initialLoading, setInitialLoading] = useState(true);
  const [trendLoading, setTrendLoading] = useState(false);
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [clusteringLoading, setClusteringLoading] = useState(false);

  const [globalError, setGlobalError] = useState("");
  const [predictionError, setPredictionError] = useState("");
  const [clusteringError, setClusteringError] = useState("");

  useEffect(() => {
    async function loadInitial() {
      try {
        setInitialLoading(true);
        setGlobalError("");

        const [summaryRes, commoditiesRes, regionsRes, modelsRes] = await Promise.all([
          fetch(`${API_BASE}/dataset/summary`),
          fetch(`${API_BASE}/dataset/commodities`),
          fetch(`${API_BASE}/dataset/regions`),
          fetch(`${API_BASE}/prediction/models`),
        ]);

        const summaryData = await summaryRes.json();
        const commoditiesData = await commoditiesRes.json();
        const regionsData = await regionsRes.json();
        const modelsData = await modelsRes.json();

        setSummary(summaryData);
        setCommodities(commoditiesData.commodities || []);
        setRegions(regionsData.regions || []);
        setModels(modelsData.models || []);

        if ((commoditiesData.commodities || []).length > 0) {
          setSelectedCommodity(commoditiesData.commodities[0]);
        }
        if ((modelsData.models || []).length > 0) {
          setSelectedModel(modelsData.models[1]?.value || modelsData.models[0].value);
        }
      } catch (error) {
        setGlobalError("Gagal mengambil data awal dari backend. Pastikan FastAPI masih berjalan.");
      } finally {
        setInitialLoading(false);
      }
    }

    loadInitial();
  }, []);

  useEffect(() => {
    async function loadCommodityData() {
      if (!selectedCommodity) return;

      try {
        setTrendLoading(true);
        const [statsRes, trendRes] = await Promise.all([
          fetch(`${API_BASE}/dataset/statistics/${encodeURIComponent(selectedCommodity)}`),
          fetch(`${API_BASE}/visualization/trend?commodity=${encodeURIComponent(selectedCommodity)}`),
        ]);

        const statsData = await statsRes.json();
        const trendJson = await trendRes.json();

        setStats(statsData);

        const rawTrend = trendJson.data || trendJson.trend || trendJson.results || [];

        const normalizedTrend = rawTrend.map((item, index) => ({
          period:
            item.period ||
            item.month ||
            item.date ||
            item.label ||
            `P-${index + 1}`,
          actual:
            item.actual ??
            item.price ??
            item.avg_price ??
            item.average_price ??
            item.value ??
            null,
          predicted: item.predicted ?? null,
          lower_bound: item.lower_bound ?? null,
          upper_bound: item.upper_bound ?? null,
          is_future: item.is_future ?? false,
        }));

        setTrendData(normalizedTrend);
      } catch (error) {
        setStats(null);
        setTrendData([]);
      } finally {
        setTrendLoading(false);
      }
    }

    loadCommodityData();
  }, [selectedCommodity]);

  const topRegions = useMemo(() => regions.slice(0, 12), [regions]);

  async function runPrediction() {
    try {
      setPredictionLoading(true);
      setPredictionError("");
      setPredictionResult(null);

      const res = await fetch(`${API_BASE}/prediction`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          commodity: selectedCommodity,
          model_name: selectedModel,
          forecast_periods: Number(forecastPeriods),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Gagal menjalankan prediksi.");
      }

      setPredictionResult(data);
    } catch (error) {
      setPredictionError(error.message || "Terjadi kesalahan saat prediksi.");
    } finally {
      setPredictionLoading(false);
    }
  }

  async function runClustering() {
    try {
      setClusteringLoading(true);
      setClusteringError("");
      setClusteringResult(null);

      const res = await fetch(`${API_BASE}/clustering`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          commodity: selectedCommodity,
          n_clusters: Number(clusterCount),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Gagal menjalankan clustering.");
      }

      setClusteringResult(data);
    } catch (error) {
      setClusteringError(error.message || "Terjadi kesalahan saat clustering.");
    } finally {
      setClusteringLoading(false);
    }
  }

  if (initialLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: theme.bg,
          padding: 32,
          fontFamily: "Inter, Arial, sans-serif",
        }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <LoadingBox text="Mengambil data awal dashboard..." />
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: `linear-gradient(180deg, #eff6ff 0%, ${theme.bg} 30%)`,
        fontFamily: "Inter, Arial, sans-serif",
        padding: 28,
      }}
    >
      <div style={{ maxWidth: 1240, margin: "0 auto" }}>
        <div
          style={{
            marginBottom: 24,
            background: "rgba(255,255,255,0.75)",
            backdropFilter: "blur(8px)",
            border: `1px solid ${theme.border}`,
            borderRadius: 24,
            padding: 28,
            boxShadow: "0 16px 40px rgba(15, 23, 42, 0.06)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: 18,
            }}
          >
            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: 46,
                  lineHeight: 1.1,
                  color: theme.text,
                }}
              >
                Agriculture ML Analytics
              </h1>
              <p
                style={{
                  margin: "12px 0 0",
                  fontSize: 16,
                  color: theme.muted,
                  maxWidth: 760,
                }}
              >
                Dashboard analitik data pertanian untuk melihat informasi dataset,
                tren harga, prediksi machine learning, dan clustering wilayah.
              </p>
            </div>

            <div
              style={{
                minWidth: 250,
                background: "#fff",
                border: `1px solid ${theme.border}`,
                borderRadius: 18,
                padding: 18,
              }}
            >
              <div style={{ fontSize: 13, color: theme.muted, marginBottom: 8 }}>
                Komoditas aktif
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: theme.text }}>
                {selectedCommodity || "-"}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              marginTop: 24,
            }}
          >
            {tabs.map((tab) => (
              <TabButton
                key={tab}
                active={activeTab === tab}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </TabButton>
            ))}
          </div>
        </div>

        {globalError ? <ErrorBox text={globalError} /> : null}

        {activeTab === "Info Dataset" && (
          <div style={{ display: "grid", gap: 16 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 14,
              }}
            >
              <CompactStatCard
                title="Total Records"
                value={formatNumber(summary?.total_records)}
              />
              <CompactStatCard
                title="Jenis Komoditas"
                value={formatNumber(summary?.total_commodities)}
              />
              <CompactStatCard
                title="Kabupaten/Kota"
                value={formatNumber(summary?.total_regions)}
              />
            </div>

            <div
              style={{
                background: "#0f9d6c",
                borderRadius: 12,
                padding: 18,
                color: "#fff",
                boxShadow: "0 6px 18px rgba(15, 157, 108, 0.15)",
              }}
            >
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  marginBottom: 12,
                }}
              >
                Periode Data
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <div
                  style={{
                    background: "rgba(255,255,255,0.16)",
                    padding: "10px 14px",
                    borderRadius: 8,
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  {summary?.start_period || "-"}
                </div>

                <div style={{ fontWeight: 800, fontSize: 18 }}>→</div>

                <div
                  style={{
                    background: "rgba(255,255,255,0.16)",
                    padding: "10px 14px",
                    borderRadius: 8,
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  {summary?.end_period || "-"}
                </div>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                gap: 16,
              }}
            >
              <ScrollListCard
                title="Komoditas Tersedia"
                items={commodities}
                itemBg="#edf7f1"
                bullet="•"
              />

              <ScrollListCard
                title="Wilayah"
                items={regions}
                itemBg="#f2f5fb"
                bullet="📍"
              />
            </div>
          </div>
        )}

        {activeTab === "Visualisasi" && (
          <div style={{ display: "grid", gap: 22 }}>
            <SectionCard
              title="Visualisasi Tren Harga"
              subtitle="Melihat rata-rata harga bulanan untuk komoditas yang dipilih."
              right={
                <div style={{ minWidth: 260 }}>
                  <SelectField
                    label="Pilih Komoditas"
                    value={selectedCommodity}
                    onChange={(e) => setSelectedCommodity(e.target.value)}
                    options={commodities}
                  />
                </div>
              }
            >
              {trendLoading ? (
                <LoadingBox text="Mengambil data tren..." />
              ) : (
                <div style={{ display: "grid", gap: 18 }}>
                  {stats ? (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                        gap: 16,
                      }}
                    >
                      <MiniStat label="Rata-rata Harga" value={formatCurrency(stats.average_price)} />
                      <MiniStat label="Harga Minimum" value={formatCurrency(stats.min_price)} />
                      <MiniStat label="Harga Maksimum" value={formatCurrency(stats.max_price)} />
                      <MiniStat label="Jumlah Record" value={formatNumber(stats.records)} />
                    </div>
                  ) : null}

                  <TrendAreaChart data={trendData} commodity={selectedCommodity} />

                  <div
                    style={{
                      fontSize: 13,
                      color: theme.muted,
                      background: "#f8fafc",
                      border: `1px solid ${theme.border}`,
                      padding: 14,
                      borderRadius: 14,
                    }}
                  >
                    Visualisasi ini menampilkan tren rata-rata harga bulanan komoditas yang dipilih.
                    Arah kurva membantu melihat pola kenaikan, penurunan, dan fluktuasi harga dari waktu ke waktu.
                  </div>
                </div>
              )}
            </SectionCard>
          </div>
        )}

        {activeTab === "Prediksi" && (
          <div style={{ display: "grid", gap: 22 }}>
            <SectionCard
              title="Prediksi Harga Komoditas"
              subtitle="Jalankan model machine learning untuk memprediksi periode berikutnya."
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 16,
                  alignItems: "end",
                }}
              >
                <SelectField
                  label="Komoditas"
                  value={selectedCommodity}
                  onChange={(e) => setSelectedCommodity(e.target.value)}
                  options={commodities}
                />

                <SelectField
                  label="Model"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  options={models}
                />

                <InputField
                  label="Forecast Periods"
                  type="number"
                  min={1}
                  max={12}
                  value={forecastPeriods}
                  onChange={(e) => setForecastPeriods(e.target.value)}
                />

                <PrimaryButton onClick={runPrediction} disabled={predictionLoading || !selectedCommodity}>
                  {predictionLoading ? "Memproses..." : "Jalankan Prediksi"}
                </PrimaryButton>
              </div>

              {predictionError ? (
                <div style={{ marginTop: 18 }}>
                  <ErrorBox text={predictionError} />
                </div>
              ) : null}

              {predictionResult ? (
                <div style={{ display: "grid", gap: 20, marginTop: 22 }}>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                      gap: 16,
                    }}
                  >
                    <MiniStat label="Komoditas" value={predictionResult.commodity} />
                    <MiniStat label="Model" value={predictionResult.model} />
                    <MiniStat label="Akurasi" value={`${predictionResult.accuracy}%`} />
                    <MiniStat label="RMSE" value={formatCurrency(predictionResult.rmse)} />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <span style={{ fontWeight: 700, color: theme.text }}>Tren Prediksi:</span>
                    <span
                      style={{
                        display: "inline-flex",
                        padding: "8px 12px",
                        borderRadius: 999,
                        background: getTrendBadge(predictionResult.trend).bg,
                        color: getTrendBadge(predictionResult.trend).color,
                        fontWeight: 700,
                      }}
                    >
                      {getTrendBadge(predictionResult.trend).text}
                    </span>
                    <span style={{ color: theme.muted }}>
                      Perubahan rata-rata: {formatCurrency(predictionResult.average_change_per_period)}
                    </span>
                  </div>

                  <div
                    style={{
                      background: "#f8fafc",
                      border: `1px solid ${theme.border}`,
                      borderRadius: 16,
                      padding: 16,
                      color: "#334155",
                      lineHeight: 1.6,
                    }}
                  >
                    {predictionResult.notes}
                  </div>

                  <PredictionChart
                    data={buildMergedPredictionData(trendData, predictionResult.chart_data || [])}
                  />
                </div>
              ) : (
                <div style={{ marginTop: 22 }}>
                  <EmptyState
                    title="Belum ada hasil prediksi"
                    text="Pilih komoditas, model, dan jumlah periode, lalu klik tombol Jalankan Prediksi."
                  />
                </div>
              )}
            </SectionCard>
          </div>
        )}

        {activeTab === "Clustering" && (
          <div style={{ display: "grid", gap: 22 }}>
            <SectionCard
              title="Clustering Wilayah"
              subtitle="Kelompokkan wilayah berdasarkan pola rata-rata harga komoditas."
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 16,
                  alignItems: "end",
                }}
              >
                <SelectField
                  label="Komoditas"
                  value={selectedCommodity}
                  onChange={(e) => setSelectedCommodity(e.target.value)}
                  options={commodities}
                />

                <InputField
                  label="Jumlah Cluster"
                  type="number"
                  min={2}
                  max={5}
                  value={clusterCount}
                  onChange={(e) => setClusterCount(e.target.value)}
                />

                <PrimaryButton onClick={runClustering} disabled={clusteringLoading || !selectedCommodity}>
                  {clusteringLoading ? "Memproses..." : "Jalankan Clustering"}
                </PrimaryButton>
              </div>

              {clusteringError ? (
                <div style={{ marginTop: 18 }}>
                  <ErrorBox text={clusteringError} />
                </div>
              ) : null}

              {clusteringResult ? (
                <div style={{ display: "grid", gap: 18, marginTop: 22 }}>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                      gap: 16,
                    }}
                  >
                    <MiniStat label="Algoritma" value={clusteringResult.algorithm} />
                    <MiniStat label="Komoditas" value={clusteringResult.commodity} />
                    <MiniStat label="Jumlah Cluster" value={clusteringResult.n_clusters} />
                    <MiniStat label="Total Grup" value={clusteringResult.groups?.length || 0} />
                  </div>

                  {(clusteringResult.groups || []).map((group, index) => (
                    <div
                      key={`${group.name}-${index}`}
                      style={{
                        background: "#fff",
                        border: `1px solid ${theme.border}`,
                        borderRadius: 18,
                        padding: 18,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: 12,
                          marginBottom: 14,
                        }}
                      >
                        <div>
                          <h3 style={{ margin: 0, color: theme.text }}>{group.name}</h3>
                          <p style={{ margin: "8px 0 0", color: theme.muted, fontSize: 14 }}>
                            Rata-rata cluster: {formatCurrency(group.average_price)}
                          </p>
                        </div>
                        <div
                          style={{
                            padding: "8px 12px",
                            borderRadius: 999,
                            background: "#eff6ff",
                            color: theme.primary,
                            fontWeight: 700,
                            fontSize: 13,
                          }}
                        >
                          {group.total_regions} wilayah
                        </div>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                          gap: 12,
                          marginBottom: 16,
                        }}
                      >
                        <MiniStat label="Harga Minimum" value={formatCurrency(group.range?.min)} />
                        <MiniStat label="Harga Maksimum" value={formatCurrency(group.range?.max)} />
                      </div>

                      <div style={{ overflowX: "auto" }}>
                        <table
                          style={{
                            width: "100%",
                            borderCollapse: "collapse",
                            fontSize: 14,
                          }}
                        >
                          <thead>
                            <tr style={{ background: "#f8fafc" }}>
                              <th style={tableHeadStyle}>Wilayah</th>
                              <th style={tableHeadStyle}>Avg Price</th>
                              <th style={tableHeadStyle}>Min Price</th>
                              <th style={tableHeadStyle}>Max Price</th>
                              <th style={tableHeadStyle}>Records</th>
                            </tr>
                          </thead>
                          <tbody>
                            {group.regions.map((region) => (
                              <tr key={region.name}>
                                <td style={tableCellStyle}>{region.name}</td>
                                <td style={tableCellStyle}>{formatCurrency(region.avg_price)}</td>
                                <td style={tableCellStyle}>{formatCurrency(region.min_price)}</td>
                                <td style={tableCellStyle}>{formatCurrency(region.max_price)}</td>
                                <td style={tableCellStyle}>{formatNumber(region.total_records)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ marginTop: 22 }}>
                  <EmptyState
                    title="Belum ada hasil clustering"
                    text="Pilih komoditas dan jumlah cluster, lalu klik tombol Jalankan Clustering."
                  />
                </div>
              )}
            </SectionCard>
          </div>
        )}
      </div>
    </div>
  );
}

const tableHeadStyle = {
  textAlign: "left",
  padding: "12px 14px",
  borderBottom: `1px solid ${theme.border}`,
  color: theme.muted,
  fontWeight: 700,
  whiteSpace: "nowrap",
};

const tableCellStyle = {
  padding: "12px 14px",
  borderBottom: `1px solid ${theme.border}`,
  color: theme.text,
  whiteSpace: "nowrap",
};