# AI Agent Setup Guide

> **For coding agents assisting non-technical users.** Read this file, then `README.md`, `AGENTS.md`, `.env.example`, `src/site.config.ts`, `src/db/schema.ts` and `src/middleware.ts`.

This document provides step-by-step instructions for AI coding agents helping a non-technical forum member set up their own private copy of this EO forum website.

## Overview

The user wants a **private members-only website** for their EO forum. The site uses:

- **Next.js** (App Router) + TypeScript + Tailwind CSS
- **Clerk** for authentication (email sign-in)
- **Neon** for PostgreSQL database
- **Vercel** for hosting + Blob storage
- **Google Places API** (optional) for address autocomplete

## Setup Steps (Do This In Order)

### 1. Prerequisites Check

Verify the user's environment:
```bash
node --version    # Must be 20+
git --version     # Must be installed
```

If Node.js is missing, guide them to https://nodejs.org (LTS version).

### 2. Confirm Repository Setup

The code should be in a **private** GitHub repository. If not:
```bash
gh repo create <name> --private
# or guide them through GitHub web UI
```

### 3. Install Dependencies and Build Check

```bash
npm install
npm run build
```

The build will fail if `DATABASE_URL` is missing, but `npm install` should succeed.

### 4. Gather User Information

Ask the user for these values (one at a time, explain what each is for):

| Value | Example | Used For |
|-------|---------|----------|
| Forum name | "The Trailblazers" | Site branding |
| Chapter name | "EO Denver" | Footer, metadata |
| Domain | "ourforumname.com" or "none yet" | Vercel deployment |
| Admin email | "admin@example.com" | Site admin access |
| Moderator email | "mod@example.com" | Meeting prep, agendas |
| Treasurer email | "treasurer@example.com" | Ledger access |
| Treasurer name | "Alex Smith" | Display on treasurer page |
| Retreat coordinator name | "Sam Wilson" | Display on retreat page |
| Member emails (comma-separated) | "a@x.com,b@x.com,c@x.com" | Allowlist |

Create `.env.local` with the non-secret values:
```bash
NEXT_PUBLIC_FORUM_NAME="The Trailblazers"
NEXT_PUBLIC_CHAPTER_NAME="EO Denver"
NEXT_PUBLIC_SITE_DOMAIN="ourforumname.com"
NEXT_PUBLIC_ADMIN_EMAIL="admin@example.com"
NEXT_PUBLIC_MODERATOR_EMAIL="mod@example.com"
NEXT_PUBLIC_TREASURER_EMAIL="treasurer@example.com"
NEXT_PUBLIC_TREASURER_NAME="Alex Smith"
NEXT_PUBLIC_RETREAT_COORDINATOR_NAME="Sam Wilson"
NEXT_PUBLIC_CONSTITUTION_TITLE="2026-27 Constitution"
NEXT_PUBLIC_CONSTITUTION_VERSION="1"
ALLOWED_MEMBER_EMAILS="admin@example.com,mod@example.com,treasurer@example.com,member1@example.com"
```

### 5. Database Setup (Neon)

Walk the user through:

1. Go to https://neon.tech and sign up
2. Create a project (any name, pick the nearest region)
3. Click "Connect" on the project dashboard
4. Copy the connection string (starts with `postgresql://`)

Add to `.env.local`:
```
DATABASE_URL="postgresql://..."
```

Then create the tables:
```bash
npm run db:push
```

**Optional seed data:**
```bash
# Edit scripts/seed.ts first to customize members
npx tsx scripts/seed.ts
```

### 6. Authentication Setup (Clerk)

Walk the user through:

1. Go to https://clerk.com and sign up
2. Create an application
3. Enable "Email" sign-in (Google optional)
4. Copy API keys from "API Keys" page

Add to `.env.local`:
```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
NEXT_PUBLIC_CLERK_SIGN_UP_URL="/sign-up"
```

**Recommended Clerk settings:**
- **Restrictions**: Enable Allowlist or set sign-ups to Restricted
- **Production**: For the real site, create a Production instance and follow DNS setup

### 7. Seed Secret

Generate a random string for the seed endpoint:
```bash
SEED_SECRET=$(openssl rand -base64 32)
echo "SEED_SECRET=$SEED_SECRET" >> .env.local
```

### 8. Local Development Test

```bash
npm run dev
```

Have the user sign in at http://localhost:3000 with the admin email to verify it works.

### 9. Deploy to Vercel

Options:
- **Vercel CLI**: `npm i -g vercel && vercel login && vercel`
- **Vercel Dashboard**: Connect GitHub repo at https://vercel.com

For CLI deployment:
```bash
vercel env add DATABASE_URL production
vercel env add CLERK_SECRET_KEY production
# ... add all env vars from .env.local
vercel --prod
```

### 10. File Uploads (Vercel Blob)

In Vercel dashboard:
1. Project → Storage → Create → Blob
2. Connect it to the project
3. Redeploy: Deployments → ... → Redeploy

### 11. Domain Setup

If the user has a domain:
1. Vercel → Settings → Domains → Add
2. Add DNS records at their registrar (A or CNAME, Vercel shows instructions)
3. If using Clerk Production, also add Clerk's DNS records

### 12. Google Places API (OPTIONAL)

**Ask the user first**: "Do you want address suggestions while typing event locations? It needs a Google Cloud account with billing. Most forums can skip it."

If yes:
1. Go to https://console.cloud.google.com
2. Create a project, enable billing
3. APIs & Services → Library → Enable "Places API (New)"
4. Credentials → Create API key → Restrict to Places API
5. Add `GOOGLE_PLACES_API_KEY` to Vercel environment variables

### 13. Seed Admin on Production

```bash
curl -X POST https://YOUR-DOMAIN/api/seed -H "Authorization: Bearer YOUR_SEED_SECRET"
```

### 14. Invite Members

For each member:
1. Ensure their email is in `ALLOWED_MEMBER_EMAILS` (redeploy after changes)
2. In Clerk dashboard: Users → Invitations → Invite → enter email

### 15. Customize Content

Help the user edit:
- `src/app/(dashboard)/constitution/page.tsx` - Constitution summary
- `src/app/(dashboard)/treasurer/page.tsx` - Fine amounts
- `scripts/seed.ts` - Fine schedule, categories
- `public/` - Favicons, logos

## Security Reminders

**Never commit secrets.** Check before every commit:
```bash
git status
git diff --cached
# Ensure no .env files, no DATABASE_URL, no keys
```

**Keep the repo private.**

**`.env.local` is gitignored** - secrets belong there locally, and in Vercel's Environment Variables for production.

## Common Issues

### "Unauthorized" error on sign-in
- Check `ALLOWED_MEMBER_EMAILS` includes the user's email (case-insensitive)
- Redeploy after changing environment variables

### "Database connection failed"
- Verify `DATABASE_URL` is correct
- Check Neon project is not paused (free tier sleeps after inactivity)

### "Missing NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"
- Add all Clerk keys to both `.env.local` and Vercel environment variables

### Build errors after schema changes
- Run `npm run db:push` to sync schema changes to the database

## Feature Overview

The site includes:

| Page | Purpose |
|------|---------|
| `/` | Dashboard: next meeting, goals, prep checklist |
| `/calendar` | Calendar with RSVP and .ics downloads |
| `/five-percent` | Monthly 5% reflection form |
| `/deep-dive` | Deep Dive schedule, worksheets, coaching planning |
| `/agenda` | Customizable meeting agenda |
| `/timer` | Meeting timer with section tracking |
| `/goals` | Member goals (1/6/12 month) |
| `/parking-lot` | Topics with EQ/IQ tags |
| `/round-table` | Discussion items |
| `/members`, `/bios`, `/birthdays` | Member directory |
| `/lifeline` | Member lifelines |
| `/retreat` | Retreat planning |
| `/treasurer` | Dues, fines, ledger |
| `/constitution` | Constitution summary + signatures |
| `/library` | Documents, agenda uploads |
| `/bugs` | Bug report submission |

## Final Checklist

Before the user starts using the site:

- [ ] Repository is **private**
- [ ] All environment variables set in Vercel
- [ ] Database tables created (`npm run db:push`)
- [ ] Blob storage connected
- [ ] Domain configured (or using `.vercel.app`)
- [ ] Clerk Production instance for real usage
- [ ] Admin can sign in
- [ ] Admin profile completed
- [ ] At least one test event created
- [ ] Constitution page customized
- [ ] Members invited via Clerk
