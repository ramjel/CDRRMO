"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { supabase } from "@/lib/supabase/client";
import type { Event, ThreatLevel, EventType } from "@/types/database";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, Users } from "lucide-react";

const MapView = dynamic(() => import("@/components/maps/map-view").then((m) => m.MapView), { ssr: false });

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

export default function EventDetailsPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<{ id: string; user_status: string; email: string } | null>(null);
  const [hasJoined, setHasJoined] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState("");
  const [volunteerCount, setVolunteerCount] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function load() {
    setIsLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
        return;
      }

      // Load user profile
      const { data: userData, error: userErr } = await supabase
        .from("users")
        .select("id, user_status, email")
        .eq("id", session.user.id)
        .single();
      if (userErr) throw userErr;
      setUser(userData);
      
      // Redirect admin to admin event details page
      if (userData.email === "admin123@gmail.com") {
        router.push(`/admin/events/${id}`);
        return;
      }
      
      setIsAdmin(false);

      // Load event
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      setEvent(data);

      // Check if user has already joined
      const { data: joinData } = await supabase
        .from("event_volunteers")
        .select("id")
        .eq("event_id", id)
        .eq("user_id", session.user.id)
        .single();
      setHasJoined(!!joinData);

      // Get volunteer count
      const { count } = await supabase
        .from("event_volunteers")
        .select("*", { count: "exact", head: true })
        .eq("event_id", id)
        .in("status", ["joined", "completed"]);
      setVolunteerCount(count || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleJoin() {
    if (!event || !user) return;

    setJoinError("");
    setIsJoining(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
        return;
      }

      // Check if user can join based on event type
      const allowedTypes = user.user_status === "certified" ? ["light", "heavy"] : ["light"];
      if (!allowedTypes.includes(event.event_type)) {
        setJoinError("You need to be certified to join heavy work events. Please submit a certificate or apply for a seminar.");
        setIsJoining(false);
        return;
      }

      // Check capacity
      if (volunteerCount >= event.volunteer_limit) {
        setJoinError("This event has reached its volunteer limit.");
        setIsJoining(false);
        return;
      }

      // Join event
      const { error: joinErr } = await supabase.from("event_volunteers").insert({
        event_id: event.id,
        user_id: session.user.id,
        status: "joined",
        points_earned: 0,
      });

      if (joinErr) throw joinErr;

      setHasJoined(true);
      setVolunteerCount((prev) => prev + 1);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Failed to join event. Please try again.";
      setJoinError(message);
    } finally {
      setIsJoining(false);
    }
  }

  const markers = useMemo(() => {
    if (!event) return [];
    return [
      {
        id: event.id,
        title: event.title,
        lat: event.location_lat,
        lng: event.location_lng,
        description: `${TYPE_LABEL[event.event_type]} • ${THREAT_LABEL[event.threat_level]}`,
      },
    ];
  }, [event]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center text-gray-600">Loading event...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center text-gray-600">Event not found.</div>
        <div className="mt-6 flex justify-center">
          <Link href="/events">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Events
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/events">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{event.title}</CardTitle>
              <CardDescription>
                {TYPE_LABEL[event.event_type]} • {THREAT_LABEL[event.threat_level]} • {formatDate(event.date)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-gray-700 whitespace-pre-wrap">{event.description}</div>

              <div className="text-sm text-gray-600">
                <span className="font-medium">Location:</span> {event.location}
              </div>

              {event.requirements ? (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="font-semibold text-gray-900 mb-1">Requirements</div>
                  <div className="text-sm text-gray-700 whitespace-pre-wrap">{event.requirements}</div>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Map</CardTitle>
              <CardDescription>Pinpoint location for easier navigation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[50vh]">
                <MapView
                  markers={markers}
                  center={{ lat: event.location_lat, lng: event.location_lng }}
                  className="h-full w-full"
                  zoom={15}
                />
              </div>
              <div className="mt-3">
                <a
                  className="text-sm text-blue-600 hover:underline"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.google.com/maps?q=${event.location_lat},${event.location_lng}`}
                >
                  Open in Google Maps
                </a>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Volunteers
              </CardTitle>
              <CardDescription>
                {volunteerCount} / {event.volunteer_limit} volunteers joined
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {isAdmin ? (
                <div className="space-y-2">
                  <p className="text-sm text-gray-600 text-center">
                    As an administrator, you manage events rather than join them. Use the admin dashboard to manage this event.
                  </p>
                  <Link href="/admin/events">
                    <Button variant="outline" className="w-full">
                      Go to Admin Events
                    </Button>
                  </Link>
                </div>
              ) : (
                <>
                  {joinError && (
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                      {joinError}
                    </div>
                  )}
                  {hasJoined ? (
                    <div className="space-y-2">
                      <Button className="w-full" disabled>
                        ✓ You've Joined This Event
                      </Button>
                      <p className="text-xs text-gray-600 text-center">
                        You are registered for this event. Check your dashboard for updates.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Button className="w-full" onClick={handleJoin} disabled={isJoining || volunteerCount >= event.volunteer_limit}>
                        {isJoining ? "Joining..." : volunteerCount >= event.volunteer_limit ? "Event Full" : "Join Event"}
                      </Button>
                      {event.event_type === "heavy" && user?.user_status !== "certified" && (
                        <p className="text-xs text-yellow-600 text-center">
                          ⚠ Heavy work events require certification. Please submit a certificate or apply for a seminar.
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}



