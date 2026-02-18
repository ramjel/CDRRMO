"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { supabase } from "@/lib/supabase/client";
import type {
  Event,
  User,
  EventType,
  ThreatLevel,
  EventStatus,
} from "@/types/database";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { Filter, MapPin, PlusCircle } from "lucide-react";

type EventRow = Event;

const MapView = dynamic(
  () => import("@/components/maps/map-view").then((m) => m.MapView),
  { ssr: false },
);

const THREAT_LABEL: Record<ThreatLevel, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

const TYPE_LABEL: Record<EventType, string> = {
  light: "Light Work",
  heavy: "Heavy Work",
};

const STATUS_LABEL: Record<EventStatus, string> = {
  draft: "Draft",
  published: "Published",
  ongoing: "Ongoing",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function AdminEventsPage() {
  const router = useRouter();
  const [me, setMe] = useState<User | null>(null);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<"list" | "map">("list");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filterType, setFilterType] = useState<"" | EventType>("");
  const [filterThreat, setFilterThreat] = useState<"" | ThreatLevel>("");
  const [filterStatus, setFilterStatus] = useState<"" | EventStatus>("");

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function load() {
    setIsLoading(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
        return;
      }

      const { data: userData, error: userErr } = await supabase
        .from("users")
        .select("*")
        .eq("id", session.user.id)
        .single();
      if (userErr) throw userErr;
      setMe(userData);

      // Admin check
      if (userData.email !== "admin123@gmail.com") {
        router.push("/events");
        return;
      }

      // Load ALL events (no filtering by status or type for admin)
      let q = supabase
        .from("events")
        .select("*")
        .order("created_at", { ascending: false });

      if (filterType) q = q.eq("event_type", filterType);
      if (filterThreat) q = q.eq("threat_level", filterThreat);
      if (filterStatus) q = q.eq("status", filterStatus);

      const { data: eventData, error: eventErr } = await q;
      if (eventErr) throw eventErr;

      // Client-side sort by threat priority then date
      const threatRank: Record<ThreatLevel, number> = {
        critical: 0,
        high: 1,
        medium: 2,
        low: 3,
      };
      const sorted = (eventData || []).slice().sort((a, b) => {
        const ta = threatRank[a.threat_level as ThreatLevel] ?? 99;
        const tb = threatRank[b.threat_level as ThreatLevel] ?? 99;
        if (ta !== tb) return ta - tb;
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      });

      setEvents(sorted as EventRow[]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }

  const markers = useMemo(
    () =>
      events
        .filter(
          (e) =>
            typeof e.location_lat === "number" &&
            typeof e.location_lng === "number",
        )
        .map((e) => ({
          id: e.id,
          title: e.title,
          lat: e.location_lat,
          lng: e.location_lng,
          description: `${TYPE_LABEL[e.event_type]} • ${THREAT_LABEL[e.threat_level]} • ${STATUS_LABEL[e.status]}`,
        })),
    [events],
  );

  const center = useMemo(() => {
    if (markers.length) return { lat: markers[0].lat, lng: markers[0].lng };
   
    return { lat: 7.9021, lng: 125.0916 };
  }, [markers]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center text-gray-600">Loading events...</div>
      </div>
    );
  }

  if (!me || me.email !== "admin123@gmail.com") {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">All Events</h1>
          <p className="text-gray-600">
            Manage all events (draft, published, ongoing, completed)
          </p>
        </div>

        <div className="flex gap-2">
          <Link href="/admin/events/create">
            <Button>
              <PlusCircle className="h-4 w-4 mr-2" />
              Create Event
            </Button>
          </Link>
          <Button variant="outline" onClick={() => setFiltersOpen((v) => !v)}>
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
          <Button
            variant="outline"
            onClick={() => setView((v) => (v === "list" ? "map" : "list"))}
          >
            <MapPin className="h-4 w-4 mr-2" />
            {view === "list" ? "Map View" : "List View"}
          </Button>
          <Button onClick={load}>Refresh</Button>
        </div>
      </div>

      {filtersOpen ? (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Filters</CardTitle>
            <CardDescription>
              Filter by type, threat level, and status
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Event Type
              </label>
              <select
                className="flex h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-base"
                value={filterType}
                onChange={(e) =>
                  setFilterType((e.target.value || "") as "" | EventType)
                }
              >
                <option value="">All</option>
                <option value="light">Light Work</option>
                <option value="heavy">Heavy Work</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Threat Level
              </label>
              <select
                className="flex h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-base"
                value={filterThreat}
                onChange={(e) =>
                  setFilterThreat((e.target.value || "") as "" | ThreatLevel)
                }
              >
                <option value="">All</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                className="flex h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-base"
                value={filterStatus}
                onChange={(e) =>
                  setFilterStatus((e.target.value || "") as "" | EventStatus)
                }
              >
                <option value="">All</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setFilterType("");
                  setFilterThreat("");
                  setFilterStatus("");
                }}
              >
                Clear
              </Button>
              <Button onClick={load}>Apply</Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {view === "map" ? (
        <Card>
          <CardHeader>
            <CardTitle>Map View</CardTitle>
            <CardDescription>All events on the map</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[65vh]">
              <MapView
                markers={markers}
                center={center}
                className="h-full w-full"
              />
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {events.length === 0 ? (
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>No events found</CardTitle>
                <CardDescription>
                  Try adjusting your filters or create a new event.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : null}

          {events.map((e) => (
            <Card key={e.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-xl">{e.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {TYPE_LABEL[e.event_type]} •{" "}
                      {THREAT_LABEL[e.threat_level]} •{" "}
                      <span
                        className={`font-medium ${
                          e.status === "published" || e.status === "ongoing"
                            ? "text-green-600"
                            : e.status === "draft"
                              ? "text-gray-600"
                              : e.status === "completed"
                                ? "text-blue-600"
                                : "text-red-600"
                        }`}
                      >
                        {STATUS_LABEL[e.status]}
                      </span>
                    </CardDescription>
                  </div>
                  <div className="text-sm text-gray-600 whitespace-nowrap">
                    {formatDate(e.date)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-gray-700 line-clamp-3">
                  {e.description}
                </div>
                <div className="text-sm text-gray-600">
                  <span className="font-medium">Location:</span> {e.location}
                </div>
                <div className="flex gap-2">
                  <Link href={`/admin/events/${e.id}`} className="flex-1">
                    <Button className="w-full">View Details</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
