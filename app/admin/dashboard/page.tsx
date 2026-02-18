"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import type { User, Certificate } from "@/types/database";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Users, 
  Award, 
  Calendar, 
  FileCheck, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  PlusCircle,
  HandHeart
} from "lucide-react";
import { useToastContext } from "@/components/providers/toast-provider";
import { Dialog } from "@/components/ui/dialog";

interface CertificateWithUser extends Certificate {
  users: Pick<User, "id" | "email" | "first_name" | "last_name" | "user_status"> | null;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const toast = useToastContext();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingCerts, setPendingCerts] = useState<CertificateWithUser[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    pendingCerts: 0,
    totalEvents: 0,
    totalSeminars: 0,
  });
  const [approveDialog, setApproveDialog] = useState<{ open: boolean; certId: string | null }>({
    open: false,
    certId: null,
  });
  const [rejectDialog, setRejectDialog] = useState<{ open: boolean; certId: string | null }>({
    open: false,
    certId: null,
  });
  const [approvalNotes, setApprovalNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    loadData();
  
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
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
      setUser(userData);

      if (userData.email !== "admin123@gmail.com") {
        router.push("/dashboard");
        return;
      }

  
      const { data: certData, error: certErr } = await supabase
        .from("certificates")
        .select(`
          *,
          users!certificates_user_id_fkey (
            id,
            email,
            first_name,
            last_name,
            user_status
          )
        `)
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (certErr) throw certErr;

      setPendingCerts((certData || []) as CertificateWithUser[]);

      // Load stats
      const [usersCount, certsCount, eventsCount, seminarsCount] = await Promise.all([
        supabase.from("users").select("*", { count: "exact", head: true }),
        supabase.from("certificates").select("*", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("events").select("*", { count: "exact", head: true }),
        supabase.from("seminars").select("*", { count: "exact", head: true }),
      ]);

      setStats({
        totalUsers: usersCount.count || 0,
        pendingCerts: certsCount.count || 0,
        totalEvents: eventsCount.count || 0,
        totalSeminars: seminarsCount.count || 0,
      });
    } catch (error) {
      console.error("Error loading admin data:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCertReview(certId: string, action: "approved" | "rejected", notes?: string) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;


      const { error: certErr } = await supabase
        .from("certificates")
        .update({
          status: action,
          reviewed_by: session.user.id,
          reviewed_at: new Date().toISOString(),
          admin_notes: notes || null,
        })
        .eq("id", certId);

      if (certErr) throw certErr;


      if (action === "approved") {
        const cert = pendingCerts.find((c) => c.id === certId);
        if (cert) {
          await supabase
            .from("users")
            .update({ user_status: "certified" })
            .eq("id", cert.user_id);
        }
      } else {
  
        const cert = pendingCerts.find((c) => c.id === certId);
        if (cert) {
          await supabase
            .from("users")
            .update({ user_status: "unverified" })
            .eq("id", cert.user_id);
        }
      }

      // Close dialogs and reset state
      setApproveDialog({ open: false, certId: null });
      setRejectDialog({ open: false, certId: null });
      setApprovalNotes("");
      setRejectionReason("");

      await loadData();
      toast.success(`Certificate ${action} successfully!`);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Failed to review certificate.";
      toast.error(message);
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center text-gray-600">Loading admin dashboard...</div>
      </div>
    );
  }

  if (!user || user.email !== "admin123@gmail.com") {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          CDRRMO Admin Dashboard
        </h1>
        <p className="text-gray-600">
          Manage volunteers, verify certificates, and oversee operations
        </p>
      </div>

  
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-gray-600 mt-1">Registered volunteers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Certificates</CardTitle>
            <FileCheck className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingCerts}</div>
            <p className="text-xs text-gray-600 mt-1">Awaiting review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <Calendar className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalEvents}</div>
            <p className="text-xs text-gray-600 mt-1">Created events</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Seminars</CardTitle>
            <Award className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSeminars}</div>
            <p className="text-xs text-gray-600 mt-1">Training seminars</p>
          </CardContent>
        </Card>
      </div>

  
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <Link href="/admin/events/create">
            <CardHeader>
              <PlusCircle className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>Create Event</CardTitle>
              <CardDescription>
                Create a new disaster response event
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">Create Event</Button>
            </CardContent>
          </Link>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <Link href="/admin/seminars/create">
            <CardHeader>
              <Calendar className="h-8 w-8 text-green-600 mb-2" />
              <CardTitle>Create Seminar</CardTitle>
              <CardDescription>
                Schedule a training seminar for volunteers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">Create Seminar</Button>
            </CardContent>
          </Link>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <Link href="/admin/events">
            <CardHeader>
              <Calendar className="h-8 w-8 text-purple-600 mb-2" />
              <CardTitle>View All Events</CardTitle>
              <CardDescription>
                Browse and manage all events (all statuses)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">View Events</Button>
            </CardContent>
          </Link>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <Link href="/admin/donations">
            <CardHeader>
              <HandHeart className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>View Donations</CardTitle>
              <CardDescription>
                Review donations and manage GCash destination number
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">View Donations</Button>
            </CardContent>
          </Link>
        </Card>
      </div>

    
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCheck className="h-5 w-5 text-yellow-600" />
            Pending Certificate Verifications
          </CardTitle>
          <CardDescription>
            Review and approve or reject submitted certificates
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pendingCerts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Award className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p>No pending certificates to review.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingCerts.map((cert) => {
                const certUser = cert.users;
                if (!certUser) return null;
                return (
                  <div
                    key={cert.id}
                    className="border border-gray-200 rounded-lg p-4 space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg">{cert.certificate_type}</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Issued by: {cert.issuing_organization}
                        </p>
                        <div className="mt-2 space-y-1 text-sm">
                          <p>
                            <span className="font-medium">Volunteer:</span>{" "}
                            {certUser?.first_name} {certUser?.last_name} ({certUser?.email})
                          </p>
                          <p>
                            <span className="font-medium">Issue Date:</span>{" "}
                            {new Date(cert.issue_date).toLocaleDateString()}
                          </p>
                          {cert.expiry_date && (
                            <p>
                              <span className="font-medium">Expiry Date:</span>{" "}
                              {new Date(cert.expiry_date).toLocaleDateString()}
                            </p>
                          )}
                          <p>
                            <span className="font-medium">Certificate URL:</span>{" "}
                            <a
                              href={cert.certificate_file_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 hover:underline"
                            >
                              View Certificate
                            </a>
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-700">
                        Pending
                      </span>
                    </div>

                    <div className="flex gap-2 pt-2 border-t">
                      <Button
                        onClick={() => {
                          setApprovalNotes("");
                          setApproveDialog({ open: true, certId: cert.id });
                        }}
                        className="flex-1"
                        variant="default"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => {
                          setRejectionReason("");
                          setRejectDialog({ open: true, certId: cert.id });
                        }}
                        className="flex-1"
                        variant="danger"
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Reject
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approval Dialog */}
      <Dialog
        open={approveDialog.open}
        onClose={() => {
          setApproveDialog({ open: false, certId: null });
          setApprovalNotes("");
        }}
        title="Approve Certificate"
        description="Are you sure you want to approve this certificate?"
        size="md"
      >
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Approval Notes (Optional)
          </label>
          <textarea
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-base min-h-[100px]"
            placeholder="Add any notes about this approval..."
            value={approvalNotes}
            onChange={(e) => setApprovalNotes(e.target.value)}
          />
        </div>
        <div className="flex gap-3 justify-end">
          <Button
            variant="outline"
            onClick={() => {
              setApproveDialog({ open: false, certId: null });
              setApprovalNotes("");
            }}
          >
            Cancel
          </Button>
          <Button
            variant="default"
            onClick={() => {
              if (approveDialog.certId) {
                handleCertReview(approveDialog.certId, "approved", approvalNotes.trim() || undefined);
              }
            }}
          >
            Approve
          </Button>
        </div>
      </Dialog>

      {/* Rejection Dialog */}
      <Dialog
        open={rejectDialog.open}
        onClose={() => {
          setRejectDialog({ open: false, certId: null });
          setRejectionReason("");
        }}
        title="Reject Certificate"
        description="Please provide a reason for rejecting this certificate."
        size="md"
      >
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Rejection Reason *
          </label>
          <textarea
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-base min-h-[100px]"
            placeholder="Enter the reason for rejection..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            required
          />
        </div>
        <div className="flex gap-3 justify-end">
          <Button
            variant="outline"
            onClick={() => {
              setRejectDialog({ open: false, certId: null });
              setRejectionReason("");
            }}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (rejectDialog.certId && rejectionReason.trim()) {
                handleCertReview(rejectDialog.certId, "rejected", rejectionReason.trim());
              } else {
                toast.warning("Please provide a rejection reason.");
              }
            }}
            disabled={!rejectionReason.trim()}
          >
            Reject
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

