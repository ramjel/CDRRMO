"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import type { User, Certificate, Seminar } from "@/types/database";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CERTIFICATE_TYPES } from "@/constants";
import { Award, Calendar, FileText, AlertCircle } from "lucide-react";
import { validateURL, validateDateNotFuture } from "@/lib/validation";
import { useToastContext } from "@/components/providers/toast-provider";

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-16">
          <div className="text-center text-gray-600">Loading...</div>
        </div>
      }
    >
      <ProfilePageInner />
    </Suspense>
  );
}

interface SeminarApplicationWithSeminar {
  id: string;
  seminar_id: string;
  user_id: string;
  status: "pending" | "approved" | "rejected" | "completed";
  applied_at: string;
  updated_at: string;
  seminars: Seminar | null;
}

function ProfilePageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") || "certificate";
  const toast = useToastContext();

  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [seminars, setSeminars] = useState<Seminar[]>([]);
  const [myApplications, setMyApplications] = useState<
    SeminarApplicationWithSeminar[]
  >([]);

  // Certificate form state
  const [certForm, setCertForm] = useState({
    certificate_type: "",
    issuing_organization: "",
    certificate_file_url: "",
    issue_date: "",
    expiry_date: "",
  });
  const [isSubmittingCert, setIsSubmittingCert] = useState(false);
  const [certError, setCertError] = useState("");

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
        return;
      }

      // Load user
      const { data: userData, error: userErr } = await supabase
        .from("users")
        .select("*")
        .eq("id", session.user.id)
        .single();
      if (userErr) throw userErr;

      // Redirect admin to admin dashboard (admin shouldn't use volunteer profile page)
      if (userData.email === "admin123@gmail.com") {
        router.push("/admin/dashboard");
        return;
      }

      setUser(userData);

      // Load certificates
      const { data: certData } = await supabase
        .from("certificates")
        .select("*")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false });
      setCertificates(certData || []);

      // Load available seminars
      const { data: seminarData } = await supabase
        .from("seminars")
        .select("*")
        .eq("status", "upcoming")
        .order("date", { ascending: true });
      setSeminars(seminarData || []);

      // Load my applications
      const { data: appData } = await supabase
        .from("seminar_applications")
        .select("*, seminars(*)")
        .eq("user_id", session.user.id)
        .order("applied_at", { ascending: false });
      setMyApplications(appData || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmitCertificate(e: React.FormEvent) {
    e.preventDefault();
    setCertError("");
    setIsSubmittingCert(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
        return;
      }

      if (
        !certForm.certificate_type ||
        !certForm.issuing_organization ||
        !certForm.certificate_file_url ||
        !certForm.issue_date
      ) {
        setCertError("Please fill in all required fields.");
        setIsSubmittingCert(false);
        return;
      }

      // Validate URL
      if (!validateURL(certForm.certificate_file_url)) {
        setCertError(
          "Please enter a valid URL (must start with http:// or https://)",
        );
        setIsSubmittingCert(false);
        return;
      }

      // Validate issue date is not in the future
      if (!validateDateNotFuture(certForm.issue_date)) {
        setCertError("Issue date cannot be in the future");
        setIsSubmittingCert(false);
        return;
      }

      // Validate expiry date if provided
      if (
        certForm.expiry_date &&
        new Date(certForm.expiry_date) <= new Date(certForm.issue_date)
      ) {
        setCertError("Expiry date must be after issue date");
        setIsSubmittingCert(false);
        return;
      }

      const { error } = await supabase.from("certificates").insert({
        user_id: session.user.id,
        certificate_type: certForm.certificate_type.trim(),
        issuing_organization: certForm.issuing_organization.trim(),
        certificate_file_url: certForm.certificate_file_url.trim(),
        issue_date: certForm.issue_date,
        expiry_date: certForm.expiry_date || null,
        status: "pending",
      });

      if (error) throw error;

      // Update user status
      await supabase
        .from("users")
        .update({ user_status: "cert_pending" })
        .eq("id", session.user.id);

      // Reset form
      setCertForm({
        certificate_type: "",
        issuing_organization: "",
        certificate_file_url: "",
        issue_date: "",
        expiry_date: "",
      });

      // Reload data
      await loadData();
      toast.success(
        "Certificate submitted successfully! It will be reviewed by an administrator.",
      );
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : "Failed to submit certificate.";
      setCertError(message);
    } finally {
      setIsSubmittingCert(false);
    }
  }

  async function handleApplySeminar(seminarId: string) {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const { error } = await supabase.from("seminar_applications").insert({
        seminar_id: seminarId,
        user_id: session.user.id,
        status: "pending",
      });

      if (error) throw error;

      // Update user status
      await supabase
        .from("users")
        .update({ user_status: "seminar_applicant" })
        .eq("id", session.user.id);

      await loadData();
      toast.success("Seminar application submitted successfully!");
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : "Failed to apply for seminar.";
      toast.error(message);
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Profile</h1>
        <p className="text-gray-600">
          {user.first_name} {user.last_name} • {user.email}
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-2 border-b">
        <Link
          href="/profile?tab=certificate"
          className={`px-4 py-2 font-medium ${
            tab === "certificate"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <FileText className="inline h-4 w-4 mr-2" />
          Certificates
        </Link>
        <Link
          href="/profile?tab=seminar"
          className={`px-4 py-2 font-medium ${
            tab === "seminar"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <Calendar className="inline h-4 w-4 mr-2" />
          Seminars
        </Link>
      </div>

      {/* Certificate Tab */}
      {tab === "certificate" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Submit Certificate</CardTitle>
              <CardDescription>
                Submit a certificate to become eligible for heavy work events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitCertificate} className="space-y-4">
                {certError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                    {certError}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Certificate Type *
                  </label>
                  <select
                    className="flex h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-base"
                    value={certForm.certificate_type}
                    onChange={(e) =>
                      setCertForm((prev) => ({
                        ...prev,
                        certificate_type: e.target.value,
                      }))
                    }
                    required
                  >
                    <option value="">Select type</option>
                    {CERTIFICATE_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Issuing Organization *
                  </label>
                  <Input
                    value={certForm.issuing_organization}
                    onChange={(e) =>
                      setCertForm((prev) => ({
                        ...prev,
                        issuing_organization: e.target.value,
                      }))
                    }
                    placeholder="Ex. Red Cross, Fire Department, etc."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Certificate File URL *
                  </label>
                  <Input
                    type="url"
                    value={certForm.certificate_file_url}
                    onChange={(e) =>
                      setCertForm((prev) => ({
                        ...prev,
                        certificate_file_url: e.target.value,
                      }))
                    }
                    placeholder="https://example.com/certificate.pdf"
                    required
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Upload your certificate to a file hosting service (e.g.,
                    Google Drive, Dropbox) and paste the public link here.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Issue Date *
                    </label>
                    <Input
                      type="date"
                      value={certForm.issue_date}
                      onChange={(e) =>
                        setCertForm((prev) => ({
                          ...prev,
                          issue_date: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Expiry Date (optional)
                    </label>
                    <Input
                      type="date"
                      value={certForm.expiry_date}
                      onChange={(e) =>
                        setCertForm((prev) => ({
                          ...prev,
                          expiry_date: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmittingCert}
                  className="w-full"
                >
                  {isSubmittingCert ? "Submitting..." : "Submit Certificate"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* My Certificates */}
          <Card>
            <CardHeader>
              <CardTitle>My Certificates</CardTitle>
              <CardDescription>
                View your submitted certificates and their status
              </CardDescription>
            </CardHeader>
            <CardContent>
              {certificates.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Award className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>No certificates submitted yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="border border-gray-200 rounded-lg p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold">
                            {cert.certificate_type}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {cert.issuing_organization}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            cert.status === "approved"
                              ? "bg-green-100 text-green-700"
                              : cert.status === "rejected"
                                ? "bg-red-100 text-red-700"
                                : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {cert.status}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">
                        Issued: {new Date(cert.issue_date).toLocaleDateString()}
                        {cert.expiry_date &&
                          ` • Expires: ${new Date(cert.expiry_date).toLocaleDateString()}`}
                      </div>
                      {cert.admin_notes && (
                        <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                          Admin Notes: {cert.admin_notes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Seminar Tab */}
      {tab === "seminar" && (
        <div className="space-y-6">
          {/* Available Seminars */}
          <Card>
            <CardHeader>
              <CardTitle>Available Seminars</CardTitle>
              <CardDescription>
                Apply for training seminars to become certified
              </CardDescription>
            </CardHeader>
            <CardContent>
              {seminars.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-lg font-medium mb-2">
                    No seminars available at the moment
                  </p>
                  <p className="text-sm">
                    Please wait for the next seminar to be announced.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {seminars.map((seminar) => {
                    const hasApplied = myApplications.some(
                      (app) => app.seminar_id === seminar.id,
                    );
                    return (
                      <div
                        key={seminar.id}
                        className="border border-gray-200 rounded-lg p-4 space-y-3"
                      >
                        <div>
                          <h4 className="font-semibold text-lg">
                            {seminar.title}
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">
                            {seminar.description}
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium">Date:</span>{" "}
                            {new Date(seminar.date).toLocaleDateString()}
                          </div>
                          <div>
                            <span className="font-medium">Time:</span>{" "}
                            {seminar.start_time} - {seminar.end_time}
                          </div>
                          <div>
                            <span className="font-medium">Location:</span>{" "}
                            {seminar.location}
                          </div>
                          <div>
                            <span className="font-medium">Capacity:</span>{" "}
                            {seminar.capacity}
                          </div>
                        </div>
                        {hasApplied ? (
                          <Button disabled className="w-full">
                            ✓ Applied
                          </Button>
                        ) : (
                          <Button
                            onClick={() => handleApplySeminar(seminar.id)}
                            className="w-full"
                          >
                            Apply for Seminar
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* My Applications */}
          {myApplications.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>My Seminar Applications</CardTitle>
                <CardDescription>
                  Track your seminar applications
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myApplications.map((app: any) => (
                    <div
                      key={app.id}
                      className="border border-gray-200 rounded-lg p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold">
                            {app.seminars?.title || "Seminar"}
                          </h4>
                          <p className="text-sm text-gray-600">
                            Applied:{" "}
                            {new Date(app.applied_at).toLocaleDateString()}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            app.status === "approved"
                              ? "bg-green-100 text-green-700"
                              : app.status === "rejected"
                                ? "bg-red-100 text-red-700"
                                : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
