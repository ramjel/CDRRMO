export type UserStatus = "unverified" | "seminar_applicant" | "cert_pending" | "certified";
export type EventType = "light" | "heavy";
export type ThreatLevel = "critical" | "high" | "medium" | "low";
export type EventStatus = "draft" | "published" | "ongoing" | "completed" | "cancelled";
export type CertificateStatus = "pending" | "approved" | "rejected";
export type DonationType = "cash" | "in_kind";
export type DonationStatus = "pending" | "verified" | "received" | "rejected";
export type SeminarStatus = "upcoming" | "ongoing" | "completed" | "cancelled";
export type ApplicationStatus = "pending" | "approved" | "rejected" | "completed";
export type EventVolunteerStatus = "joined" | "completed" | "cancelled";
export type AchievementType = "certificate" | "award" | "badge";
export type NotificationType = 
  | "event_reminder" 
  | "cert_approved" 
  | "cert_rejected" 
  | "seminar_scheduled" 
  | "donation_received"
  | "event_completed";

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  middle_name?: string;
  date_of_birth: string;
  gender: "Male" | "Female" | "Other";
  phone: string;
  street_address: string;
  barangay: string;
  city: string;
  postal_code: string;
  user_status: UserStatus;
  points: number;
  created_at: string;
  updated_at: string;
}

export interface Certificate {
  id: string;
  user_id: string;
  certificate_type: string;
  issuing_organization: string;
  certificate_file_url: string;
  issue_date: string;
  expiry_date?: string;
  status: CertificateStatus;
  admin_notes?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Seminar {
  id: string;
  title: string;
  description: string;
  date: string;
  start_time: string;
  end_time: string;
  location: string;
  location_lat: number;
  location_lng: number;
  capacity: number;
  status: SeminarStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface SeminarApplication {
  id: string;
  seminar_id: string;
  user_id: string;
  status: ApplicationStatus;
  applied_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  event_type: EventType;
  threat_level: ThreatLevel;
  date: string;
  start_time: string;
  end_time: string;
  location: string;
  location_lat: number;
  location_lng: number;
  volunteer_limit: number;
  requirements?: string;
  status: EventStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface EventVolunteer {
  id: string;
  event_id: string;
  user_id: string;
  status: EventVolunteerStatus;
  certificate_awarded: boolean;
  certificate_url?: string;
  points_earned: number;
  joined_at: string;
  completed_at?: string;
}

export interface Donation {
  id: string;
  donation_type: DonationType;
  donor_name?: string;
  donor_email?: string;
  donor_phone?: string;
  amount?: number;
  gcash_transaction_id?: string;
  items?: DonationItem[];
  dropoff_location?: string;
  dropoff_location_lat?: number;
  dropoff_location_lng?: number;
  dropoff_time?: string;
  status: DonationStatus;
  admin_notes?: string;
  verified_by?: string;
  verified_at?: string;
  tracking_id: string;
  created_at: string;
  updated_at: string;
}

export interface DonationItem {
  category_id: string;
  category_name: string;
  quantity: number;
  description?: string;
}

export interface DonationCategory {
  id: string;
  name: string;
  description?: string;
  priority_level: "high" | "medium" | "low";
  is_active: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  is_read: boolean;
  created_at: string;
  read_at?: string;
}

export interface Achievement {
  id: string;
  user_id: string;
  achievement_type: AchievementType;
  title: string;
  description: string;
  certificate_url?: string;
  event_id?: string;
  awarded_at: string;
  created_at: string;
}

export interface AppSetting {
  key: string;
  value: string;
  updated_at: string;
}







