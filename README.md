# Global Connect Bank - Next.js Application

A modern banking application built with Next.js, TypeScript, Prisma, and PostgreSQL.

## Features

- **Next.js 14** with App Router
- **Server Actions** for all data mutations and calculations
- **PostgreSQL** database with Prisma ORM
- **Type-safe** database queries
- **Authentication** with cookie-based sessions
- **User Dashboard** with account overview, transactions, and cards
- **Wire Transfer** functionality with validation
- **Admin Portal** for user and account management
- **Email Notifications** for all transactions and security events
- **Two-Factor Authentication (2FA)** - Optional TOTP-based 2FA for enhanced security

## Prerequisites

- Node.js 18+
- PostgreSQL database
- npm or yarn

## Setup Instructions

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Set up environment variables:**

   Create a `.env` file in the root directory:

   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/global_connect_bank?schema=public"

   # Email Configuration (Resend) - Optional but recommended
   # Get your API key from https://resend.com
   RESEND_API_KEY="re_your_api_key_here"
   RESEND_FROM_EMAIL="noreply@yourdomain.com"  # Optional, defaults to onboarding@resend.dev
   ```

3. **Set up the database:**

   ```bash
   # Generate Prisma client
   npm run db:generate

   # Push schema to database
   npm run db:push

   # Seed the database with initial data
   npm run db:seed
   ```

4. **Run the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Commands

- `npm run db:generate` - Generate Prisma Client
- `npm run db:push` - Push schema changes to database (development)
- `npm run db:migrate` - Create and run migrations (production)
- `npm run db:studio` - Open Prisma Studio (database GUI)
- `npm run db:seed` - Seed database with initial data

## Default Credentials

**Client User:**

- User ID: `client`
- Password: `pass123`

**Admin User:**

- User ID: `admin`
- Password: `admin123`

## Project Structure

```
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Database seeding script
├── src/
│   ├── app/
│   │   ├── actions/       # Server actions
│   │   │   ├── auth.ts
│   │   │   ├── user.ts
│   │   │   ├── transactions.ts
│   │   │   ├── balance.ts
│   │   │   ├── cards.ts
│   │   │   ├── payees.ts
│   │   │   └── notifications.ts
│   │   ├── dashboard/     # Dashboard pages
│   │   ├── admin/         # Admin pages
│   │   ├── login/         # Login page
│   │   ├── layout.tsx     # Root layout
│   │   └── page.tsx       # Home page
│   ├── components/        # React components
│   ├── lib/
│   │   ├── db.ts          # Prisma client
│   │   ├── auth.ts        # Authentication utilities
│   │   ├── email.ts       # Email notification service (Resend)
│   │   └── two-factor.ts  # 2FA utilities (TOTP)
│   └── types/             # TypeScript types
```

## Server Actions

All server-side logic has been moved to Next.js Server Actions located in `src/app/actions/`:

- **auth.ts** - Login, logout, get current user, 2FA verification
- **user.ts** - User CRUD operations
- **transactions.ts** - Transaction queries and wire transfers
- **balance.ts** - Balance adjustments
- **cards.ts** - Card management
- **payees.ts** - Saved payee management
- **notifications.ts** - Notification handling
- **two-factor.ts** - 2FA enable/disable and verification

## Email Notifications

The application sends automated email notifications for:

### Transaction Notifications

- Wire transfers (with recipient details)
- Balance adjustments (admin credits/debits)
- All completed transactions

### Security Notifications

- Login events
- Logout events
- Card lock/unlock operations
- Password changes (when implemented)

### Configuration

Email notifications use [Resend](https://resend.com), a modern email API service. Configure Resend in your `.env`:

1. **Get your Resend API key:**

   - Sign up at [resend.com](https://resend.com)
   - Create an API key in your dashboard
   - Verify your domain (or use the default `onboarding@resend.dev` for testing)

2. **Add to `.env`:**
   ```env
   RESEND_API_KEY="re_your_api_key_here"
   RESEND_FROM_EMAIL="noreply@yourdomain.com"  # Optional, defaults to onboarding@resend.dev
   ```

If the API key is not configured, emails will be logged to the console instead of being sent.

## Two-Factor Authentication (2FA)

The application includes optional two-factor authentication (2FA) using TOTP (Time-based One-Time Password) standard. Users can enable 2FA from their Settings page to add an extra layer of security to their account.

### Features

- **Optional 2FA**: Users can enable or disable 2FA from Dashboard → Settings
- **TOTP Support**: Works with any TOTP-compatible authenticator app:
  - Google Authenticator
  - Microsoft Authenticator
  - Authy
  - 1Password
  - Any TOTP-compatible app
- **QR Code Setup**: Easy setup via QR code scanning
- **Manual Entry**: Users can manually enter the secret key if needed
- **Secure Enable**: 2FA can only be enabled after verifying a code
- **Secure Disable**: 2FA can only be disabled by verifying with a current code (prevents unauthorized disabling)
- **Login Protection**: When 2FA is enabled, users must provide a verification code after entering their password

### How to Use

1. **Enable 2FA**:

   - Log in to your account
   - Navigate to Dashboard → Settings
   - Click "Enable Two-Factor Authentication"
   - Scan the QR code with your authenticator app (or enter the secret manually)
   - Enter the 6-digit code from your authenticator app to verify and complete setup

2. **Login with 2FA**:

   - Enter your username/email and password
   - If 2FA is enabled, you'll be redirected to a verification page
   - Enter the 6-digit code from your authenticator app
   - Complete login

3. **Disable 2FA**:
   - Navigate to Dashboard → Settings
   - Click "Disable Two-Factor Authentication"
   - Enter your current 6-digit verification code to confirm
   - 2FA will be disabled after successful verification

**Important**: When disabling 2FA, you must verify with a current code from your authenticator app. This prevents unauthorized users from disabling your 2FA protection.

## Database Schema

The application uses PostgreSQL with the following main entities:

- **User** - Users (clients and admins) with 2FA support
- **Account** - Bank accounts
- **DebitCard** - Debit cards
- **Transaction** - Financial transactions
- **SavedPayee** - Saved wire transfer recipients
- **Notification** - User notifications

See `prisma/schema.prisma` for the complete schema definition.

## Migration from React/Vite

This application was migrated from a React + Vite setup to Next.js:

- ✅ React Router → Next.js App Router
- ✅ Context API → Server Actions + Server Components
- ✅ Client-side calculations → Server Actions
- ✅ localStorage → PostgreSQL database
- ✅ Mock data → Database-backed data

## License

© 2024 Bank of America Corporation. All rights reserved.
