"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Donation } from "@/types/database";
import { ArrowLeft, HandHeart } from "lucide-react";

function maskName(name?: string | null) {
  const n = (name || "").trim();
  if (!n) return "Anonymous";
  if (n.length === 1) return `${n}***`;
  return `${n.slice(0, 1)}***${n.slice(-1)}`;
}

function maskPhone(phone?: string | null) {
  const p = (phone || "").trim();
  if (!p) return "—";
  const digits = p.replace(/\D/g, "");
  const last4 = digits.slice(-4);
  return last4 ? `****${last4}` : "****";
}

function formatMoney(amount?: number | null) {
  if (amount == null) return "—";
  return `₱${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function AdminDonationsPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [gcashNumber, setGcashNumber] = useState("09936147411");
  const [isSavingSetting, setIsSavingSetting] = useState(false);
  const [settingError, setSettingError] = useState("");

  const totals = useMemo(() => {
    const cashTotal = donations
      .filter((d) => d.donation_type === "cash" && typeof d.amount === "number")
      .reduce((sum, d) => sum + (d.amount || 0), 0);
    return { cashTotal };
  }, [donations]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

      const [{ data: settingData }, { data: donationData, error: donationErr }] = await Promise.all([
        supabase.from("app_settings").select("value").eq("key", "gcash_number").maybeSingle(),
        supabase.from("donations").select("*").order("created_at", { ascending: false }),
      ]);

      if (settingData?.value) setGcashNumber(settingData.value);
      if (donationErr) throw donationErr;
      setDonations((donationData || []) as any);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }

  async function saveGcashNumber() {
    setSettingError("");
    const value = gcashNumber.trim();
    if (!value) {
      setSettingError("GCash number is required.");
      return;
    }

    setIsSavingSetting(true);
    try {
      const { error } = await supabase
        .from("app_settings")
        .upsert({ key: "gcash_number", value }, { onConflict: "key" });
      if (error) throw error;
      alert("GCash number updated.");
    } catch (e: any) {
      setSettingError(e?.message || "Failed to update GCash number.");
    } finally {
      setIsSavingSetting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center text-gray-600">Loading donations...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/admin/dashboard">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-2">
          <HandHeart className="h-7 w-7 text-blue-600" />
          Donations
        </h1>
        <p className="text-gray-600">View donations and manage the destination GCash number.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Donation Summary</CardTitle>
            <CardDescription>Totals (cash donations)</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="text-sm text-gray-600">Total Cash Donations</div>
            <div className="text-lg font-semibold">{formatMoney(totals.cashTotal)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>GCash Destination</CardTitle>
            <CardDescription>Used by the public Donate page</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {settingError ? (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {settingError}
              </div>
            ) : null}
            <Input value={gcashNumber} onChange={(e) => setGcashNumber(e.target.value)} placeholder="09XXXXXXXXX" />
            <Button className="w-full" onClick={saveGcashNumber} disabled={isSavingSetting}>
              {isSavingSetting ? "Saving..." : "Save GCash Number"}
            </Button>
            <div className="text-xs text-gray-600">
              Current: <span className="font-mono">{gcashNumber}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Donations</CardTitle>
          <CardDescription>
            Donor details are partially hidden (censored). Use tracking ID for verification.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {donations.length === 0 ? (
            <div className="text-center py-10 text-gray-500">No donations yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="text-left text-gray-600">
                  <tr className="border-b">
                    <th className="py-2 pr-4">Date</th>
                    <th className="py-2 pr-4">Type</th>
                    <th className="py-2 pr-4">Donor</th>
                    <th className="py-2 pr-4">Phone</th>
                    <th className="py-2 pr-4">Amount</th>
                    <th className="py-2 pr-4">Tracking</th>
                    <th className="py-2 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {donations.map((d) => (
                    <tr key={d.id} className="border-b last:border-b-0">
                      <td className="py-2 pr-4 text-gray-700">
                        {new Date(d.created_at).toLocaleString()}
                      </td>
                      <td className="py-2 pr-4 capitalize">{d.donation_type.replace("_", " ")}</td>
                      <td className="py-2 pr-4">{maskName(d.donor_name)}</td>
                      <td className="py-2 pr-4 font-mono">{maskPhone(d.donor_phone)}</td>
                      <td className="py-2 pr-4">{d.donation_type === "cash" ? formatMoney(d.amount as any) : "—"}</td>
                      <td className="py-2 pr-4 font-mono">{d.tracking_id}</td>
                      <td className="py-2 pr-4 capitalize">{d.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}







