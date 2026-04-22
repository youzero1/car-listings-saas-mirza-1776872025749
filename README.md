# Car Listings SaaS MVP

A full-featured car listings marketplace built with Next.js 14, Supabase, and Tailwind CSS.

## Features

- **Authentication** — Sign up and log in via Supabase Auth (email/password)
- **Car Listings** — Create, view, edit, and delete car listings
- **Photo Support** — Paste any image URL (Cloudinary, Imgur, etc.) for listing photos
- **Search** — Keyword search by make or model (debounced)
- **Ownership** — Only listing owners can edit or delete their own listings
- **Responsive** — Mobile-first design with Tailwind CSS

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript
- **Styling:** Tailwind CSS
- **Database & Auth:** Supabase (PostgreSQL + Auth)
- **Deployment:** Docker (standalone Next.js)

## Getting Started

### 1. Clone the repository

```bash
git clone <repo-url>
cd car-listings-saas
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase/migrations/001_initial_schema.sql`
3. This creates the `listings` table and sets up RLS policies

### 4. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Find these in your Supabase project under **Settings → API**.

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Database Schema

```sql
-- Provided by Supabase Auth (managed)
table auth.users (
  id UUID PRIMARY KEY,
  email TEXT,
  ...
)

-- Our custom table
table listings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  price NUMERIC(12,2) NOT NULL,
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
)
```

## Row Level Security

The app uses Supabase RLS to enforce ownership:

| Operation | Who can do it |
|-----------|---------------|
| SELECT    | Everyone (anon + authenticated) |
| INSERT    | Authenticated users (own rows only) |
| UPDATE    | Listing owner only |
| DELETE    | Listing owner only |

## Photo Uploads

This MVP uses **direct URL input** for photos. To use your own image:

1. Upload to [Cloudinary](https://cloudinary.com) (free tier available)
2. Upload to [Imgur](https://imgur.com)
3. Use any publicly accessible image URL

Paste the direct image URL into the listing form.

## Deployment

### Docker

```bash
docker build \
  --build-arg NEXT_PUBLIC_SUPABASE_URL=your-url \
  --build-arg NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key \
  -t car-listings .

docker run -p 3000:3000 car-listings
```

### Coolify / Render / Railway

Set these environment variables as **build-time** variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

> **Important:** These must be available at **build time** (not just runtime) because Next.js inlines `NEXT_PUBLIC_*` variables during `next build`.

## Flow Testing Checklist

- [ ] Sign up with email/password
- [ ] Receive confirmation email and verify
- [ ] Log in
- [ ] Create a new car listing
- [ ] Search listings by make/model
- [ ] View listing detail page
- [ ] Edit your own listing
- [ ] Delete your own listing
- [ ] Verify you cannot edit/delete others' listings
- [ ] Sign out
