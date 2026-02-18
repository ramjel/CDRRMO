# CDRRMO Volunteer Portal

A comprehensive web application for the City Disaster Risk Reduction and Management Office (CDRRMO) to manage volunteers, events, and donations.

## Features

### For Volunteers
- ✅ User registration and authentication
- ✅ Browse and join events (filtered by qualification)
- ✅ Apply for seminars to get certified
- ✅ Submit certificates for review
- ✅ View profile and achievements
- ✅ Receive certificates and awards

### For Donors (No Account Required)
- ✅ Cash donations via GCash
- ✅ In-kind donations with drop-off scheduling
- ✅ Donation tracking

### For Administrators
- ✅ Create and manage events
- ✅ Review and approve certificates
- ✅ Create and manage seminars
- ✅ Manage volunteers
- ✅ Verify donations
- ✅ Generate reports

## Tech Stack

- **Frontend**: Next.js 14 (React), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Maps**: Leaflet + OpenStreetMap (Free)
- **Deployment**: Vercel (Free tier)

## Prerequisites

Before you begin, ensure you have:

1. **Node.js** (v18 or higher) installed
2. **npm** or **yarn** package manager
3. **Git** installed
4. Accounts created:
   - [GitHub](https://github.com) (for code hosting)
   - [Supabase](https://supabase.com) (for database)
   - [Vercel](https://vercel.com) (for deployment)

## Setup Instructions

### 1. Clone and Install

```bash
# Install dependencies
npm install
```

### 2. Set Up Supabase

1. Go to [Supabase](https://supabase.com) and create a new project
2. Wait for the project to be set up (takes ~2 minutes)
3. Go to Project Settings → API
4. Copy your:
   - Project URL
   - `anon` public key
   - `service_role` key (keep this secret!)

### 3. Configure Environment Variables

1. Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```

2. Fill in your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

### 4. Set Up Database

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the SQL script from `supabase/migrations/001_initial_schema.sql`
4. This will create all necessary tables

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication pages
│   ├── (volunteer)/       # Volunteer pages
│   ├── (donation)/        # Donation pages
│   ├── (admin)/           # Admin pages
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── layout/           # Layout components
│   └── features/         # Feature-specific components
├── lib/                  # Utility functions
│   └── supabase/         # Supabase client setup
├── types/                # TypeScript type definitions
└── constants/            # App constants
```

## Database Schema

The application uses the following main tables:

- `users` - Volunteer user accounts
- `events` - Disaster response events
- `event_volunteers` - Volunteer-event relationships
- `certificates` - User certificates
- `seminars` - Training seminars
- `seminar_applications` - Seminar applications
- `donations` - Cash and in-kind donations
- `donation_categories` - Donation item categories
- `notifications` - User notifications
- `achievements` - User achievements and awards

## Deployment

### Deploy to Vercel (Free)

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Add environment variables (same as `.env.local`)
6. Click "Deploy"

Your app will be live at `your-project.vercel.app`

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Features in Development

- [ ] Map integration with Leaflet
- [ ] Event browsing with filters
- [ ] Certificate upload and review
- [ ] Seminar application system
- [ ] Admin panel
- [ ] Notification system
- [ ] Achievement system

## Contributing

This is a capstone project. For questions or issues, please contact the development team.

## License

This project is for educational purposes as part of a capstone project.

## Support

For support, email: cdrrmo@city.gov.ph
