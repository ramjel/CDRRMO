"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, CreditCard, Package, Copy, ExternalLink } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import type { DonationCategory } from "@/types/database";

export default function DonatePage() {
  const [donationType, setDonationType] = useState<"cash" | "in_kind" | null>(null);
  const [gcashNumber, setGcashNumber] = useState<string>("09936147411");

  useEffect(() => {
    let cancelled = false;
    async function loadSettings() {
      const { data, error } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", "gcash_number")
        .maybeSingle();
      if (!cancelled && !error && data?.value) setGcashNumber(data.value);
    }
    loadSettings();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Support Our Community
          </h1>
          <p className="text-xl text-gray-600">
            Your donations help us provide immediate assistance to disaster victims
          </p>
        </div>

        {!donationType ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setDonationType("cash")}>
              <CardHeader>
                <CreditCard className="h-12 w-12 text-blue-600 mb-4" />
                <CardTitle>Cash Donation (GCash Only)</CardTitle>
                <CardDescription>
                  Donate money via GCash to support relief operations. Cash donations are accepted exclusively through GCash.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">Donate via GCash</Button>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setDonationType("in_kind")}>
              <CardHeader>
                <Package className="h-12 w-12 text-green-600 mb-4" />
                <CardTitle>In-Kind Donation</CardTitle>
                <CardDescription>
                  Donate physical items like food, water, clothing, and supplies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">Donate Items</Button>
              </CardContent>
            </Card>
          </div>
        ) : donationType === "cash" ? (
          <CashDonationForm
            onBack={() => setDonationType(null)}
            onSuccess={() => setDonationType(null)}
            gcashNumber={gcashNumber}
          />
        ) : (
          <InKindDonationForm onBack={() => setDonationType(null)} />
        )}

        <div className="mt-12 text-center">
          <p className="text-gray-600 mb-4">
            Want to volunteer instead?{" "}
            <Link href="/register" className="text-blue-600 hover:underline font-medium">
              Register as a volunteer
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function CashDonationForm({
  onBack,
  onSuccess,
  gcashNumber,
}: {
  onBack: () => void;
  onSuccess: () => void;
  gcashNumber: string;
}) {
  const [formData, setFormData] = useState({
    amount: "",
    donorName: "",
    donorEmail: "",
    donorPhone: "",
    transactionId: "",
  });
  const [step, setStep] = useState(1);
  const [trackingId, setTrackingId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const amountNumber = useMemo(() => {
    const n = parseFloat(formData.amount);
    return Number.isFinite(n) ? n : 0;
  }, [formData.amount]);

  // Generate GCash deep link for mobile payment
  const getGCashDeepLinks = () => {
    // Format phone number (remove spaces, ensure it starts with 0)
    let phone = gcashNumber.trim().replace(/[\s-]/g, "");
    // Remove +63 and ensure it starts with 0
    phone = phone.replace("+63", "");
    if (!phone.startsWith("0")) {
      phone = "0" + phone;
    }
    
    const amount = amountNumber.toFixed(2);
    const encodedPhone = encodeURIComponent(phone);
    const encodedAmount = encodeURIComponent(amount);
    
    // Try multiple deep link formats for compatibility
    // Based on common GCash deep link patterns
    return {
      // Format 1: Most common format
      primary: `gcash://send?phone=${encodedPhone}&amount=${encodedAmount}`,
      // Format 2: Alternative parameter names
      alternative1: `gcash://send?number=${encodedPhone}&amount=${encodedAmount}`,
      // Format 3: Different action
      alternative2: `gcash://pay?phone=${encodedPhone}&amount=${encodedAmount}`,
      // Format 4: Android intent (for Android devices)
      android: `intent://send?phone=${encodedPhone}&amount=${encodedAmount}#Intent;scheme=gcash;package=com.globe.gcash.android;end`,
      // Format 5: Simple format without amount (GCash will prompt)
      simple: `gcash://send?phone=${encodedPhone}`,
    };
  };

  // Copy GCash number to clipboard
  const copyGCashNumber = async () => {
    try {
      await navigator.clipboard.writeText(gcashNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = gcashNumber;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Open GCash app with proper deep link handling
  const handlePayWithGCash = () => {
    const links = getGCashDeepLinks();
    const userAgent = navigator.userAgent.toLowerCase();
    const isAndroid = userAgent.indexOf("android") > -1;
    
    // Choose the best deep link based on platform
    let deepLink = isAndroid ? links.android : links.primary;
    
    // Method 1: Use window.location.replace (most reliable for mobile apps)
    // This immediately replaces the current page, which helps with app detection
    try {
      window.location.replace(deepLink);
    } catch (e) {
      // Method 2: Fallback to direct href assignment
      try {
        window.location.href = deepLink;
      } catch (e2) {
        // Method 3: Try alternative format
        window.location.href = links.alternative1;
      }
    }
    
    // Method 4: Also try creating a link element and clicking it
    // This works better on some mobile browsers (especially iOS)
    setTimeout(() => {
      try {
        const link = document.createElement('a');
        link.href = links.primary;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        setTimeout(() => document.body.removeChild(link), 100);
      } catch (e) {
        // Ignore errors
      }
    }, 100);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (step === 1) {
      // Validate amount
      const amount = parseFloat(formData.amount);
      if (!amount || amount <= 0) {
        setError("Please enter a valid donation amount.");
        return;
      }

      setIsSubmitting(true);
      try {
        // Generate tracking ID
        const id = `CDRRMO-${Date.now()}-${Math.random().toString(36).slice(2, 11).toUpperCase()}`;
        
        // Save initial donation record (without transaction ID yet)
        const { error: insertError } = await supabase.from("donations").insert({
          donation_type: "cash",
          amount: amount,
          donor_name: formData.donorName || null,
          donor_email: formData.donorEmail || null,
          donor_phone: formData.donorPhone || null,
          tracking_id: id,
          status: "pending",
        });

        if (insertError) throw insertError;

        setTrackingId(id);
        setStep(2);
      } catch (err: any) {
        setError(err.message || "Failed to submit donation. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Step 2: Submit transaction ID
      if (!formData.transactionId.trim()) {
        setError("Please enter your GCash transaction ID.");
        return;
      }

      setIsSubmitting(true);
      try {
        // Update donation with transaction ID
        const { error: updateError } = await supabase
          .from("donations")
          .update({
            gcash_transaction_id: formData.transactionId.trim(),
          })
          .eq("tracking_id", trackingId);

        if (updateError) throw updateError;

        // Show success and reset
        alert("Thank you! Your donation has been submitted. Our team will verify your transaction.");
        setFormData({ amount: "", donorName: "", donorEmail: "", donorPhone: "", transactionId: "" });
        setStep(1);
        setTrackingId("");
        onSuccess();
      } catch (err: any) {
        setError(err.message || "Failed to submit transaction ID. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    }
  }

  if (step === 2) {
    return (
      <Card>
        <CardHeader className="text-center">
          <Heart className="h-16 w-16 text-red-600 mx-auto mb-4" />
          <CardTitle className="text-2xl">Thank You for Your Donation!</CardTitle>
          <CardDescription>
            Your donation has been recorded. Please complete your GCash payment.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">Tracking ID:</p>
            <p className="text-lg font-mono font-semibold">{trackingId}</p>
          </div>
          <div className="text-center space-y-4">
            <div className="bg-gradient-to-br from-blue-50 to-green-50 p-6 rounded-lg border-2 border-blue-200">
              <p className="text-2xl font-bold text-gray-900 mb-2">Pay with GCash</p>
              <p className="text-sm text-gray-600 mb-4">
                Click the button below to open GCash and complete your payment
              </p>
              
              <div className="bg-white p-4 rounded-lg mb-4 border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">GCash Number:</p>
                <div className="flex items-center justify-center gap-2">
                  <p className="text-xl font-mono font-semibold text-gray-900">{gcashNumber}</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={copyGCashNumber}
                    className="h-8 px-3"
                  >
                    {copied ? (
                      <>
                        <span className="text-green-600">✓ Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-1" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg mb-4 border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Amount to Send:</p>
                <p className="text-3xl font-bold text-green-600">
                  ₱{amountNumber.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>

              <Button
                type="button"
                onClick={handlePayWithGCash}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg font-semibold"
                size="lg"
              >
                <ExternalLink className="h-5 w-5 mr-2" />
                Open GCash to Pay
              </Button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
              <p className="text-sm font-semibold text-blue-900 mb-2">
                Payment Instructions:
              </p>
              <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
                <li>Click "Open GCash to Pay" button above (or manually open GCash app)</li>
                <li>In GCash, tap "Send Money"</li>
                <li>Enter the GCash number: <strong className="font-mono">{gcashNumber}</strong></li>
                <li>Enter the amount: <strong>₱{amountNumber.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></li>
                <li>Add a note: <strong>"CDRRMO Donation - {trackingId}"</strong> (optional but recommended)</li>
                <li>Complete the payment</li>
                <li>Copy the Transaction ID from GCash and enter it below</li>
              </ol>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-xs text-yellow-800">
                <strong>Note:</strong> If the GCash app doesn't open automatically, please manually open the GCash app and send money to the number shown above.
              </p>
            </div>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>Important:</strong> After completing your GCash payment, please enter your
              Transaction ID in the form below. Our team will verify your donation.
            </p>
          </div>
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                GCash Transaction ID
              </label>
              <input
                type="text"
                className="flex h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2"
                placeholder="Enter your GCash transaction ID"
                value={formData.transactionId}
                onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit Transaction ID"}
            </Button>
          </form>
          <Button variant="outline" onClick={onBack} className="w-full">
            Back to Donation Options
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cash Donation via GCash</CardTitle>
        <CardDescription>
          Your contribution helps us provide immediate assistance to disaster victims. Cash donations are accepted exclusively through GCash.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Donation Amount (PHP) *
            </label>
            <input
              type="number"
              min="1"
              step="0.01"
              className="flex h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Name (Optional)
              </label>
              <input
                type="text"
                className="flex h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2"
                value={formData.donorName}
                onChange={(e) => setFormData({ ...formData, donorName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email (Optional)
              </label>
              <input
                type="email"
                className="flex h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2"
                value={formData.donorEmail}
                onChange={(e) => setFormData({ ...formData, donorEmail: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number (Optional)
            </label>
            <input
              type="tel"
              className="flex h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2"
              placeholder="09XXXXXXXXX"
              value={formData.donorPhone}
              onChange={(e) => setFormData({ ...formData, donorPhone: e.target.value })}
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> Cash donations are accepted exclusively through GCash. Please ensure you have a GCash account before proceeding.
            </p>
          </div>

          <div className="flex gap-4">
            <Button type="button" variant="outline" onClick={onBack} className="flex-1" disabled={isSubmitting}>
              Back
            </Button>
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? "Processing..." : "Continue to Payment"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function InKindDonationForm({ onBack }: { onBack: () => void }) {
  const [formData, setFormData] = useState({
    items: [{ category: "", quantity: "", description: "" }],
    donorName: "",
    donorEmail: "",
    donorPhone: "",
    dropoffLocation: "",
    dropoffTime: "",
  });
  const [trackingId, setTrackingId] = useState("");
  const [categories, setCategories] = useState<DonationCategory[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCategories() {
      const { data, error } = await supabase
        .from("donation_categories")
        .select("*")
        .eq("is_active", true)
        .order("priority_level", { ascending: false });

      if (!error && data) {
        setCategories(data);
      }
    }
    loadCategories();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    // Validate items
    const validItems = formData.items.filter(
      (item) => item.category && item.quantity && parseInt(item.quantity) > 0
    );

    if (validItems.length === 0) {
      setError("Please add at least one donation item with category and quantity.");
      return;
    }

    if (!formData.dropoffLocation.trim()) {
      setError("Please provide a drop-off location.");
      return;
    }

    if (!formData.dropoffTime) {
      setError("Please select a preferred drop-off date and time.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Generate tracking ID
      const id = `CDRRMO-${Date.now()}-${Math.random().toString(36).slice(2, 11).toUpperCase()}`;

      // Format items for database
      const itemsData = validItems.map((item) => {
        const category = categories.find((c) => c.id === item.category);
        return {
          category_id: item.category,
          category_name: category?.name || item.category,
          quantity: parseInt(item.quantity),
          description: item.description || null,
        };
      });

      // Parse dropoff time
      const dropoffDateTime = new Date(formData.dropoffTime);

      // Save donation record
      const { error: insertError } = await supabase.from("donations").insert({
        donation_type: "in_kind",
        donor_name: formData.donorName || null,
        donor_email: formData.donorEmail || null,
        donor_phone: formData.donorPhone || null,
        items: itemsData,
        dropoff_location: formData.dropoffLocation,
        dropoff_time: dropoffDateTime.toISOString(),
        tracking_id: id,
        status: "pending",
      });

      if (insertError) throw insertError;

      setTrackingId(id);
    } catch (err: any) {
      setError(err.message || "Failed to submit donation. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (trackingId) {
    return (
      <Card>
        <CardHeader className="text-center">
          <Heart className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <CardTitle className="text-2xl">Thank You for Your Donation!</CardTitle>
          <CardDescription>
            Your in-kind donation has been recorded. Please bring your items to the drop-off location.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">Tracking ID:</p>
            <p className="text-lg font-mono font-semibold">{trackingId}</p>
            <p className="text-sm text-gray-600 mt-2">
              Please save this tracking ID for reference.
            </p>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Drop-off Details:</strong>
            </p>
            <p className="text-sm text-blue-800 mt-2">
              Location: {formData.dropoffLocation || "CDRRMO Office, City Hall Complex"}
            </p>
            <p className="text-sm text-blue-800">
              Scheduled Time: {formData.dropoffTime || "To be confirmed"}
            </p>
          </div>
          <Button variant="outline" onClick={onBack} className="w-full">
            Back to Donation Options
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>In-Kind Donation</CardTitle>
        <CardDescription>
          Donate physical items to help disaster victims
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Donation Items *
            </label>
            <div className="space-y-3">
              {formData.items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-2">
                  <select
                    className="col-span-4 flex h-11 rounded-lg border border-gray-300 bg-white px-4 py-2"
                    value={item.category}
                    onChange={(e) => {
                      const newItems = [...formData.items];
                      newItems[index].category = e.target.value;
                      setFormData({ ...formData, items: newItems });
                    }}
                    required
                  >
                    <option value="">Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    className="col-span-3 flex h-11 rounded-lg border border-gray-300 bg-white px-4 py-2"
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => {
                      const newItems = [...formData.items];
                      newItems[index].quantity = e.target.value;
                      setFormData({ ...formData, items: newItems });
                    }}
                    required
                  />
                  <input
                    type="text"
                    className="col-span-5 flex h-11 rounded-lg border border-gray-300 bg-white px-4 py-2"
                    placeholder="Description (optional)"
                    value={item.description}
                    onChange={(e) => {
                      const newItems = [...formData.items];
                      newItems[index].description = e.target.value;
                      setFormData({ ...formData, items: newItems });
                    }}
                  />
                </div>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setFormData({
                  ...formData,
                  items: [...formData.items, { category: "", quantity: "", description: "" }],
                })
              }
              className="mt-2"
            >
              Add Another Item
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Name (Optional)
              </label>
              <input
                type="text"
                className="flex h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2"
                value={formData.donorName}
                onChange={(e) => setFormData({ ...formData, donorName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email (Optional)
              </label>
              <input
                type="email"
                className="flex h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2"
                value={formData.donorEmail}
                onChange={(e) => setFormData({ ...formData, donorEmail: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number (Optional)
            </label>
            <input
              type="tel"
              className="flex h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2"
              placeholder="09XXXXXXXXX"
              value={formData.donorPhone}
              onChange={(e) => setFormData({ ...formData, donorPhone: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Drop-off Location *
            </label>
            <input
              type="text"
              className="flex h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2"
              placeholder="CDRRMO Office, City Hall Complex"
              value={formData.dropoffLocation}
              onChange={(e) => setFormData({ ...formData, dropoffLocation: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Preferred Drop-off Date & Time *
            </label>
            <input
              type="datetime-local"
              className="flex h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2"
              value={formData.dropoffTime}
              onChange={(e) => setFormData({ ...formData, dropoffTime: e.target.value })}
              required
            />
          </div>

          <div className="flex gap-4">
            <Button type="button" variant="outline" onClick={onBack} className="flex-1" disabled={isSubmitting}>
              Back
            </Button>
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit Donation"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}





