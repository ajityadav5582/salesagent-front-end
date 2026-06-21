# Sales Agent Frontend

Next.js 16 + TypeScript + Tailwind CSS v4 + shadcn/ui frontend for the Sales Agent application.

## Features

- **Dual Portal System**: Merchant portal and Admin portal with role-based access
- **Authentication**: Login/Register with JWT tokens stored in `localStorage`
- **Real-time Chat**: SSE-based conversation streaming with fallback-safe message fetching
- **Dashboard**: Analytics with charts using Recharts
- **Order Management**: View and track orders
- **Product Management**: CRUD operations for products
- **Channel Configuration**: WhatsApp, Messenger, Instagram settings
- **Responsive Design**: Mobile-first layout with collapsible sidebar
- **Resilient API Layer**: Uses the backend API when available and falls back to safe local sample data only when an endpoint is unavailable

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Charts**: Recharts
- **Icons**: Lucide React
- **State Management**: React Context for authentication
- **HTTP Client**: Axios
- **Validation**: Client-side form validation for auth, product, order, merchant, and organization flows

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- Running Sales Agent backend on `http://localhost:8080`

### Installation

```bash
# Navigate to frontend directory
cd salesagent-front-end

# Install dependencies
npm install

# Copy local environment example
cp .env.local.example .env.local
```

### Environment Variables

Create `.env.local` in the frontend root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

If `NEXT_PUBLIC_API_URL` is missing, the app defaults to `http://localhost:8080`.

### Run the Backend

From the backend workspace:

```bash
mvn spring-boot:run
```

The backend should be reachable at `http://localhost:8080`.

### Run the Frontend

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build and Start

```bash
npm run typecheck
npm run build
npm start
```

### Lint

```bash
npm run lint
```

## Project Structure

```txt
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (merchant)/
│   │   ├── dashboard/page.tsx
│   │   ├── conversations/page.tsx
│   │   ├── orders/page.tsx
│   │   ├── products/page.tsx
│   │   └── channels/page.tsx
│   ├── (admin)/
│   │   ├── dashboard/page.tsx
│   │   ├── merchants/page.tsx
│   │   └── organizations/page.tsx
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── layout/
│   │   ├── AppSidebar.tsx
│   │   └── PortalLayout.tsx
│   └── ui/
├── contexts/
│   └── AuthContext.tsx
├── hooks/
│   └── use-mobile.ts
├── lib/
│   ├── api.ts
│   └── utils.ts
└── types/
    └── index.ts
```

## Portals

For the complete client onboarding and Meta page integration workflow, see [Client Onboarding and Channel Integration](docs/CLIENT_ONBOARDING_AND_CHANNEL_INTEGRATION.md).

### Merchant Portal (`/merchant/*`)

Available to users with the `MERCHANT` role.

- **Dashboard**: Revenue, orders, conversations, products, recent orders, active conversations, and analytics charts
- **Conversations**: Conversation list, message history, SSE streaming, and message sending
- **Orders**: Order list with search and status tracking
- **Products**: Product catalog with create/update/delete flows
- **Channels**: WhatsApp, Messenger, and Instagram channel configuration

### Admin Portal (`/admin/*`)

Available to users with the `ADMIN` role.

- **Dashboard**: System-wide stats and growth analytics
- **Merchants**: Merchant management with create/update/delete flows
- **Organizations**: Organization management with create/update/delete flows

## Authentication Flow

Authentication is handled in [`AuthContext`](src/contexts/AuthContext.tsx:1).

### Login

[`login()`](src/contexts/AuthContext.tsx:1) sends credentials to:

```txt
POST /api/auth/login
```

The backend returns a JWT and user object. The frontend stores them in `localStorage` and redirects based on role:

- `ADMIN` → `/admin/dashboard`
- `MERCHANT` → `/merchant/dashboard`

### Register

[`register()`](src/contexts/AuthContext.tsx:1) sends registration data to:

```txt
POST /api/auth/register
```

After successful registration, the user is logged in and redirected by role.

### OAuth2 Redirect

[`handleOAuth2Redirect()`](src/contexts/AuthContext.tsx:1) detects the backend OAuth2 redirect token format:

```txt
/oauth2/redirect?token=<jwt>
```

It stores the token and fetches `/api/auth/me` to hydrate the current user.

### Logout

[`logout()`](src/contexts/AuthContext.tsx:1) removes the token and user from `localStorage` and redirects to `/login`.

## Route Protection

[`PortalLayout`](src/components/layout/PortalLayout.tsx:1) protects portal routes.

Behavior:

1. If no token/user exists, redirect to `/login`.
2. If the user role does not match the portal type, redirect to their correct portal dashboard.
3. Otherwise, render the portal layout and page content.

## API Layer

The API client is centralized in [`api.ts`](src/lib/api.ts:1).

### Behavior

- Uses `NEXT_PUBLIC_API_URL` or defaults to `http://localhost:8080`.
- Adds the JWT bearer token automatically when available.
- Retries once after a 401 by refreshing the user from `localStorage`.
- Throws 401/403 errors for auth failures.
- Falls back to local sample data only when the backend endpoint is unavailable.
- Never silently swallows 401/403 responses.

### Fallback Data

Fallback sample data is used for:

- Merchant dashboard
- Merchant conversations
- Merchant conversation messages
- Merchant orders
- Merchant products
- Merchant channels
- Admin dashboard
- Admin merchants
- Admin organizations

This keeps the UI workable during local development if the backend is not running or a specific endpoint is temporarily unavailable.

## Local UI Testing Checklist

Use these flows to verify the frontend is workable:

1. Start the backend:
   ```bash
   cd ../salesagent
   mvn spring-boot:run
   ```
2. Start the frontend:
   ```bash
   cd ../salesagent-front-end
   npm run dev
   ```
3. Open `http://localhost:3000/login`.
4. Register or login as an `ADMIN`.
5. Confirm redirect to `/admin/dashboard`.
6. Open `/admin/organizations` and create an organization.
7. Open `/admin/merchants` and create a merchant.
8. Logout and login as the new `MERCHANT`.
9. Confirm redirect to `/merchant/dashboard`.
10. Test `/merchant/orders`, `/merchant/products`, `/merchant/channels`, and `/merchant/conversations`.
11. Stop the backend and reload pages to confirm fallback data still renders.
12. Run:
   ```bash
   npm run typecheck
   npm run build
   npm run lint
   ```

## Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm start          # Start production server
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript type checking
```

## Contributing

1. Follow the existing code style
2. Use shadcn/ui components for consistency
3. Keep components small and focused
4. Add proper TypeScript types
5. Prefer client-side validation before API calls
6. Keep API calls centralized in `src/lib/api.ts`
7. Do not hardcode backend URLs outside environment configuration
