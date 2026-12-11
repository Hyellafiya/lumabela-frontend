"use client";

import * as React from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend,
} from "recharts";
import { useChartColors } from "@/hooks/use-chart-colors";

type Datum = Record<string, string | number>;

function TooltipBox({ active, payload, label, format }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string; format?: (v: number) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-lift">
      <div className="mb-1 font-medium">{label}</div>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 tabular">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="text-muted-foreground">{p.name}</span>
          <span className="ml-auto pl-3 font-medium">{format ? format(p.value) : p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

export function AreaTrend({ data, x, series, height = 240, format, yFormat }: { data: Datum[]; x: string; series: { key: string; name: string; color?: number }[]; height?: number; format?: (v: number) => string; yFormat?: (v: number) => string }) {
  const c = useChartColors();
  const palette = [c["chart-1"], c["chart-2"], c["chart-3"], c["chart-4"], c["chart-5"]];
  const gid = React.useId().replace(/:/g, "");
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.key} id={`${gid}-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette[s.color ?? i]} stopOpacity={0.28} />
              <stop offset="100%" stopColor={palette[s.color ?? i]} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} stroke={c.border} strokeDasharray="3 3" />
        <XAxis dataKey={x} tickLine={false} axisLine={false} tick={{ fill: c["muted-foreground"], fontSize: 11 }} dy={6} />
        <YAxis tickLine={false} axisLine={false} tick={{ fill: c["muted-foreground"], fontSize: 11 }} width={48} tickFormatter={yFormat} />
        <Tooltip content={<TooltipBox format={format} />} cursor={{ stroke: c.border }} />
        {series.map((s, i) => (
          <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={palette[s.color ?? i]} strokeWidth={2} fill={`url(#${gid}-${i})`} activeDot={{ r: 4, strokeWidth: 0 }} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function Bars({ data, x, series, height = 240, layout = "horizontal", format, stacked }: { data: Datum[]; x: string; series: { key: string; name: string; color?: number }[]; height?: number; layout?: "horizontal" | "vertical"; format?: (v: number) => string; stacked?: boolean }) {
  const c = useChartColors();
  const palette = [c["chart-1"], c["chart-2"], c["chart-3"], c["chart-4"], c["chart-5"]];
  const vertical = layout === "vertical";
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout={layout} margin={{ top: 8, right: 8, left: vertical ? 8 : -8, bottom: 0 }} barCategoryGap="28%">
        <CartesianGrid vertical={vertical} horizontal={!vertical} stroke={c.border} strokeDasharray="3 3" />
        {vertical ? (
          <>
            <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: c["muted-foreground"], fontSize: 11 }} />
            <YAxis type="category" dataKey={x} tickLine={false} axisLine={false} width={120} tick={{ fill: c["muted-foreground"], fontSize: 11 }} />
          </>
        ) : (
          <>
            <XAxis dataKey={x} tickLine={false} axisLine={false} tick={{ fill: c["muted-foreground"], fontSize: 11 }} dy={6} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: c["muted-foreground"], fontSize: 11 }} width={40} />
          </>
        )}
        <Tooltip content={<TooltipBox format={format} />} cursor={{ fill: c.border, opacity: 0.4 }} />
        {series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />}
        {series.map((s, i) => (
          <Bar key={s.key} dataKey={s.key} name={s.name} fill={palette[s.color ?? i]} radius={vertical ? [0, 4, 4, 0] : [4, 4, 0, 0]} stackId={stacked ? "a" : undefined} maxBarSize={36} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Lines({ data, x, series, height = 240, format }: { data: Datum[]; x: string; series: { key: string; name: string; color?: number }[]; height?: number; format?: (v: number) => string }) {
  const c = useChartColors();
  const palette = [c["chart-1"], c["chart-2"], c["chart-3"], c["chart-4"], c["chart-5"]];
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={c.border} strokeDasharray="3 3" />
        <XAxis dataKey={x} tickLine={false} axisLine={false} tick={{ fill: c["muted-foreground"], fontSize: 11 }} dy={6} />
        <YAxis tickLine={false} axisLine={false} tick={{ fill: c["muted-foreground"], fontSize: 11 }} width={40} />
        <Tooltip content={<TooltipBox format={format} />} cursor={{ stroke: c.border }} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
        {series.map((s, i) => (
          <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={palette[s.color ?? i]} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function Donut({ data, height = 200, format }: { data: { name: string; value: number }[]; height?: number; format?: (v: number) => string }) {
  const c = useChartColors();
  const palette = [c["chart-1"], c["chart-2"], c["chart-3"], c["chart-4"], c["chart-5"]];
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Tooltip content={<TooltipBox format={format} />} />
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke={c.card} strokeWidth={2}>
          {data.map((_, i) => <Cell key={i} fill={palette[i % palette.length]} />)}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );
}

export function useChartPalette() {
  const c = useChartColors();
  return [c["chart-1"], c["chart-2"], c["chart-3"], c["chart-4"], c["chart-5"]];
}
