"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let cancelled = false;

    supabase.auth.getSession().then(async ({ data }) => {
      if (cancelled) return;
      setIsAuthenticated(!!data.session);
      if (data.session) {
        // Check if user is admin
        const { data: userData } = await supabase
          .from("users")
          .select("email")
          .eq("id", data.session.user.id)
          .single();
        setIsAdmin(userData?.email === "admin123@gmail.com");
      }
      setIsLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setIsAuthenticated(!!session);
        if (session) {
          const { data: userData } = await supabase
            .from("users")
            .select("email")
            .eq("id", session.user.id)
            .single();
          setIsAdmin(userData?.email === "admin123@gmail.com");
        } else {
          setIsAdmin(false);
        }
      }
    );

    return () => {
      cancelled = true;
      subscription.subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/");
    setIsAuthenticated(false);
  }

  if (isLoading) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center space-x-2">
          <div className="flex flex-col">
            <span className="text-xl font-bold text-blue-600">CDRRMO</span>
            <span className="text-xs text-gray-600">Volunteer Portal</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center space-x-6">
          <Link
            href="/"
            className={`text-sm font-medium transition-colors hover:text-blue-600 ${
              pathname === "/" ? "text-blue-600" : "text-gray-700"
            }`}
          >
            Home
          </Link>
          {isAuthenticated ? (
            <>
              <Link
                href={isAdmin ? "/admin/dashboard" : "/dashboard"}
                className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                  (pathname === "/dashboard" || pathname === "/admin/dashboard") ? "text-blue-600" : "text-gray-700"
                }`}
              >
                {isAdmin ? "Admin Dashboard" : "Dashboard"}
              </Link>
              <Link
                href={isAdmin ? "/admin/events" : "/events"}
                className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                  (pathname === "/events" || pathname === "/admin/events" || pathname.startsWith("/admin/events/")) ? "text-blue-600" : "text-gray-700"
                }`}
              >
                Events
              </Link>
              {isAdmin && (
                <Link
                  href="/admin/donations"
                  className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                    pathname === "/admin/donations" ? "text-blue-600" : "text-gray-700"
                  }`}
                >
                  Donations
                </Link>
              )}
              {!isAdmin && (
                <Link
                  href="/profile"
                  className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                    pathname === "/profile" ? "text-blue-600" : "text-gray-700"
                  }`}
                >
                  Profile
                </Link>
              )}
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/donate">
                <Button variant="ghost" size="sm">
                  Donate
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">
                  Volunteer Now
                </Button>
              </Link>
            </>
          )}
        </nav>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <Link href="/donate">
            <Button variant="ghost" size="sm">
              Donate
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}



