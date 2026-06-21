# Client Onboarding and Page Integration Guide

This document explains the complete front-end flow for adding a client and how that client integrates their Meta page/channel with Sales Agent.

In this application, **client** means the merchant organization that owns the business data, users, channels, products, orders, and conversations. The front end uses two portals:

- **Admin portal**: used by the platform owner to create organizations and merchant users.
- **Merchant portal**: used by the client to log in, manage channels, and receive customer conversations.

## 1. Roles and portals

| Role | Portal | Purpose |
|---|---|---|
| `ADMIN` | `/admin/*` | Create organizations, create merchant users, manage platform data. |
| `MERCHANT` | `/merchant/*` | Client login, manage channels, conversations, orders, and products. |

The portal routing is implemented in [`PortalLayout`](salesagent-front-end/src/components/layout/PortalLayout.tsx:14) and the sidebar navigation is defined in [`AppSidebar`](salesagent-front-end/src/components/layout/AppSidebar.tsx:30).

## 2. Prerequisites

Before onboarding a client, make sure these are ready:

1. Backend is running on `http://localhost:8080`.
2. Frontend is running on `http://localhost:3000`.
3. Frontend environment has:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8080
   ```

4. You have an admin account that can access `/admin/*`.
5. The client has a Meta/Facebook Page, WhatsApp Business number, or Instagram Business account depending on the channel you want to connect.
6. For real Meta OAuth/webhook integration, configure the backend Meta properties described in [Meta configuration](#7-meta-configuration).

## 3. Add a client from the front end

### 3.1 Log in as admin

Open:

```txt
http://localhost:3000/login
```

Sign in with an admin account. After login, the frontend stores the JWT and user in `localStorage` and redirects admin users to:

```txt
/admin/dashboard
```

Authentication is handled in [`AuthContext`](salesagent-front-end/src/contexts/AuthContext.tsx:32), and the login page redirects based on role in [`LoginPage`](salesagent-front-end/src/app/login/page.tsx:21).

### 3.2 Create the client organization

Go to:

```txt
/admin/organizations
```

Click **Add Organization**.

Fill in:

| Field | Description |
|---|---|
| Organization Name | Client/company name. |
| PAN Number | Unique business/PAN identifier. The backend rejects duplicate PAN numbers. |

The frontend sends:

```http
POST /api/admin/organizations
Content-Type: application/json

{
  "name": "Himalayan Traders",
  "panNumber": "123456789"
}
```

Backend implementation: [`AdminController.createOrganization()`](salesagent/src/main/java/com/salesagent/backend/controller/AdminController.java:197).

The response contains the new organization ID. This ID is the client's tenant ID and is used when creating the merchant user.

### 3.3 Create the client merchant user

Go to:

```txt
/admin/merchants
```

Click **Add Merchant**.

Fill in:

| Field | Description |
|---|---|
| Full Name | Client contact/user name. |
| Email | Client login email. Must be unique. |
| Password | Initial password. |
| Role | Select `Merchant`. |
| Organization | Select the organization created in step 3.2. |

The frontend sends:

```http
POST /api/admin/merchants
Content-Type: application/json

{
  "name": "Aarav Sharma",
  "email": "aarav@himalayantraders.com",
  "password": "temporaryPassword123",
  "role": "merchant",
  "organizationId": 1
}
```

Backend implementation: [`AdminController.createMerchant()`](salesagent/src/main/java/com/salesagent/backend/controller/AdminController.java:80).

Important:

- `role=merchant` maps to the backend `MERCHANT` role.
- `organizationId` links the user to the client organization.
- The generated JWT contains `organization_id`, which is used for tenant isolation.

### 3.4 Give the client login credentials

Send the client:

```txt
Frontend URL: http://localhost:3000/login
Email: aarav@himalayantraders.com
Password: temporaryPassword123
```

Ask the client to change the password after first login if your production flow supports password reset.

### 3.5 Client login

The client opens:

```txt
http://localhost:3000/login
```

After successful login, the frontend redirects the merchant to:

```txt
/merchant/dashboard
```

The frontend API client automatically attaches the token to requests:

```ts
Authorization: Bearer <JWT>
```

This is implemented in [`api.ts`](salesagent-front-end/src/lib/api.ts:31).

## 4. Client integration overview

After the client logs in, they integrate their communication page/channel from:

```txt
/merchant/channels
```

The channel page is implemented in [`ChannelsPage`](salesagent-front-end/src/app/merchant/channels/page.tsx:79).

Supported channel types:

| Channel type | UI name | Backend enum | Notes |
|---|---|---|---|
| WhatsApp | WhatsApp | `WHATSAPP` | Channel ID should be the Meta/WhatsApp phone number ID or business channel ID. |
| Messenger | Messenger | `MESSENGER` | Channel ID should be the Facebook Page ID. |
| Instagram | Instagram | `INSTAGRAM` | Data model supports it; outbound implementation is still limited. |

The UI shows one card per channel. Each card displays:

- Status: `Active`, `Inactive`, or `Unconnected`.
- Channel ID.
- Connect via Meta button.
- Disconnect Channel button after connection.
- Active/inactive toggle after connection.

## 5. How the client connects a page/channel

### 5.1 Recommended production flow

For a production Meta integration, the client flow should be:

1. Client logs in as `MERCHANT`.
2. Client opens `/merchant/channels`.
3. Client clicks **Connect via Meta** for the desired channel.
4. Frontend calls the backend to get a Meta authorization URL.
5. Frontend redirects the client to Meta OAuth.
6. Client approves permissions in Meta.
7. Meta redirects back to the configured callback URL.
8. Backend exchanges the code for a page access token.
9. Backend saves the connected channel for the client organization.
10. Frontend refreshes `/api/channels`.
11. Client sees the channel as `Active`.

The frontend API functions are grouped under `channelsApi` in [`api.ts`](salesagent-front-end/src/lib/api.ts:839).

### 5.2 Current UI behavior

In the current frontend, the **Connect via Meta** button starts the onboarding UI and then saves a channel through the normal channel save endpoint. The UI uses demo platform profile data when the backend is unavailable:

- WhatsApp demo channel ID: `110234567890123`
- Messenger demo page ID: `220345678901234`
- Instagram demo business account ID: `330456789012345`

This is implemented in [`ChannelsPage`](salesagent-front-end/src/app/merchant/channels/page.tsx:189).

For production, replace this simulated connect flow with the Meta OAuth flow described in [Meta OAuth endpoints](#6-meta-oauth-endpoints).

## 6. Channel API endpoints

All channel endpoints require:

```http
Authorization: Bearer <JWT>
```

The backend extracts `organization_id` from the JWT, so the merchant does not manually pass `organizationId` for channel operations.

### 6.1 List channels

```http
GET /api/channels
Authorization: Bearer <JWT>
```

Response example:

```json
[
  {
    "id": 1,
    "channelId": "220345678901234",
    "channelType": "MESSENGER",
    "isActive": true,
    "hasPageAccessToken": true
  }
]
```

Backend implementation: [`MerchantChannelController.getChannels()`](salesagent/src/main/java/com/salesagent/backend/controller/MerchantChannelController.java:115).

### 6.2 Save or update a channel

```http
POST /api/channels/save
Authorization: Bearer <JWT>
Content-Type: application/json

{
  "channelId": "220345678901234",
  "channelType": "MESSENGER",
  "isActive": true,
  "pageAccessToken": "EAA..."
}
```

Response example:

```json
{
  "id": 1,
  "channelId": "220345678901234",
  "channelType": "MESSENGER",
  "isActive": true,
  "hasPageAccessToken": true
}
```

Backend implementation: [`MerchantChannelController.saveChannel()`](salesagent/src/main/java/com/salesagent/backend/controller/MerchantChannelController.java:87).

### 6.3 Disconnect a channel

```http
DELETE /api/channels/MESSENGER
Authorization: Bearer <JWT>
```

The backend sets the channel inactive and clears the channel ID.

Backend implementation: [`MerchantChannelController.disconnectChannel()`](salesagent/src/main/java/com/salesagent/backend/controller/MerchantChannelController.java:61).

## 7. Meta configuration

Meta configuration is read from Spring properties with the `meta` prefix.

Relevant configuration classes:

- [`MetaProperties`](salesagent/src/main/java/com/salesagent/backend/config/properties/MetaProperties.java:1)
- [`OAuthProperties`](salesagent/src/main/java/com/salesagent/backend/config/properties/OAuthProperties.java:1)

Example backend `.env` values:

```env
META_APP_ID=YOUR_META_APP_ID
META_APP_SECRET=YOUR_META_APP_SECRET
META_VERIFY_TOKEN=salesagent-verify-token
META_WEBHOOK_URL=https://your-domain.com/webhook/meta
META_OAUTH_REDIRECT_URI=https://your-domain.com/api/oauth/meta/callback
```

The default OAuth scopes are:

```txt
pages_messaging,pages_manage_metadata,pages_show_list
```

For local development with ngrok:

```env
META_WEBHOOK_URL=https://<ngrok-id>.ngrok-free.app/webhook/meta
META_OAUTH_REDIRECT_URI=https://<ngrok-id>.ngrok-free.app/api/oauth/meta/callback
```

## 8. Meta OAuth endpoints

### 8.1 Get authorization URL

```http
GET /api/oauth/meta/authorize-url
Authorization: Bearer <JWT>
```

The frontend should redirect the merchant to the returned `authUrl`.

Backend implementation: [`OAuthController.getAuthorizationUrl()`](salesagent/src/main/java/com/salesagent/backend/controller/OAuthController.java:59).

Current behavior:

- The backend checks that the JWT is valid.
- It checks that the user has an organization.
- It returns the Meta OAuth URL.

### 8.2 Meta callback

Meta redirects the browser to:

```txt
/api/oauth/meta/callback?code=<authorization_code>
```

The backend exchanges the code for a page access token and saves the connected channel.

Backend implementation: [`OAuthController.handleCallback()`](salesagent/src/main/java/com/salesagent/backend/controller/OAuthController.java:102).

Token exchange and channel save logic are implemented in [`MetaOAuthService.exchangeCodeForToken()`](salesagent/src/main/java/com/salesagent/backend/service/MetaOAuthService.java:63).

Current important limitation:

- The callback currently uses `organizationRepository.findById(1L)` as the default organization.
- For multi-client production, this must be changed to resolve the organization from the logged-in merchant session/JWT or a secure state parameter.
- The current OAuth service saves only `MESSENGER`.
- WhatsApp and Instagram should be implemented separately or extended with channel-type routing.

## 9. Webhook integration

Meta must send inbound customer messages to the backend webhook.

### 9.1 Webhook verification endpoint

Meta calls this endpoint during webhook setup:

```http
GET /webhook/meta?hub.mode=subscribe&hub.verify_token=<META_VERIFY_TOKEN>&hub.challenge=<challenge>
```

Backend implementation: [`MetaWebhookController.verifyWebhook()`](salesagent/src/main/java/com/salesagent/backend/webhook/MetaWebhookController.java:63).

Success returns the challenge string.

### 9.2 Inbound message endpoint

Meta sends webhook events to:

```http
POST /webhook/meta
Content-Type: application/json
```

Backend implementation: [`MetaWebhookController.receiveWebhook()`](salesagent/src/main/java/com/salesagent/backend/webhook/MetaWebhookController.java:90).

The controller supports Messenger messaging events and WhatsApp message changes.

### 9.3 How webhook routing works

When a customer sends a message:

1. Meta sends the event to `/webhook/meta`.
2. [`MetaWebhookController`](salesagent/src/main/java/com/salesagent/backend/webhook/MetaWebhookController.java:35) receives the payload.
3. [`WebhookProcessorService`](salesagent/src/main/java/com/salesagent/backend/service/WebhookProcessorService.java:23) resolves the channel using:
   - `recipientId`
   - `channelType`
   - `isActive=true`
4. The matched channel points to the client organization.
5. [`ConversationOrchestrator`](salesagent/src/main/java/com/salesagent/backend/service/ConversationOrchestrator.java:30) processes the customer message, generates a reply, saves chat logs, and sends the reply back through Meta.

The channel routing lookup is implemented in [`WebhookProcessorService.resolveChannel()`](salesagent/src/main/java/com/salesagent/backend/service/WebhookProcessorService.java:112).

## 10. Client-facing checklist

Give this checklist to the client after the admin creates their organization and merchant account.

### 10.1 Login

1. Open the Sales Agent login page.
2. Enter the email and temporary password provided by the admin.
3. After login, you should land on the merchant dashboard.

### 10.2 Connect your page/channel

1. Open **Channels** from the merchant sidebar.
2. Choose the channel you want to connect:
   - WhatsApp
   - Messenger
   - Instagram
3. Click **Connect via Meta**.
4. Log in to the Meta account that manages your page.
5. Select the correct Facebook Page/business asset.
6. Approve the requested permissions.
7. Wait for the connection to complete.
8. Confirm the status changes to **Active**.
9. Use the toggle to disable the channel temporarily if needed.

### 10.3 Test a customer message

1. Send a test message from your connected Facebook Page, WhatsApp number, or Instagram account.
2. Open **Conversations** in the merchant portal.
3. Confirm the customer message appears.
4. Confirm the AI/staff reply flow works.

## 11. Admin troubleshooting guide

| Symptom | Likely cause | Fix |
|---|---|---|
| Client cannot log in | Wrong role or missing organization | Check `/admin/merchants`; ensure role is `merchant` and organization is selected. |
| Client sees admin dashboard instead of merchant dashboard | User role is `admin` | Edit the user and set role to `merchant`. |
| Client cannot see any organization in merchant dropdown | No organizations exist | Create one in `/admin/organizations`. |
| PAN number error | PAN number already exists | Use a unique PAN number or update the existing organization. |
| Email error | Email already exists | Use another email or update the existing user. |
| Channel remains unconnected | Meta OAuth failed or no page access token | Check Meta app credentials, redirect URI, scopes, and selected page. |
| Webhook receives messages but conversations do not appear | Channel ID mismatch or channel inactive | Check `/api/channels` and ensure `channelId` matches Meta recipient/page ID and `isActive=true`. |
| 401 on API calls | Missing/expired JWT | Ask client to log in again. |
| CORS errors | Frontend API URL or backend CORS config is wrong | Check `NEXT_PUBLIC_API_URL` and backend CORS properties. |

## 12. Current implementation notes and production tasks

The current codebase is a strong multi-tenant foundation, but these items should be completed before production rollout:

1. **Meta OAuth organization resolution**
   - Current callback uses organization ID `1`.
   - Production should resolve the merchant's organization from JWT/session/state.

2. **Real frontend Meta redirect**
   - Current `/merchant/channels` UI simulates connection with demo IDs when the backend is unavailable.
   - Production should call `/api/oauth/meta/authorize-url` and redirect the merchant to Meta.

3. **WhatsApp and Instagram OAuth**
   - The channel model supports `WHATSAPP` and `INSTAGRAM`.
   - Current OAuth service saves only `MESSENGER`.

4. **Token storage**
   - `pageAccessToken` is stored in `merchant_channels.page_access_token`.
   - Production should encrypt tokens at rest or use a secrets manager.

5. **Admin authorization**
   - `SecurityConfig` currently permits `/api/admin/**`.
   - Production should enforce admin-only access server-side.

6. **Instagram outbound messaging**
   - Instagram is represented in the data model and UI.
   - Full outbound Instagram messaging should be implemented before selling it as a live channel.

## 13. End-to-end example

### Admin creates client

1. Admin logs in.
2. Admin opens `/admin/organizations`.
3. Admin creates organization:

   ```json
   {
     "name": "Kathmandu Retail Pvt Ltd",
     "panNumber": "987654321"
   }
   ```

4. Admin opens `/admin/merchants`.
5. Admin creates merchant user:

   ```json
   {
     "name": "Retail Manager",
     "email": "manager@kathmanduretail.com",
     "password": "TempPass123!",
     "role": "merchant",
     "organizationId": 2
   }
   ```

### Client connects Messenger page

1. Client logs in with `manager@kathmanduretail.com`.
2. Client opens `/merchant/channels`.
3. Client clicks **Connect via Meta** for Messenger.
4. Backend saves:

   ```json
   {
     "channelId": "<FACEBOOK_PAGE_ID>",
     "channelType": "MESSENGER",
     "isActive": true,
     "pageAccessToken": "<PAGE_ACCESS_TOKEN>"
   }
   ```

5. Client sees Messenger as **Active**.

### Customer sends message

1. Customer messages the Facebook Page.
2. Meta sends webhook to:

   ```txt
   https://your-domain.com/webhook/meta
   ```

3. Backend resolves the page ID to the client organization.
4. Conversation appears in the merchant portal under **Conversations**.

## 14. Key implementation references

- Admin organization UI: [`admin/organizations/page.tsx`](salesagent-front-end/src/app/admin/organizations/page.tsx:18)
- Admin merchant UI: [`admin/merchants/page.tsx`](salesagent-front-end/src/app/admin/merchants/page.tsx:19)
- Merchant channel UI: [`merchant/channels/page.tsx`](salesagent-front-end/src/app/merchant/channels/page.tsx:79)
- API client: [`api.ts`](salesagent-front-end/src/lib/api.ts:22)
- Auth context: [`AuthContext.tsx`](salesagent-front-end/src/contexts/AuthContext.tsx:32)
- Portal protection: [`PortalLayout.tsx`](salesagent-front-end/src/components/layout/PortalLayout.tsx:14)
- Organization request DTO: [`CreateOrganizationRequest.java`](salesagent/src/main/java/com/salesagent/backend/dto/request/CreateOrganizationRequest.java:6)
- Merchant request DTO: [`CreateMerchantRequest.java`](salesagent/src/main/java/com/salesagent/backend/dto/request/CreateMerchantRequest.java:7)
- Admin controller: [`AdminController.java`](salesagent/src/main/java/com/salesagent/backend/controller/AdminController.java:37)
- Channel controller: [`MerchantChannelController.java`](salesagent/src/main/java/com/salesagent/backend/controller/MerchantChannelController.java:33)
- Channel service: [`MerchantChannelService.java`](salesagent/src/main/java/com/salesagent/backend/service/MerchantChannelService.java:15)
- OAuth controller: [`OAuthController.java`](salesagent/src/main/java/com/salesagent/backend/controller/OAuthController.java:26)
- OAuth service: [`MetaOAuthService.java`](salesagent/src/main/java/com/salesagent/backend/service/MetaOAuthService.java:22)
- Webhook controller: [`MetaWebhookController.java`](salesagent/src/main/java/com/salesagent/backend/webhook/MetaWebhookController.java:35)
- Webhook processor: [`WebhookProcessorService.java`](salesagent/src/main/java/com/salesagent/backend/service/WebhookProcessorService.java:22)
- Conversation orchestration: [`ConversationOrchestrator.java`](salesagent/src/main/java/com/salesagent/backend/service/ConversationOrchestrator.java:29)
- JWT generation: [`JwtUtil.generateToken()`](salesagent/src/main/java/com/salesagent/backend/config/JwtUtil.java:28)
- Tenant resolution: [`TenantFilter.java`](salesagent/src/main/java/com/salesagent/backend/tenant/TenantFilter.java:28)
