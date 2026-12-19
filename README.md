# YATRIK – Explore India, Your Way

> *"Discover India, One Journey at a Time."*

YATRIK is a full-stack India travel discovery, adventure booking, accommodation, self-drive vehicle rental, and AI-powered trip planning platform built with **Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, Lucide React, Recharts, Zod, Jose (JWT), and Mongoose**.

## Highlights

- **26+ Curated Indian Destinations** across North, South, East, Central, and West India (including Hidden Gems like Orchha, Pachmarhi, Gokarna, Wayanad, Omkareshwar, and Cherrapunji).
- **10 Certified Adventure Activities** (Paragliding, River Rafting, Trekking, Scuba Diving, Bungee Jumping, Camping, Skiing, Ziplining, Wildlife Safari, Boating).
- **Travel Packages** (Weekend Getaways, Couple Packages, Family Trips, Group Adventures, Budget Trips, Luxury Holidays) with day-wise itineraries.
- **Accommodations** (Hostels, Hotels, Homestays, Resorts, Camps, Guest Houses) with amenities, room options & live availability.
- **Vehicle Rentals** (Bikes, Scooters, Cars, SUVs, Royal Enfield, Electric Scooters).
- **Complete Booking Flow** with add-on bundling (stays & rental vehicles), authoritative server-side INR pricing, GST calculation, and **Razorpay test-mode verification**.
- **AI Trip Planner** generating custom day-wise itineraries, recommended stays/adventures, transport advice, and budget breakdowns. Works immediately using YATRIK's Smart Engine and upgrades with `GEMINI_API_KEY` or `OPENAI_API_KEY`.
- **Secure Authentication & RBAC** using salted `scrypt` password hashing and HTTP-only JWT cookies.
- **Admin Console** with Recharts revenue analytics, full catalog CRUD (destinations, adventures, packages, stays, rentals), booking status management, users, reviews, and contact inbox.

## Database Setup (Zero-Config + MongoDB Ready)

- **Local Development (Out of the Box)**: Runs immediately with zero external DB setup using a persistent JSON repository in `./data/yatrik-db.json`, auto-seeded on first request.
- **Production MongoDB**: Set `MONGODB_URI` in `.env.local` and run `pnpm seed` to populate Mongoose collections (`User`, `Destination`, `Adventure`, `Package`, `Accommodation`, `Vehicle`, `Booking`, `Review`, `WishlistItem`, `ContactMessage`, `TripPlan`).

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Traveller | `aarav@yatrik.in` | `Travel@123` |
| Admin | `admin@yatrik.in` | `Admin@123` |

## Getting Started

```bash
pnpm install
cp .env.example .env.local   # optional for MongoDB / Razorpay / Gemini / Google Maps
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build & Typecheck

```bash
pnpm typecheck
pnpm build
```
