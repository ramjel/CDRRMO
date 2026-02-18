"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { supabase } from "@/lib/supabase/client";
import type { User } from "@/types/database";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const MapPicker = dynamic(
  () => import("@/components/maps/map-picker").then((m) => m.MapPicker),
  { ssr: false },
);

export default function AdminCreateSeminarPage() {
  const router = useRouter();
  const [me, setMe] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [pos, setPos] = useState({ lat: 7.9021, lng: 125.0916 });

  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    start_time: "08:00",
    end_time: "17:00",
    location: "",
    capacity: 50,
  });

  useEffect(() => {
    guard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function guard() {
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

      // Only allow CDRRMO admin email
      if (userData.email !== "admin123@gmail.com") {
        router.push("/dashboard");
        return;
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  async function submit() {
    setError("");
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
        return;
      }

      if (!form.title || !form.description || !form.date || !form.location) {
        setError("Please fill all required fields.");
        return;
      }

      const { error: insertErr } = await supabase.from("seminars").insert({
        title: form.title,
        description: form.description,
        date: form.date,
        start_time: form.start_time,
        end_time: form.end_time,
        location: form.location,
        location_lat: pos.lat,
        location_lng: pos.lng,
        capacity: Number(form.capacity),
        status: "upcoming",
        created_by: session.user.id,
      });

      if (insertErr) throw insertErr;
      router.push("/profile?tab=seminar");
    } catch (e: unknown) {
      console.error("Failed to create seminar:", e);
      let message =
        e instanceof Error ? e.message : "Failed to create seminar.";

      if (
        typeof message === "string" &&
        message.toLowerCase().includes("row-level security")
      ) {
        message =
          "You are not allowed to create seminars. Make sure you are logged in as the CDRRMO admin " +
          "and that the Supabase RLS policy for seminars has been applied.";
      }

      setError(message);
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!me) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create Seminar</h1>
          <p className="text-gray-600">
            CDRRMO admin: create a training seminar for volunteers.
          </p>
        </div>
        <Link href="/profile?tab=seminar">
          <Button variant="outline">Back to Seminars</Button>
        </Link>
      </div>

      {error ? (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Seminar Details</CardTitle>
            <CardDescription>
              Fields marked with * are required.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <Input
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                className="min-h-28 w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-base"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date *
                </label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => set("date", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Time *
                </label>
                <Input
                  type="time"
                  value={form.start_time}
                  onChange={(e) => set("start_time", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Time *
                </label>
                <Input
                  type="time"
                  value={form.end_time}
                  onChange={(e) => set("end_time", e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location (text) *
              </label>
              <Input
                placeholder="Barangay, City (e.g., Brgy. 123, Manila)"
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Capacity *
                </label>
                <Input
                  type="number"
                  min={1}
                  value={String(form.capacity)}
                  onChange={(e) =>
                    set(
                      "capacity",
                      Number(e.target.value) as unknown as typeof form.capacity,
                    )
                  }
                />
              </div>
              <div className="text-sm text-gray-700 flex items-end">
                <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 w-full">
                  <div className="font-medium">Pinned Coordinates</div>
                  <div className="font-mono text-xs mt-1">
                    {pos.lat.toFixed(6)}, {pos.lng.toFixed(6)}
                  </div>
                </div>
              </div>
            </div>

            <Button className="w-full" onClick={submit}>
              Create Seminar
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pin Location (Map)</CardTitle>
            <CardDescription>
              Click on the map to set the exact location.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[65vh]">
              <MapPicker
                initial={pos}
                onChange={(v) => setPos(v)}
                className="h-full w-full"
                zoom={14}
              />
            </div>
            <p className="mt-3 text-xs text-gray-600">
              Map data: OpenStreetMap (free). Pin location as close as possible
              to the actual site.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
