"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus, Star } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { AdminShell } from "@/components/admin-shell";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

interface OverviewResponse {
  kpis: {
    registeredPandas: number;
    pendingPandas: number;
    activeDevotees: number;
    pendingBookings: number;
    confirmedBookings: number;
    completedPujas: number;
    totalBookings: number;
    newInquiries: number;
    avgPandaRating: number;
  };
  bookingStatusStats: {
    status: string;
    label: string;
    count: number;
    fill: string;
  }[];
  dailyBookings: {
    date: string;
    total: number;
    confirmed: number;
    pending: number;
  }[];
  topPandas: {
    uuid: string;
    name: string;
    city: string;
    bookings: number;
    rating: number;
  }[];
  topCategories: {
    category: string;
    bookings: number;
  }[];
  topCeremonies: {
    ceremony: string;
    bookings: number;
  }[];
  cityStats: {
    city: string;
    bookings: number;
  }[];
  slotStats: {
    slot: string;
    bookings: number;
  }[];
  recentBookings: {
    id: number;
    uuid: string;
    devoteeName: string;
    ceremony: string;
    preferredDate: string;
    slotLabel: string | null;
    status: BookingStatus;
    panda: { name: string } | null;
  }[];
}

const dailyChartConfig = {
  total: { label: "Total", color: "#942E00" },
  confirmed: { label: "Confirmed", color: "#4A1C1A" },
  pending: { label: "Pending", color: "#C59B43" },
} satisfies ChartConfig;

const statusChartConfig = {
  PENDING: { label: "Pending", color: "#C59B43" },
  CONFIRMED: { label: "Confirmed", color: "#942E00" },
  COMPLETED: { label: "Completed", color: "#4A1C1A" },
  CANCELLED: { label: "Cancelled", color: "#8C7168" },
} satisfies ChartConfig;

const barChartConfig = {
  bookings: { label: "Bookings", color: "#942E00" },
} satisfies ChartConfig;

function statusBadge(status: BookingStatus) {
  if (status === "CONFIRMED") {
    return (
      <Badge className="rounded-full bg-secondary-container text-on-secondary-container font-label text-[11px] px-2 py-0.5 border-0">
        Confirmed
      </Badge>
    );
  }
  if (status === "COMPLETED") {
    return (
      <Badge className="rounded-full bg-surface-container text-on-surface-variant font-label text-[11px] px-2 py-0.5 border-0">
        Completed
      </Badge>
    );
  }
  if (status === "CANCELLED") {
    return (
      <Badge className="rounded-full bg-destructive/10 text-destructive font-label text-[11px] px-2 py-0.5 border-0">
        Cancelled
      </Badge>
    );
  }
  return (
    <Badge className="rounded-full bg-tertiary-container text-on-tertiary-container font-label text-[11px] px-2 py-0.5 border-0">
      Pending
    </Badge>
  );
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<OverviewResponse | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/admin/overview");
      if (res.ok) {
        setData(await res.json());
      }
    }
    load();
  }, []);

  const kpis = data?.kpis;
  const recentBookings = (data?.recentBookings ?? []).slice(0, 4);
  const dailyBookings = data?.dailyBookings ?? [];
  const bookingStatusStats = data?.bookingStatusStats ?? [];
  const topPandas = (data?.topPandas ?? []).slice(0, 4);
  const topCategories = (data?.topCategories ?? []).slice(0, 5);
  const topCeremonies = (data?.topCeremonies ?? []).slice(0, 5);
  const cityStats = (data?.cityStats ?? []).slice(0, 5);
  const slotStats = (data?.slotStats ?? []).slice(0, 4);

  const metrics = [
    {
      label: "Pandas",
      value: kpis ? String(kpis.registeredPandas) : "—",
      subtext: kpis ? `${kpis.pendingPandas} pending` : "Loading...",
    },
    {
      label: "Devotees",
      value: kpis ? String(kpis.activeDevotees) : "—",
      subtext: "Active accounts",
    },
    {
      label: "Pending",
      value: kpis ? String(kpis.pendingBookings) : "—",
      subtext: kpis ? `${kpis.confirmedBookings} confirmed` : "Bookings",
    },
    {
      label: "Total Bookings",
      value: kpis ? String(kpis.totalBookings) : "—",
      subtext: kpis ? `${kpis.completedPujas} completed` : "All time",
    },
    {
      label: "Avg Rating",
      value: kpis ? `${kpis.avgPandaRating}★` : "—",
      subtext: "Across Pandas",
    },
    {
      label: "Inquiries",
      value: kpis ? String(kpis.newInquiries) : "—",
      subtext: "Unread messages",
    },
  ];

  return (
    <AdminShell>
      <div className="flex flex-col gap-3.5">
        {/* Compact Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h1 className="font-headline text-[24px] md:text-[28px] leading-tight font-semibold text-secondary">
              Dashboard
            </h1>
            <span className="hidden sm:inline font-label text-[11px] tracking-[1px] uppercase font-semibold text-primary">
              Overview &amp; Analytics
            </span>
          </div>

          <Link
            href="/admin/pandas/form"
            className={cn(
              buttonVariants({ size: "sm" }),
              "rounded-full px-4 py-2 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[13px] font-medium"
            )}
          >
            <Plus className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
            Add Panda
          </Link>
        </div>

        {/* Compact KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {metrics.map((metric) => (
            <article
              key={metric.label}
              className="bg-surface-container-lowest border border-outline-variant rounded-xl px-4 py-3 flex items-center justify-between gap-2 shadow-sm"
            >
              <div className="min-w-0">
                <span className="font-label text-[11px] tracking-[1px] uppercase font-semibold text-on-surface-variant block">
                  {metric.label}
                </span>
                <span className="font-body text-[12px] text-on-surface-variant truncate block">
                  {metric.subtext}
                </span>
              </div>
              <p className="font-headline text-[24px] md:text-[28px] font-semibold text-secondary tabular-nums shrink-0">
                {metric.value}
              </p>
            </article>
          ))}
        </div>

        {/* Row 1: Day-wise Activity + Status Donut + Top Pandas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <Card className="lg:col-span-5 bg-surface-container-lowest border-outline-variant rounded-xl shadow-sm py-3.5 gap-2">
            <CardHeader className="px-4 pb-0">
              <CardTitle className="font-title text-[16px] text-secondary">
                Day-wise Bookings (14d)
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 pb-0">
              <ChartContainer
                config={dailyChartConfig}
                className="h-[155px] w-full"
              >
                <AreaChart
                  data={dailyBookings}
                  margin={{ left: 0, right: 8, top: 6, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} stroke="#E6DDD3" />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    fontSize={10}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    width={22}
                    fontSize={10}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    dataKey="total"
                    type="monotone"
                    fill="#942E00"
                    fillOpacity={0.18}
                    stroke="#942E00"
                    strokeWidth={2}
                  />
                  <Area
                    dataKey="confirmed"
                    type="monotone"
                    fill="#4A1C1A"
                    fillOpacity={0.1}
                    stroke="#4A1C1A"
                    strokeWidth={1.5}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3 bg-surface-container-lowest border-outline-variant rounded-xl shadow-sm py-3.5 gap-2">
            <CardHeader className="px-4 pb-0">
              <CardTitle className="font-title text-[16px] text-secondary">
                Booking Status
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 pb-0 flex items-center gap-2">
              <ChartContainer
                config={statusChartConfig}
                className="h-[155px] w-[140px] shrink-0"
              >
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                  <Pie
                    data={bookingStatusStats}
                    dataKey="count"
                    nameKey="label"
                    innerRadius={36}
                    outerRadius={56}
                    strokeWidth={2}
                  >
                    {bookingStatusStats.map((entry) => (
                      <Cell key={entry.status} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
              <div className="flex flex-col gap-1.5 text-[12px] min-w-0 flex-1">
                {bookingStatusStats.map((s) => (
                  <div
                    key={s.status}
                    className="flex items-center justify-between gap-1.5"
                  >
                    <span className="flex items-center gap-1.5 truncate text-on-surface-variant">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: s.fill }}
                      />
                      {s.label}
                    </span>
                    <span className="font-semibold text-secondary tabular-nums">
                      {s.count}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-4 bg-surface-container-lowest border-outline-variant rounded-xl shadow-sm py-3.5 gap-2">
            <CardHeader className="px-4 pb-0">
              <CardTitle className="font-title text-[16px] text-secondary">
                Top Pandas
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-0 flex flex-col justify-center">
              {topPandas.length === 0 ? (
                <p className="font-body text-[13px] text-on-surface-variant">
                  No booking data yet.
                </p>
              ) : (
                <div className="divide-y divide-outline-variant/60">
                  {topPandas.map((p) => (
                    <div
                      key={p.uuid}
                      className="py-1.5 flex items-center justify-between gap-2 text-[12.5px]"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-secondary truncate">
                          {p.name}
                        </p>
                        <p className="text-[11px] text-on-surface-variant">
                          {p.city}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="inline-flex items-center gap-0.5 text-tertiary font-medium tabular-nums">
                          <Star className="w-3 h-3 fill-gold-accent text-gold-accent" />
                          {p.rating}
                        </span>
                        <Badge className="rounded-full bg-surface-container text-secondary border-0 text-[11px] px-2 py-0 tabular-nums">
                          {p.bookings}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Row 2: Top Categories + Top Ceremonies + City & Slot + Recent Bookings */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <Card className="lg:col-span-2 bg-surface-container-lowest border-outline-variant rounded-xl shadow-sm py-3.5 gap-2">
            <CardHeader className="px-4 pb-0">
              <CardTitle className="font-title text-[15px] text-secondary">
                Top Categories
              </CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-0">
              <ChartContainer
                config={barChartConfig}
                className="h-[155px] w-full"
              >
                <BarChart
                  data={topCategories}
                  margin={{ left: 0, right: 4, top: 6, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} stroke="#E6DDD3" />
                  <XAxis
                    dataKey="category"
                    tickLine={false}
                    axisLine={false}
                    fontSize={9}
                    tickFormatter={(v: string) =>
                      v.length > 8 ? `${v.slice(0, 7)}…` : v
                    }
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    width={18}
                    fontSize={10}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar
                    dataKey="bookings"
                    fill="#C59B43"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3 bg-surface-container-lowest border-outline-variant rounded-xl shadow-sm py-3.5 gap-2">
            <CardHeader className="px-4 pb-0">
              <CardTitle className="font-title text-[15px] text-secondary">
                Top Ceremonies
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 pb-0">
              <ChartContainer
                config={barChartConfig}
                className="h-[155px] w-full"
              >
                <BarChart
                  data={topCeremonies}
                  layout="vertical"
                  margin={{ left: 0, right: 12, top: 4, bottom: 0 }}
                >
                  <CartesianGrid horizontal={false} stroke="#E6DDD3" />
                  <YAxis
                    dataKey="ceremony"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    width={86}
                    fontSize={10}
                    tickFormatter={(v: string) =>
                      v.length > 12 ? `${v.slice(0, 11)}…` : v
                    }
                  />
                  <XAxis type="number" allowDecimals={false} hide />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar
                    dataKey="bookings"
                    fill="#4A1C1A"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 bg-surface-container-lowest border-outline-variant rounded-xl shadow-sm py-3.5 gap-2">
            <CardHeader className="px-4 pb-0">
              <CardTitle className="font-title text-[15px] text-secondary">
                Cities &amp; Slots
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-0 flex flex-col gap-2.5 text-[12px]">
              <div className="flex flex-col gap-1">
                {cityStats.map((c) => (
                  <div
                    key={c.city}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-on-surface-variant truncate">
                      {c.city}
                    </span>
                    <span className="font-semibold text-secondary tabular-nums">
                      {c.bookings}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-outline-variant pt-2 flex flex-col gap-1">
                {slotStats.map((s) => (
                  <div
                    key={s.slot}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-on-surface-variant truncate">
                      {s.slot}
                    </span>
                    <span className="font-semibold text-primary tabular-nums">
                      {s.bookings}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5 bg-surface-container-lowest border-outline-variant rounded-xl shadow-sm py-3.5 gap-2 overflow-hidden">
            <CardHeader className="px-4 pb-0 flex flex-row items-center justify-between">
              <CardTitle className="font-title text-[16px] text-secondary">
                Recent Bookings
              </CardTitle>
              <Link
                href="/admin/bookings"
                className="font-label text-[12px] font-medium text-primary hover:underline"
              >
                View all
              </Link>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              {/* Mobile Stacked */}
              <div className="md:hidden divide-y divide-outline-variant px-4">
                {recentBookings.map((b) => (
                  <div
                    key={b.uuid}
                    className="py-2 flex items-center justify-between gap-2 text-[12px]"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-secondary truncate">
                        {b.devoteeName}
                      </p>
                      <p className="text-on-surface-variant truncate">
                        {b.ceremony} • {b.panda?.name ?? "Unassigned"}
                      </p>
                    </div>
                    {statusBadge(b.status)}
                  </div>
                ))}
              </div>

              {/* Desktop Compact Table */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-surface-container-low/70 border-b border-outline-variant hover:bg-surface-container-low/70">
                      <TableHead className="px-4 py-1.5 font-label text-[11px] uppercase text-on-surface-variant h-auto">
                        Devotee
                      </TableHead>
                      <TableHead className="px-4 py-1.5 font-label text-[11px] uppercase text-on-surface-variant h-auto">
                        Ceremony
                      </TableHead>
                      <TableHead className="px-4 py-1.5 font-label text-[11px] uppercase text-on-surface-variant h-auto">
                        Panda
                      </TableHead>
                      <TableHead className="px-4 py-1.5 font-label text-[11px] uppercase text-on-surface-variant h-auto text-right">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentBookings.map((b) => (
                      <TableRow
                        key={b.uuid}
                        className="border-outline-variant/60 hover:bg-surface-container-low/40"
                      >
                        <TableCell className="px-4 py-2 text-[13px] font-medium text-secondary">
                          {b.devoteeName}
                        </TableCell>
                        <TableCell className="px-4 py-2 text-[12px] text-on-surface-variant">
                          {b.ceremony}
                        </TableCell>
                        <TableCell className="px-4 py-2 text-[12px] text-on-surface truncate max-w-[140px]">
                          {b.panda?.name ?? "Unassigned"}
                        </TableCell>
                        <TableCell className="px-4 py-2 text-right">
                          {statusBadge(b.status)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminShell>
  );
}
