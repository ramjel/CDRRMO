"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { supabase } from "@/lib/supabase/client";
import type { Event, ThreatLevel, EventType, User } from "@/types/database";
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

export default function AdminEventDetailsPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [volunteerCount, setVolunteerCount] = useState(0);
  const [volunteers, setVolunteers] = useState<any[]>([]);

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

      // Verify admin
      const { data: userData } = await supabase
        .from("users")
        .select("email")
        .eq("id", session.user.id)
        .single();

      if (userData?.email !== "admin123@gmail.com") {
        router.push("/events");
        return;
      }

      // Load event
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      setEvent(data);

      // Get volunteer count and list
      const { data: volunteerData, count, error: volunteerError } = await supabase
        .from("event_volunteers")
        .select("*", { count: "exact" })
        .eq("event_id", id)
        .in("status", ["joined", "completed"]);

      if (volunteerError) throw volunteerError;

      setVolunteerCount(count || 0);

      // Fetch user details for each volunteer
      if (volunteerData && volunteerData.length > 0) {
        const userIds = volunteerData.map((v) => v.user_id);
        const { data: userData, error: userError } = await supabase
          .from("users")
          .select("id, email, first_name, last_name")
          .in("id", userIds);

        if (userError) throw userError;

        // Combine volunteer data with user data
        const volunteersWithUsers = volunteerData.map((volunteer) => ({
          ...volunteer,
          users: userData?.find((u) => u.id === volunteer.user_id) || null,
        }));

        setVolunteers(volunteersWithUsers);
      } else {
        setVolunteers([]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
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
          <Link href="/admin/events">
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
      <div className="mb-6 flex items-center justify-between">
        <Link href="/admin/events">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Events
          </Button>
        </Link>
        <Link href="/admin/events/create">
          <Button>Create New Event</Button>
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
              <div className="text-sm text-gray-600">
                <p className="font-medium mb-2">Registered Volunteers:</p>
                {volunteers.length === 0 ? (
                  <p className="text-gray-500">No volunteers joined yet.</p>
                ) : (
                  <div className="space-y-1 max-h-64 overflow-y-auto">
                    {volunteers.map((v: any) => {
                      const volunteerUser = v.users;
                      return (
                        <div key={v.id} className="text-sm border-b border-gray-100 pb-1">
                          {volunteerUser
                            ? `${volunteerUser.first_name} ${volunteerUser.last_name} (${volunteerUser.email})`
                            : "Unknown User"}
                          <span className="ml-2 text-xs text-gray-500">({v.status})</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}


