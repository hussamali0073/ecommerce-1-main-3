"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UsersIcon, GlobeIcon, EyeIcon, BarChart3Icon } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface StatsData {
  totalVisits: number;
  uniqueVisitors: number;
  popularPages: {
    path: string;
    _count: {
      path: number;
    };
  }[];
  visitorsByCountry: {
    name: string;
    visits: number;
  }[];
  visitorsByBrowser: {
    name: string;
    visits: number;
  }[];
}

export default function VisitsAnalytics() {
  const [period, setPeriod] = useState<"day" | "week" | "month" | "year">(
    "day"
  );
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/visitors/stats?period=${period}`);
        if (!response.ok) {
          throw new Error("Failed to fetch visitor stats");
        }
        const data = await response.json();
        setStats(data);
        setError(null);
      } catch (err) {
        console.error("Error fetching stats:", err);
        setError("Failed to load visitor statistics");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [period]);

  const handlePeriodChange = (value: string) => {
    setPeriod(value as "day" | "week" | "month" | "year");
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="day" onValueChange={handlePeriodChange}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Visitor Analytics</h2>
          <TabsList>
            <TabsTrigger value="day">Today</TabsTrigger>
            <TabsTrigger value="week">This Week</TabsTrigger>
            <TabsTrigger value="month">This Month</TabsTrigger>
            <TabsTrigger value="year">This Year</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value={period} className="mt-6">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <Card
                  key={i}
                  className="h-[160px] animate-pulse bg-gray-100 dark:bg-gray-800"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-lg border p-4 text-center text-red-600">
              {error}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Visits
                  </CardTitle>
                  <EyeIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats?.totalVisits || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {period === "day"
                      ? "Today"
                      : period === "week"
                      ? "This Week"
                      : period === "month"
                      ? "This Month"
                      : "This Year"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Unique Visitors
                  </CardTitle>
                  <UsersIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats?.uniqueVisitors || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {period === "day"
                      ? "Today"
                      : period === "week"
                      ? "This Week"
                      : period === "month"
                      ? "This Month"
                      : "This Year"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Most Visited Page
                  </CardTitle>
                  <GlobeIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-md font-bold truncate">
                    {stats?.popularPages?.[0]?.path || "No data"}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {stats?.popularPages?.[0]?._count.path || 0} visits
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            {/* Visitors by Country */}
            {!loading && !error && stats?.visitorsByCountry?.length > 0 && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>
                    Visitors by Country: {stats.visitorsByCountry.length}
                  </CardTitle>
                  <CardDescription>
                    Geographic distribution of visitors during this time period
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.visitorsByCountry}
                          dataKey="visits"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          fill="#8884d8"
                          label={(entry) => `${entry.name}: ${entry.visits}`}
                        >
                          {stats.visitorsByCountry.map((entry, index) => (
                            <Cell
                              key={`cell-country-${index}`}
                              fill={`hsl(${
                                index * (360 / stats.visitorsByCountry.length)
                              }, 70%, 60%)`}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Visitors by Browser */}
            {!loading && !error && stats?.visitorsByBrowser?.length > 0 && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>
                    Visitors by Browser: {stats.visitorsByBrowser.length}
                  </CardTitle>
                  <CardDescription>
                    Browser distribution of visitors during this time period
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.visitorsByBrowser}
                          dataKey="visits"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          fill="#82ca9d"
                          label={(entry) => `${entry.name}: ${entry.visits}`}
                        >
                          {stats.visitorsByBrowser.map((entry, index) => (
                            <Cell
                              key={`cell-browser-${index}`}
                              fill={`hsl(${
                                index * (360 / stats.visitorsByBrowser.length)
                              }, 60%, 65%)`}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
