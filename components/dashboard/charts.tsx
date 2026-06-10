"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { RepositorySummary } from "@/lib/dashboard-data";

type GrowthChartProps = {
  repositories: RepositorySummary[];
};

export function GrowthChart({ repositories }: GrowthChartProps) {
  const points = repositories[0]?.trend ?? [];

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ left: -18, right: 8, top: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="starsGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="5%" stopColor="#0969da" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#0969da" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#d8dee4" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: "#59636e", fontSize: 12 }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: "#59636e", fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              border: "1px solid #d8dee4",
              borderRadius: 8,
              boxShadow: "0 12px 28px rgba(31,35,40,0.08)"
            }}
          />
          <Area
            type="monotone"
            dataKey="stars"
            stroke="#0969da"
            strokeWidth={2.5}
            fill="url(#starsGradient)"
            name="Stars"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ActivityChart({ repositories }: GrowthChartProps) {
  const points = repositories[0]?.trend ?? [];

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points} margin={{ left: -18, right: 8, top: 10, bottom: 0 }}>
          <CartesianGrid stroke="#d8dee4" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: "#59636e", fontSize: 12 }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: "#59636e", fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              border: "1px solid #d8dee4",
              borderRadius: 8,
              boxShadow: "0 12px 28px rgba(31,35,40,0.08)"
            }}
          />
          <Bar dataKey="commits" fill="#1a7f37" radius={[6, 6, 0, 0]} name="Commits" />
          <Bar dataKey="pullRequests" fill="#8250df" radius={[6, 6, 0, 0]} name="PRs" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

