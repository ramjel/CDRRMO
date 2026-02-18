-- Add indexes for common queries to improve performance

-- Donations indexes
CREATE INDEX IF NOT EXISTS idx_donations_created_at ON donations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_donations_status_created_at ON donations(status, created_at DESC);

-- Events indexes
CREATE INDEX IF NOT EXISTS idx_events_created_at ON events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_status_date ON events(status, date);

-- Seminar applications indexes
CREATE INDEX IF NOT EXISTS idx_seminar_applications_status ON seminar_applications(status);
CREATE INDEX IF NOT EXISTS idx_seminar_applications_user_id ON seminar_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_seminar_applications_seminar_id ON seminar_applications(seminar_id);

-- Event volunteers indexes
CREATE INDEX IF NOT EXISTS idx_event_volunteers_status ON event_volunteers(status);
CREATE INDEX IF NOT EXISTS idx_event_volunteers_user_status ON event_volunteers(user_id, status);

-- Certificates indexes
CREATE INDEX IF NOT EXISTS idx_certificates_user_status ON certificates(user_id, status);
CREATE INDEX IF NOT EXISTS idx_certificates_status_created ON certificates(status, created_at DESC);

-- Notifications indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

