"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Award, Users, MapPin, AlertCircle, CheckCircle } from "lucide-react";
import type { User } from "@/types/database";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    joinedEvents: 0,
    completedEvents: 0,
    certificates: 0,
    points: 0,
  });

  useEffect(() => {
    loadUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadUserData() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push("/login");
        return;
      }

      // Fetch user profile
      const { data: userData, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (error) throw error;
      
      // Redirect admin to admin dashboard
      if (userData.email === "admin123@gmail.com") {
        router.push("/admin/dashboard");
        return;
      }
      
      setUser(userData);

      // Fetch stats
      const { count: joinedCount } = await supabase
        .from("event_volunteers")
        .select("*", { count: "exact", head: true })
        .eq("user_id", session.user.id)
        .in("status", ["joined", "completed"]);

      const { count: completedCount } = await supabase
        .from("event_volunteers")
        .select("*", { count: "exact", head: true })
        .eq("user_id", session.user.id)
        .eq("status", "completed");

      const { count: certCount } = await supabase
        .from("certificates")
        .select("*", { count: "exact", head: true })
        .eq("user_id", session.user.id)
        .eq("status", "approved");

      setStats({
        joinedEvents: joinedCount || 0,
        completedEvents: completedCount || 0,
        certificates: certCount || 0,
        points: userData?.points || 0,
      });
    } catch (error) {
      console.error("Error loading user data:", error);
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const statusConfig = {
    unverified: {
      label: "Unverified",
      description: "You can browse and join light work events",
      icon: AlertCircle,
      color: "text-yellow-600",
    },
    seminar_applicant: {
      label: "Seminar Applicant",
      description: "You have applied for a seminar. Check your notifications for updates.",
      icon: Calendar,
      color: "text-blue-600",
    },
    cert_pending: {
      label: "Certificate Pending",
      description: "Your certificate is under review. You can still join light work events.",
      icon: AlertCircle,
      color: "text-orange-600",
    },
    certified: {
      label: "Certified Volunteer",
      description: "You are qualified for both light and heavy work events!",
      icon: CheckCircle,
      color: "text-green-600",
    },
  };

  const status = statusConfig[user.user_status];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user.first_name}!
        </h1>
        <p className="text-gray-600">
          Here&apos;s your volunteer dashboard
        </p>
      </div>

      {/* Admin quick link (simple email-based check for CDRRMO admin) */}
      {user.email === "admin123@gmail.com" && (
        <div className="mb-6">
          <Card>
            <CardHeader>
              <CardTitle>CDRRMO Admin Panel</CardTitle>
              <CardDescription>
                You are logged in as the CDRRMO administrator. Manage events and seminars.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-4">
              <Link href="/admin/events/create">
                <Button>Create Event</Button>
              </Link>
              <Link href="/admin/seminars/create">
                <Button variant="outline">Create Seminar</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Status Card */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <status.icon className={`h-6 w-6 ${status.color}`} />
            <div>
              <CardTitle className={status.color}>{status.label}</CardTitle>
              <CardDescription>{status.description}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {user.user_status === "unverified" && (
              <>
                <Link href="/profile?tab=seminar">
                  <Button>Apply for Seminar</Button>
                </Link>
                <Link href="/profile?tab=certificate">
                  <Button variant="outline">Submit Certificate</Button>
                </Link>
              </>
            )}
            {user.user_status === "cert_pending" && (
              <p className="text-sm text-gray-600">
                Your certificate is being reviewed. You will be notified once the review is complete.
              </p>
            )}
            {user.user_status === "seminar_applicant" && (
              <Link href="/profile?tab=seminars">
                <Button>View My Seminars</Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Joined Events</CardTitle>
            <Calendar className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.joinedEvents}</div>
            <p className="text-xs text-gray-600 mt-1">Total events joined</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedEvents}</div>
            <p className="text-xs text-gray-600 mt-1">Events completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Certificates</CardTitle>
            <Award className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.certificates}</div>
            <p className="text-xs text-gray-600 mt-1">Approved certificates</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Points</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.points}</div>
            <p className="text-xs text-gray-600 mt-1">Volunteer points</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <Link href="/events">
            <CardHeader>
              <MapPin className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>Browse Events</CardTitle>
              <CardDescription>
                Find and join disaster response events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">View Events</Button>
            </CardContent>
          </Link>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <Link href="/profile">
            <CardHeader>
              <Users className="h-8 w-8 text-green-600 mb-2" />
              <CardTitle>My Profile</CardTitle>
              <CardDescription>
                View and update your profile information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">View Profile</Button>
            </CardContent>
          </Link>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <Link href="/profile?tab=certificates">
            <CardHeader>
              <Award className="h-8 w-8 text-yellow-600 mb-2" />
              <CardTitle>Certificates</CardTitle>
              <CardDescription>
                View your certificates and achievements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">View Certificates</Button>
            </CardContent>
          </Link>
        </Card>
      </div>
    </div>
  );
}



