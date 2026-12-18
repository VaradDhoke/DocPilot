# DocPilot Project Bible

This document explains the DocPilot repository as if you are a new developer joining the team. It focuses on why each part exists, how requests move through the system, what depends on what, and how to explain the architecture in an interview.

No application code was changed to create this document.

## 1. High-Level Architecture

```text
Browser
  -> React SPA
  -> React Router routes
  -> ProtectedRoute and AuthContext
  -> React Query hooks
  -> Service wrappers
  -> Axios API client
  -> Vite dev proxy or deployed API URL
  -> Express HTTP server
  -> Global middleware
       morgan, helmet, JSON parser, CORS, rate limiter
  -> /api module router
  -> Feature router
       auth, users, activity
  -> Route middleware
       validate, authenticate, authorizeRoles
  -> Controller
  -> Service
  -> Repository
  -> Mongoose model
  -> MongoDB
  -> Response returns through the same path

Password reset side path:
Auth service -> Brevo REST API -> Email inbox

API documentation side path:
Express app -> /api-docs -> Swagger UI -> route annotations
```

### Layer Explanation

- Browser: Runs the React application and stores the JWT/user snapshot in `localStorage`.
- React SPA: Owns screens, forms, navigation, client-side validation, loading states, and user interactions.
- React Router: Maps URLs like `/dashboard`, `/activities`, and `/promotions` to page components.
- ProtectedRoute: Client-side guard that redirects unauthenticated users to `/login` and redirects users without the right role to `/dashboard`.
- AuthContext: Global frontend auth state. It logs users in/out, restores sessions, and exposes `user`, `token`, and `isAuthenticated`.
- React Query hooks: Fetch server data, cache it, and let pages invalidate data after mutations.
- Services: Thin frontend wrappers around API endpoints, so pages do not need to know raw Axios calls.
- Axios API client: Adds JSON headers, attaches the JWT as `Authorization: Bearer <token>`, and handles 401 responses globally.
- Express server: Receives HTTP requests and attaches the app to a real HTTP listener.
- Global middleware: Applies cross-cutting behavior to every API request before feature routes run.
- Module router: Collects feature routers under `/api`.
- Feature routes: Define endpoints and route-specific middleware order.
- Validation middleware: Parses and validates request body, params, and query using Zod before controller logic runs.
- Authentication middleware: Verifies JWT and attaches `req.user`.
- Role middleware: Enforces role-based access control after authentication.
- Controllers: Translate HTTP input/output. They read `req`, call services, choose status codes, and shape responses.
- Services: Hold business rules: password hashing, login verification, promotion logic, allowed update fields, and cross-document updates.
- Repositories: Isolate Mongo/Mongoose operations from business rules.
- Models: Define MongoDB document shape with Mongoose schemas.
- MongoDB: Persists users, activities, reset OTP fields, and promotion request state.

## 2. Folder Tree

```text
DocPilot/
  .git/
  .gitignore
  .vite/
  PROJECT_BIBLE.md
  backend/
    package.json
    package-lock.json
    server.js
    src/
      app.js
      config/
        brevo.js
        db.js
        swagger.js
      middleware/
        auth.middleware.js
        role.middleware.js
        validate.middleware.js
      modules/
        index.js
        activities/
          activity.controller.js
          activity.model.js
          activity.repository.js
          activity.routes.js
          activity.service.js
        auth/
          auth.controller.js
          auth.repository.js
          auth.routes.js
          auth.service.js
        users/
          user.controller.js
          user.model.js
          user.repository.js
          user.routes.js
          user.service.js
      validators/
        common.schemas.js
        activities/
          activity.schemas.js
        auth/
          auth.schemas.js
        users/
          user.schemas.js
  frontend/
    index.html
    package.json
    package-lock.json
    postcss.config.js
    tailwind.config.js
    vite.config.js
    src/
      App.jsx
      index.css
      main.jsx
      api/
        axios.js
      components/
        ProtectedRoute.jsx
        layout/
          AppLayout.jsx
          Sidebar.jsx
          Topbar.jsx
        ui/
          Badge.jsx
          Card.jsx
          DataTable.jsx
          EmptyState.jsx
          Input.jsx
          Modal.jsx
          Select.jsx
          Spinner.jsx
      context/
        AuthContext.jsx
      hooks/
        useActivities.js
        useAuth.js
        useUsers.js
      pages/
        Activities.jsx
        Dashboard.jsx
        ForgotPassword.jsx
        Login.jsx
        MyActivities.jsx
        Profile.jsx
        Promotions.jsx
        Register.jsx
        Users.jsx
      services/
        activityService.js
        authService.js
        userService.js
```

### Folder Explanation

- Root folder: Holds the full product. It exists because this is a two-app repository: backend API plus frontend SPA.
- `.git/`: Git internal storage. It belongs at root because it tracks the whole repository. It is not application architecture.
- `.vite/`: Vite cache. It is generated tooling output, not source code. It is correctly ignored by `.gitignore`.
- `backend/`: Express API. It belongs separately because server runtime, dependencies, env vars, and deployment differ from the frontend.
- `backend/src/`: Backend source. Good architecture because runtime entrypoint `server.js` stays small while application logic lives under `src`.
- `backend/src/config/`: External configuration and integrations: Mongo, Swagger, Brevo. This is the right place because these modules are shared infrastructure, not feature logic.
- `backend/src/middleware/`: Express middleware reused by many routes. Correctly placed because middleware is cross-cutting request pipeline behavior.
- `backend/src/modules/`: Feature modules. This is the main backend architecture. Auth, users, and activities are grouped by business capability.
- `backend/src/modules/auth/`: Authentication and password reset feature. Good fit because it owns register, login, logout, OTP reset, and user creation.
- `backend/src/modules/users/`: User profile, user listing, activities by user, and promotion workflow. Mostly good fit. Promotion logic lives here because promotion changes user roles.
- `backend/src/modules/activities/`: Activity creation, editing, coordinator lookup, and volunteer membership. Good fit because it owns the Activity aggregate and related user activity references.
- `backend/src/validators/`: Request schemas. Correctly separated from controllers so validation is reusable and declarative.
- `frontend/`: React SPA. It belongs separately because client dependencies, build process, and routing differ from server code.
- `frontend/src/api/`: Low-level HTTP client. Good placement because all API calls share token/401 behavior.
- `frontend/src/context/`: React global state. Auth state belongs here because many components need it.
- `frontend/src/hooks/`: Custom hooks over React Query and context. Good architecture because pages consume `useDashboard()` instead of raw API calls.
- `frontend/src/services/`: Frontend endpoint wrappers. Correctly placed between hooks/pages and Axios.
- `frontend/src/components/layout/`: Application shell components. Good fit because these are layout, navigation, and topbar, not feature pages.
- `frontend/src/components/ui/`: Reusable presentational components. Good fit because these are generic building blocks.
- `frontend/src/pages/`: Route-level screens. Good fit because each file corresponds to a user-visible page.

### Misplaced Or Risky Placement

- `backend/src/modules/users/user.repository.js` imports `findActivitiesByIds` from the activity repository. That creates a cross-feature repository dependency. It works, but a senior engineer may ask whether a service-level collaboration would be cleaner.
- `backend/src/modules/activities/activity.service.js` imports user repository functions to update user activity lists. This is reasonable for cross-aggregate business logic, but without transactions it can create consistency risk.
- Some authorization checks are in controllers, such as checking whether a coordinator owns an activity. That works, but this is partly business/policy logic and could become a dedicated policy/service concern later.
- `frontend/src/pages/MyActivities.jsx` references `description`, `date`, and `location`, but the backend Activity model uses `activityName`, `activityDate`, `coordinators`, `volunteers`, `photosLink`, and `hrs`. This suggests leftover UI assumptions.

## 3. Important Files And Responsibilities

### Backend Files

| File | Why it exists | Calls/imports | Called by/imported by | If missing |
|---|---|---|---|---|
| `backend/package.json` | Declares backend dependencies and scripts. | Express, Mongoose, JWT, bcrypt, Zod, Swagger, security middleware. | npm scripts. | Backend cannot install/run predictably. |
| `backend/package-lock.json` | Locks exact dependency versions. | Generated by npm. | npm install. | Installs may drift across machines. |
| `backend/server.js` | Starts the API process. | `http`, `app`, `connectDB`. | `npm run dev`, `npm start`. | No HTTP listener; API never starts. |
| `backend/src/app.js` | Builds the Express app and global middleware stack. | Express, helmet, cors, rate limiter, routes, Swagger, morgan. | `server.js`. | Routes and middleware cannot be served. |
| `backend/src/config/db.js` | Connects to MongoDB using `MONGO_URI`. | Mongoose, dotenv. | `server.js`. | Repositories have no database connection. |
| `backend/src/config/brevo.js` | Sends password-reset OTP emails. | dotenv, native `fetch`. | `auth.service.js`. | Forgot-password cannot deliver OTPs. |
| `backend/src/config/swagger.js` | Creates OpenAPI docs. | `swagger-jsdoc`. | `app.js`. | `/api-docs` has no spec. |
| `backend/src/middleware/auth.middleware.js` | Verifies bearer JWTs. | `jsonwebtoken`. | Auth/user/activity routes. | Protected routes cannot know the user. |
| `backend/src/middleware/role.middleware.js` | Enforces allowed roles. | None. | User/activity routes. | Role-only endpoints become accessible to any authenticated role. |
| `backend/src/middleware/validate.middleware.js` | Runs Zod schemas against body/params/query. | `ZodError`. | Auth/user/activity routes. | Invalid request data reaches controllers/services. |
| `backend/src/validators/common.schemas.js` | Shared Zod primitives. | Zod. | Auth/user/activity schemas. | Validation schemas duplicate ObjectId/string logic. |
| `backend/src/validators/auth/auth.schemas.js` | Auth request validation. | Common schemas. | `auth.routes.js`. | Register/login/reset requests are unchecked. |
| `backend/src/validators/users/user.schemas.js` | User request validation. | Common schemas. | `user.routes.js`. | User IDs/profile/promotion input are unchecked. |
| `backend/src/validators/activities/activity.schemas.js` | Activity request validation. | Common schemas. | `activity.routes.js`. | Activity IDs/body payloads are unchecked. |
| `backend/src/modules/index.js` | Mounts feature routers under `/api`. | Express, auth/user/activity routes. | `app.js`. | `/api/auth`, `/api/users`, `/api/activity` are not connected. |
| `backend/src/modules/auth/auth.routes.js` | Defines auth endpoints and middleware order. | Express, auth controller, auth schemas, auth middleware. | `modules/index.js`. | Auth URLs do not exist. |
| `backend/src/modules/auth/auth.controller.js` | Converts auth HTTP requests into service calls and responses. | Auth service. | `auth.routes.js`. | Auth services have no HTTP interface. |
| `backend/src/modules/auth/auth.service.js` | Owns auth business rules: password hashing, credential checks, JWT, OTP. | bcrypt, JWT, crypto, auth repository, Brevo. | `auth.controller.js`. | Security/business logic moves into controllers or breaks. |
| `backend/src/modules/auth/auth.repository.js` | User DB operations needed by auth. | User model. | `auth.service.js`. | Auth service queries Mongo directly. |
| `backend/src/modules/users/user.routes.js` | Defines user/profile/promotion endpoints. | Express, auth/role/validate middleware, user controller, user schemas. | `modules/index.js`. | User URLs do not exist. |
| `backend/src/modules/users/user.controller.js` | Converts user HTTP requests into service calls/responses. | User service. | `user.routes.js`. | User services have no HTTP interface. |
| `backend/src/modules/users/user.service.js` | Owns user business rules and response shaping. | User repository. | `user.controller.js`. | Controllers would contain promotion/profile business logic. |
| `backend/src/modules/users/user.repository.js` | User DB operations plus lookup of activity docs for a user. | User model, activity repository. | User service and activity service. | User services must query Mongo directly. |
| `backend/src/modules/users/user.model.js` | Mongoose User schema. | Mongoose. | User/auth repositories. | Mongo has no User model contract. |
| `backend/src/modules/activities/activity.routes.js` | Defines activity endpoints and middleware order. | Express, auth/role/validate middleware, activity controller, activity schemas. | `modules/index.js`. | Activity URLs do not exist. |
| `backend/src/modules/activities/activity.controller.js` | Converts activity HTTP requests into service calls/responses. | Activity service. | `activity.routes.js`. | Activity services have no HTTP interface. |
| `backend/src/modules/activities/activity.service.js` | Owns activity business rules, allowed updates, volunteer/user sync. | Activity repository, user repository. | `activity.controller.js`. | Volunteer sync and update rules move into controllers. |
| `backend/src/modules/activities/activity.repository.js` | Activity DB operations. | Activity model. | Activity service, user repository. | Activity services must query Mongo directly. |
| `backend/src/modules/activities/activity.model.js` | Mongoose Activity schema. | Mongoose. | Activity repository. | Mongo has no Activity model contract. |

### Frontend Files

| File | Why it exists | Calls/imports | Called by/imported by | If missing |
|---|---|---|---|---|
| `frontend/package.json` | Declares frontend dependencies and scripts. | React, Router, React Query, Axios, Zod, Tailwind. | npm scripts. | Frontend cannot install/run predictably. |
| `frontend/package-lock.json` | Locks exact frontend dependency versions. | Generated by npm. | npm install. | Frontend installs may drift. |
| `frontend/vite.config.js` | Configures Vite, React plugin, port, and `/api` proxy. | Vite, React plugin. | Vite dev server. | Dev server/proxy behavior breaks. |
| `frontend/tailwind.config.js` | Configures Tailwind content scanning and theme colors. | Tailwind. | Tailwind build. | Utility classes/theme may not compile correctly. |
| `frontend/postcss.config.js` | Runs Tailwind and Autoprefixer. | Tailwind, Autoprefixer. | Vite CSS pipeline. | Tailwind CSS output breaks. |
| `frontend/index.html` | HTML shell with root mount. | `/src/main.jsx`. | Browser/Vite. | React has nowhere to mount. |
| `frontend/src/main.jsx` | React entrypoint. | Router, QueryClient, Toaster, AuthProvider, App, CSS. | `index.html`. | Frontend app never renders. |
| `frontend/src/App.jsx` | Defines app routes and role protected screens. | Pages, layout, guards, auth hook. | `main.jsx`. | Navigation and page mapping break. |
| `frontend/src/index.css` | Global Tailwind styles and shared component classes. | Tailwind directives. | `main.jsx`. | Styling/classes are missing. |
| `frontend/src/api/axios.js` | Central API client with JWT injection and 401 handling. | Axios. | AuthContext and services. | Every API call duplicates token/error logic. |
| `frontend/src/context/AuthContext.jsx` | Auth state provider and login/register/logout actions. | Axios client, toast. | `main.jsx`, `useAuth`. | App cannot know current user/session. |
| `frontend/src/hooks/useAuth.js` | Safe access to AuthContext. | AuthContext. | App, guards, layout, pages. | Components import context directly and lose guard error. |
| `frontend/src/hooks/useUsers.js` | React Query hooks for dashboard, users, user activities, promotions. | User service. | Dashboard, Profile, Users, MyActivities, Promotions. | Pages duplicate query code. |
| `frontend/src/hooks/useActivities.js` | React Query hook for coordinator activities. | Activity service. | Activities page. | Activities page duplicates query code. |
| `frontend/src/services/authService.js` | Auth endpoint wrapper. | Axios client. | ForgotPassword; AuthContext duplicates some calls directly. | Pages must know auth URLs. |
| `frontend/src/services/userService.js` | User endpoint wrapper. | Axios client. | User hooks, Profile, Promotions. | Pages/hooks must know user URLs. |
| `frontend/src/services/activityService.js` | Activity endpoint wrapper. | Axios client. | Activity hooks and Activities page. | Activity pages must know URLs. |
| `frontend/src/components/ProtectedRoute.jsx` | Client-side auth/role guard. | useAuth, Spinner, Navigate. | App routes. | Protected pages render for unauthorized clients until API rejects. |
| `frontend/src/components/layout/AppLayout.jsx` | Shell around protected pages. | Sidebar, Topbar, Outlet. | App protected route. | No consistent app layout/navigation. |
| `frontend/src/components/layout/Sidebar.jsx` | Role-aware navigation. | NavLink, icons, useAuth. | AppLayout. | Users lose role-specific navigation. |
| `frontend/src/components/layout/Topbar.jsx` | Header with role badge and logout. | useAuth, Badge, icons. | AppLayout. | No logout affordance or role display. |
| `frontend/src/components/ui/*.jsx` | Reusable display/form components. | Mostly React and icons. | Pages/layout. | Pages repeat UI code and loading/empty states. |
| `frontend/src/pages/Login.jsx` | Login screen. | useAuth, form/Zod, Input, Spinner. | App route `/login`. | Users cannot log in through UI. |
| `frontend/src/pages/Register.jsx` | Registration screen. | useAuth, form/Zod, Input, Spinner. | App route `/register`. | Users cannot self-register through UI. |
| `frontend/src/pages/ForgotPassword.jsx` | Multi-step password reset UI. | authService, forms, OTP state. | App route `/forgot-password`. | Users cannot reset passwords through UI. |
| `frontend/src/pages/Dashboard.jsx` | User overview and promotion status. | useAuth, useDashboard, UI components. | App route `/dashboard`. | No landing page after login. |
| `frontend/src/pages/Profile.jsx` | Profile edit and promotion request UI. | useDashboard, userService, mutations. | App route `/profile`. | Users cannot update profile/apply promotion. |
| `frontend/src/pages/MyActivities.jsx` | Shows activities for current user. | useAuth, useUserActivities. | App route `/my-activities`. | Users cannot view participation history. |
| `frontend/src/pages/Activities.jsx` | Coordinator activity management UI. | useMyActivities, activityService, mutations. | App route `/activities`. | Coordinators cannot manage activities. |
| `frontend/src/pages/Users.jsx` | User directory with search. | useUsers, DataTable, Badge. | App route `/users`. | Coordinators/admins cannot view users. |
| `frontend/src/pages/Promotions.jsx` | Admin promotion approval UI. | usePromotionRequests, userService. | App route `/promotions`. | Admins cannot approve promotions through UI. |

## 4. Complete Request Lifecycles By Feature

All backend requests pass through `app.js` first:

```text
Incoming HTTP request
  -> morgan logs method/status/time
  -> helmet adds security headers
  -> express.json parses JSON body up to 10kb
  -> cors checks origin/methods
  -> rate limiter enforces 100 requests per 15 minutes per IP
  -> /api router
  -> feature router
```

### Auth: Register

```text
Register.jsx
  -> useAuth().register
  -> AuthContext register()
  -> api.post('/auth/register')
  -> Axios attaches JSON headers
  -> POST /api/auth/register
  -> validate({ body: registerBodySchema })
  -> auth.controller.register
  -> auth.service.submitUserData
  -> auth.repository.findUserByEmail
  -> bcrypt.hash(password, 12)
  -> auth.repository.createUser
  -> User.create
  -> MongoDB users collection
  -> 200 success response
  -> toast and navigate to login
```

Validation checks:
- `username`: required non-empty trimmed string.
- `email`: required valid email.
- `password`: required, at least 8 characters on the backend.
- `year`: optional enum `SE` or `TE`.
- `branch`: optional enum of allowed branches.
- `div`: optional enum `A`, `B`, `C`.
- `rollNo`: optional trimmed non-empty string.
- `.strict()`: rejects unknown fields.

Controller responsibility:
- Reads validated request body.
- Calls the service.
- Converts success/failure into JSON HTTP responses.

Service responsibility:
- Checks duplicate email.
- Hashes password.
- Assigns default role `VOLUNTEER`.
- Initializes `promotionRequests`.

Repository responsibility:
- Runs `User.findOne({ email })`.
- Runs `User.create(userData)`.

Database document created:
- User with `username`, `email`, `passwordHash`, `role: VOLUNTEER`, optional academic fields, empty `promotionRequests`, empty `activities`, and timestamps.

### Auth: Login

```text
Login.jsx
  -> useAuth().login
  -> AuthContext login()
  -> api.post('/auth/login')
  -> POST /api/auth/login
  -> validate({ body: loginBodySchema })
  -> auth.controller.login
  -> auth.service.verifyCredentials
  -> auth.repository.findUserByEmail
  -> verifyPassword
  -> bcrypt.compare
  -> generateJWTToken
  -> jwt.sign({ id, role }, JWT_SECRET)
  -> 200 response with token and role
  -> AuthContext decodes token payload
  -> localStorage stores docpilot_token and docpilot_user
  -> navigate to /dashboard
```

Validation checks:
- `email`: valid email.
- `password`: non-empty trimmed string.
- Unknown fields rejected.

Business logic:
- Never returns whether email or password was wrong; both become "Invalid credentials".
- Token contains only user id and role.

### Auth: Logout

```text
Topbar logout button
  -> AuthContext logout()
  -> api.post('/auth/logout')
  -> POST /api/auth/logout
  -> authenticate
  -> auth.controller.logout
  -> 200 response
  -> frontend removes token/user from localStorage
```

Important detail:
- Logout is client-side because JWTs are stateless. The server does not blacklist tokens.

### Auth: Forgot Password

```text
ForgotPassword.jsx email step
  -> authService.forgotPassword(email)
  -> POST /api/auth/forgot-password
  -> validate({ body: forgotPasswordBodySchema })
  -> auth.controller.forgotPassword
  -> auth.service.handleForgotPassword
  -> auth.repository.findUserByEmail
  -> generateOtp
  -> bcrypt.hash(otp, 10)
  -> auth.repository.saveResetOtp
  -> sendOtpEmail
  -> Brevo REST API
  -> generic 200 response
```

Validation checks:
- `email`: valid email.

Business logic:
- If the email does not exist, the service returns without error.
- The controller always returns the same success message to reduce email enumeration risk.
- OTP expires in 10 minutes.
- OTP is hashed before storage, so leaked DB data does not expose the reset code.

### Auth: Reset Password

```text
ForgotPassword.jsx reset step
  -> authService.resetPassword(email, otp, newPassword)
  -> POST /api/auth/reset-password
  -> validate({ body: resetPasswordBodySchema })
  -> auth.controller.resetPassword
  -> auth.service.handleResetPassword
  -> auth.repository.findUserByEmail
  -> expiry check
  -> bcrypt.compare(otp, user.resetOtp)
  -> bcrypt.hash(newPassword, 12)
  -> auth.repository.updatePassword
  -> clears resetOtp and resetOtpExpires
  -> 200 response
```

Validation checks:
- `email`: valid email.
- `otp`: trimmed string with length 6.
- `newPassword`: at least 8 characters.

### Users: Dashboard

```text
Dashboard.jsx or Profile.jsx
  -> useDashboard()
  -> userService.getDashboard()
  -> GET /api/users/getUserDashboard
  -> authenticate
  -> user.controller.getUserDashboard
  -> user.service.getDashboardUserDetails(req.user.id)
  -> user.repository.fetchUserById
  -> User.findById
  -> service maps Mongo document to frontend-friendly object
  -> 200 response
```

Business logic:
- Only the logged-in user's own dashboard is returned.
- Missing optional fields are displayed as `N/A`.

### Users: Update Profile

```text
Profile.jsx edit form
  -> userService.updateProfile(filteredData)
  -> PUT /api/users/updateProfile
  -> authenticate
  -> validate({ body: updateUserProfileBodySchema })
  -> user.controller.updateUserProfile
  -> user.service.updateUserDetails
  -> allowlist fields year/branch/div/rollNo
  -> user.repository.updateUserById
  -> User.findByIdAndUpdate(..., { new: true })
  -> 200 response
  -> React Query invalidates dashboard
```

Validation checks:
- `year`: optional `SE` or `TE`.
- `branch`: optional allowed branch enum.
- `div`: optional `A`, `B`, or `C`.
- `rollNo`: optional trimmed non-empty string.
- At least one field must be present.
- Unknown fields rejected.

Why filtering exists after validation:
- It is defense in depth. Even if a future route forgets validation, the service refuses to update sensitive fields like `role`, `email`, or `passwordHash`.

### Users: Get Users

```text
Users.jsx
  -> useUsers()
  -> userService.getUsers()
  -> GET /api/users/getUsers
  -> authenticate
  -> authorizeRoles("COORDINATOR", "ADMIN")
  -> user.controller.getUsers
  -> user.service.getAllUsers
  -> user.repository.fetchUsers
  -> User.find({})
  -> User.countDocuments()
  -> service maps documents
  -> 200 response
```

Role logic:
- Volunteers cannot access the full user directory.
- Coordinators and admins can.

### Users: Get User Activities

```text
MyActivities.jsx
  -> useUserActivities(user.id)
  -> userService.getUserActivities(userId)
  -> GET /api/users/:userId/activities
  -> authenticate
  -> validate({ params: userIdParamsSchema })
  -> user.controller.getUserActivities
  -> controller checks owner or COORDINATOR/ADMIN
  -> user.service.getUserParticipatedActivities
  -> user.repository.getUserActivities
  -> User.findById(userId).select('activities')
  -> activity.repository.findActivitiesByIds
  -> Activity.find({ _id: { $in: activityIds } })
  -> service maps activities
  -> 200 response
```

Validation checks:
- `userId`: valid 24-character MongoDB ObjectId string.

### Users: Apply For Promotion

```text
Profile.jsx promotion button
  -> userService.applyPromotion()
  -> POST /api/users/apply-promotion
  -> authenticate
  -> user.controller.applyPromotion
  -> user.service.applyForPromotion(req.user.id)
  -> user.repository.fetchUserById
  -> decide next role
       VOLUNTEER -> COORDINATOR
       COORDINATOR -> ADMIN
       ADMIN -> error
  -> check no active pending request
  -> create request expiring in 1 hour
  -> user.repository.addPromotionRequest
  -> User.findByIdAndUpdate($push)
  -> 200 response
```

Business logic:
- Users cannot choose arbitrary roles.
- A user cannot stack active pending promotion requests.
- Promotion request status starts as `PENDING`.

### Users: Get Promotion Requests

```text
Promotions.jsx
  -> usePromotionRequests()
  -> userService.getPromotionRequests()
  -> GET /api/users/promotion-requests
  -> authenticate
  -> authorizeRoles("ADMIN")
  -> user.controller.getPromotionRequests
  -> user.service.getPendingPromotionRequests
  -> user.repository.fetchUsersWithPendingPromotions
  -> User.find({ pending and not expired })
  -> service flattens nested promotionRequests
  -> 200 response
```

Role logic:
- Only admins can view the approval queue.

### Users: Approve Promotion

```text
Promotions.jsx approve button
  -> userService.approvePromotion(userId, requestIndex)
  -> POST /api/users/approve-promotion/:userId
  -> authenticate
  -> authorizeRoles("ADMIN")
  -> validate({ params: userIdParamsSchema, body: approvePromotionBodySchema })
  -> user.controller.approvePromotion
  -> user.service.approvePromotionRequest
  -> user.repository.fetchUserById
  -> validate pending request exists
  -> check expiry
  -> user.repository.updateUserRole
  -> user.repository.updatePromotionRequestStatus(..., "APPROVED")
  -> 200 response
  -> React Query invalidates promotionRequests and users
```

Validation checks:
- `userId`: valid MongoDB ObjectId.
- `requestIndex`: integer >= 0.

### Activities: Coordinator Activity List

```text
Activities.jsx
  -> useMyActivities()
  -> activityService.getMyActivities()
  -> GET /api/activity/my-activities
  -> authenticate
  -> authorizeRoles("COORDINATOR")
  -> activity.controller.getMyActivities
  -> activity.service.getCoordinatorActivities
  -> activity.repository.findActivitiesByCoordinatorId
  -> Activity.find({ coordinators: coordinatorId }).sort({ createdAt: -1 })
  -> 200 response
```

Purpose:
- Lets a coordinator manage only activities where their id appears in `coordinators`.

### Activities: Register Activity

```text
Activities.jsx create modal
  -> activityService.registerActivity(data)
  -> POST /api/activity/registerActivity
  -> authenticate
  -> authorizeRoles("COORDINATOR")
  -> validate({ body: registerActivityBodySchema })
  -> activity.controller.registerActivity
  -> adds coordinators: req.user.id
  -> activity.service.submitActivityData
  -> activity.repository.createActivity
  -> Activity.create
  -> MongoDB activities collection
  -> 200 response
```

Validation checks:
- `activityName`: non-empty trimmed string.
- `activityDate`: non-empty trimmed string.
- `volunteers`: optional array of valid MongoDB ObjectId strings, at least one if provided.
- `photosLink`: optional trimmed non-empty string.
- `hrs`: optional trimmed non-empty string.
- Unknown fields rejected.

Database document created:
- Activity with name, date, coordinator id, optional volunteer ids, optional photo link, optional hours, timestamps.

### Activities: Update Activity

```text
Activities.jsx edit modal
  -> activityService.updateActivity(activityId, data)
  -> PUT /api/activity/updateActivity/:activityId
  -> authenticate
  -> authorizeRoles("COORDINATOR")
  -> validate({ params: activityIdParamsSchema, body: updateActivityBodySchema })
  -> activity.controller.updateActivity
  -> activity.service.getActivityById
  -> activity.repository.findActivityById
  -> controller checks req.user.id is in activity.coordinators
  -> activity.service.updateActivityDetails
  -> service allowlists activityName/activityDate/photosLink/hrs
  -> activity.repository.updateActivityById
  -> 200 response
```

Validation checks:
- `activityId`: valid MongoDB ObjectId.
- Body can include optional activity fields but must include at least one.

### Activities: Delete Activity

```text
Activities.jsx delete button
  -> activityService.deleteActivity(id)
  -> DELETE /api/activity/deleteActivity/:id
  -> authenticate
  -> authorizeRoles("COORDINATOR")
  -> validate({ params: activityDeleteParamsSchema })
  -> activity.controller.deleteActivity
  -> activity.service.getActivityById
  -> controller checks coordinator ownership
  -> activity.service.removeActivityData
  -> activity.repository.deleteActivity
  -> Activity.findByIdAndDelete
  -> 200 response
```

Important detail:
- Deleting an activity does not remove that activity id from users' `activities` arrays. This can leave stale references.

### Activities: Add Volunteers

```text
Activities.jsx volunteer modal
  -> activityService.addVolunteers(activityId, volunteers)
  -> POST /api/activity/addVolunteers/:activityId
  -> authenticate
  -> authorizeRoles("COORDINATOR")
  -> validate({ params: activityIdParamsSchema, body: activityVolunteersBodySchema })
  -> activity.controller.addVolunteers
  -> getActivityById and coordinator ownership check
  -> activity.service.addVolunteersToActivityService
  -> activity.repository.addVolunteersToActivity
  -> Activity.findByIdAndUpdate($addToSet with $each)
  -> for each volunteer id:
       fetchUserById
       addActivityToUser
       User.findByIdAndUpdate($addToSet)
  -> 200 response
```

Why this belongs in a service:
- It updates two related collections: Activity and User. That is business coordination, not pure HTTP or pure DB access.

### Activities: Remove Volunteers

```text
Activities.jsx volunteer modal
  -> activityService.removeVolunteers(activityId, volunteers)
  -> DELETE /api/activity/removeVolunteers/:activityId
  -> authenticate
  -> authorizeRoles("COORDINATOR")
  -> validate({ params: activityIdParamsSchema, body: activityVolunteersBodySchema })
  -> activity.controller.removeVolunteers
  -> getActivityById and coordinator ownership check
  -> activity.service.removeVolunteersFromActivityService
  -> activity.repository.removeVolunteersFromActivity
  -> Activity.findByIdAndUpdate($pull with $in)
  -> for each volunteer id:
       fetchUserById
       removeActivityFromUser
       User.findByIdAndUpdate($pull)
  -> 200 response
```

## 5. Important Functions

### Backend Entrypoints And Config

- `connectDB()` in `db.js`
  - Purpose: Connects Mongoose to MongoDB.
  - Parameters: None; reads `process.env.MONGO_URI`.
  - Returns: Resolves after connection or exits process on failure.
  - Why it exists: Keeps database startup separate from HTTP app setup.
  - Connects to: `server.js` calls it before listening.

- `sendOtpEmail(to, otp)` in `brevo.js`
  - Purpose: Sends reset OTP email.
  - Parameters: recipient email and plaintext OTP.
  - Returns: Brevo JSON response.
  - Business logic: Builds DocPilot email payload and throws if Brevo rejects.
  - Why here: Brevo is infrastructure, not auth business logic.

### Middleware

- `authenticate(req, res, next)`
  - Purpose: Verifies bearer token.
  - Parameters: Express request/response/next.
  - Returns: No value; calls `next()` or sends 401.
  - Business logic: Decodes `id` and `role` into `req.user`.
  - Connects to: routes that need identity.

- `authorizeRoles(...allowedRoles)`
  - Purpose: Factory returning middleware for RBAC.
  - Parameters: role names such as `ADMIN`.
  - Returns: `(req, res, next) => ...`.
  - Business logic: Checks `req.user.role` is in allowed roles.
  - Connects to: must run after `authenticate`.

- `validate(schemas)`
  - Purpose: Validates and normalizes request data.
  - Parameters: optional `body`, `params`, `query` schemas.
  - Returns: middleware.
  - Business logic: Replaces request data with parsed Zod output.
  - Connects to: controllers receive trusted shape.

### Auth Controller

- `register(req, res)`
  - Purpose: HTTP handler for registration.
  - Parameters: Express `req`, `res`.
  - Returns: JSON success or error response.
  - Calls: `submitUserData`.
  - Why controller: It knows HTTP status/messages, not how hashing works.

- `login(req, res)`
  - Purpose: HTTP handler for login.
  - Calls: `verifyCredentials`.
  - Returns: token and role.
  - Why controller: Converts invalid service errors into 401.

- `logout(req, res)`
  - Purpose: Gives a clean logout endpoint for JWT clients.
  - Calls: No service.
  - Returns: success response.
  - Business logic: Real logout happens by deleting token on client.

- `forgotPassword(req, res)`
  - Purpose: Starts OTP reset flow.
  - Calls: `handleForgotPassword`.
  - Returns: generic success message.
  - Why controller: Protects response wording from exposing account existence.

- `resetPassword(req, res)`
  - Purpose: Completes OTP reset.
  - Calls: `handleResetPassword`.
  - Returns: success or 400 with service error.

### Auth Service

- `submitUserData(userData)`
  - Purpose: Creates a user safely.
  - Parameters: username, email, password, optional academic fields.
  - Returns: created User document.
  - Business logic: duplicate email check, bcrypt hash, default role.
  - Next function: `createUser`.

- `verifyCredentials(email, password)`
  - Purpose: Authenticates a login attempt.
  - Returns: `{ token, role }`.
  - Business logic: user lookup, bcrypt compare, JWT creation.
  - Next function: controller sends token to frontend.

- `handleForgotPassword(email)`
  - Purpose: Generates, stores, and emails reset OTP.
  - Returns: nothing meaningful to controller.
  - Business logic: hash OTP, 10-minute expiry, no email enumeration.
  - Next function: `sendOtpEmail`.

- `handleResetPassword(email, otp, newPassword)`
  - Purpose: Validates OTP and updates password.
  - Returns: update result indirectly; controller only needs success.
  - Business logic: existence, expiry, bcrypt compare, hash new password, clear OTP.

- `verifyPassword(password, passwordHash)`
  - Purpose: Wrapper around bcrypt compare.
  - Why helper: Keeps credential verification readable.

- `generateJWTToken(user)`
  - Purpose: Signs JWT payload.
  - Business logic: includes user id and role.

- `generateOtp()`
  - Purpose: Creates 6-digit numeric code.
  - Business logic: Uses `crypto.randomInt` instead of weak random.

### User Service

- `getAllUsers()`
  - Purpose: Lists all users for authorized roles.
  - Returns: simplified user array.
  - Business logic: throws if database empty; maps missing optional fields to `N/A`.

- `getDashboardUserDetails(userId)`
  - Purpose: Returns authenticated user's profile dashboard data.
  - Business logic: hides password/reset fields, includes promotion requests.

- `updateUserDetails(userId, updateData)`
  - Purpose: Updates allowed profile fields only.
  - Business logic: allowlist `year`, `branch`, `div`, `rollNo`.
  - Why service: protects sensitive fields independent of controller.

- `getUserParticipatedActivities(userId)`
  - Purpose: Returns activity documents associated with a user.
  - Business logic: maps Activity fields for client response.

- `applyForPromotion(userId)`
  - Purpose: Creates a role promotion request.
  - Business logic: derives next role, prevents duplicate active requests, sets 1-hour expiry.

- `getPendingPromotionRequests()`
  - Purpose: Builds admin approval queue.
  - Business logic: flattens nested promotion request arrays with request indexes.

- `approvePromotionRequest(userId, requestIndex)`
  - Purpose: Promotes a user based on a pending request.
  - Business logic: checks request exists, checks expiry, updates role, marks request approved.

### Activity Service

- `submitActivityData(activityData)`
  - Purpose: Creates activity.
  - Why simple service exists: Keeps controller consistent and gives future business rules a home.

- `getActivityById(activityId)`
  - Purpose: Shared lookup used before update/delete/volunteer actions.

- `getCoordinatorActivities(coordinatorId)`
  - Purpose: Returns activities owned by a coordinator.

- `updateActivityDetails(activityId, updateData)`
  - Purpose: Updates allowed activity fields only.
  - Business logic: allowlist `activityName`, `activityDate`, `photosLink`, `hrs`.

- `removeActivityData(activityId)`
  - Purpose: Deletes activity.

- `addVolunteersToActivityService(activityId, volunteerIds)`
  - Purpose: Adds volunteers to activity and adds activity id to each user.
  - Business logic: cross-collection consistency.

- `removeVolunteersFromActivityService(activityId, volunteerIds)`
  - Purpose: Removes volunteers from activity and removes activity id from each user.
  - Business logic: cross-collection consistency.

### Repository Functions

- Auth repository: `createUser`, `findUserByEmail`, `saveResetOtp`, `clearResetOtp`, `updatePassword`.
  - Purpose: Isolate User model queries needed by authentication.
  - Returns: Mongoose documents or update results.

- User repository: `fetchUsers`, `fetchUserById`, `updateUserById`, `addActivityToUser`, `removeActivityFromUser`, `getUserActivities`, `addPromotionRequest`, `fetchUsersWithPendingPromotions`, `updatePromotionRequestStatus`, `updateUserRole`.
  - Purpose: Isolate User model queries needed by user and activity workflows.
  - Important detail: `getUserActivities` crosses into Activity repository.

- Activity repository: `createActivity`, `findActivityById`, `updateActivityById`, `deleteActivity`, `addVolunteersToActivity`, `removeVolunteersFromActivity`, `findActivitiesByIds`, `findActivitiesByCoordinatorId`.
  - Purpose: Isolate Activity model queries.
  - Important detail: `$addToSet` prevents duplicate volunteer ids.

### Frontend Functions And Components

- `App()`: Defines all frontend routes and role guards.
- `AuthProvider()`: Restores session, logs in, registers, logs out, exposes auth state.
- `useAuth()`: Reads AuthContext and throws if used outside provider.
- `ProtectedRoute({ children, allowedRoles })`: Redirects unauthenticated users or wrong roles.
- `useDashboard()`, `useUsers()`, `useUserActivities(userId)`, `usePromotionRequests()`: React Query wrappers around user endpoints.
- `useMyActivities()`: React Query wrapper around coordinator activity endpoint.
- `authService`, `userService`, `activityService`: Endpoint wrappers returning Axios promises.
- Page components: Own form state, UI state, mutations, and navigation. They should not own backend business rules.
- UI components: Own reusable rendering only: inputs, selects, modals, cards, badges, tables, spinners, empty states.

## 6. Middleware

| Middleware | Needed because | Executes when | Removed effect | How execution continues |
|---|---|---|---|---|
| `morgan('dev')` | Logs requests for debugging. | Every request before security middleware. | Harder to observe traffic/errors. | Calls `next()` internally. |
| `helmet()` | Adds security-related HTTP headers. | Every request. | More exposure to browser/security misconfiguration. | Calls `next()`. |
| `express.json({ limit: "10kb" })` | Parses JSON request bodies. | Requests with JSON body. | `req.body` is undefined; POST/PUT handlers fail. | Calls `next()` after parsing or errors. |
| `cors({ origin, methods })` | Allows frontend origin to call API. | Browser cross-origin requests. | Browser blocks frontend API calls. | Adds CORS headers then continues. |
| `rateLimit(...)` | Reduces abuse/brute force. | Every API request after CORS. | Login/reset endpoints easier to spam. | Continues until limit exceeded; then sends rate-limit response. |
| `authenticate` | Verifies JWT identity. | Protected route only. | `req.user` missing; secure routes unsafe. | Calls `next()` after setting `req.user`. |
| `authorizeRoles` | Enforces role access. | After `authenticate` on role-protected routes. | Volunteers could hit coordinator/admin endpoints. | Calls `next()` if role allowed. |
| `validate` | Rejects bad input before controllers. | Route-specific before controller. | Invalid data reaches business logic/DB. | Replaces parsed data and calls `next()`. |
| `ProtectedRoute` frontend guard | Improves UX by hiding client routes. | Browser routing. | Users can view screens until API rejects actions. | Renders children or redirects. |
| Axios request interceptor | Attaches JWT automatically. | Every frontend API request. | Every service must add token manually. | Returns modified config. |
| Axios response interceptor | Handles expired/invalid auth globally. | Every failed API response. | App may remain in broken auth state after 401. | Clears storage, redirects, rejects promise. |

## 7. Models

### User Model

| Field | Why it exists | Read by | Written by | Index/relationship |
|---|---|---|---|---|
| `username` | Display identity. | dashboard, users list, promotion requests. | registration. | Could index for search later. |
| `email` | Login identity and contact address. | login, forgot/reset, users list. | registration. | `unique: true`; ensure DB index exists when `autoIndex: false`. |
| `passwordHash` | Stores hashed password, never plaintext. | login/reset service. | registration, reset password. | Sensitive field; should not be returned to client. |
| `role` | RBAC: `VOLUNTEER`, `COORDINATOR`, `ADMIN`. | auth token, route guards, user list, promotions. | registration default, approve promotion. | Could index if many role queries. |
| `year` | Academic year. | dashboard/profile/users. | profile update/register optional. | Enum validation. |
| `branch` | Academic branch. | dashboard/profile/users/search. | profile update/register optional. | Could index for filtering/reporting. |
| `div` | Division. | dashboard/profile/users. | profile update/register optional. | Enum validation. |
| `rollNo` | Student roll number. | dashboard/profile/users. | profile update/register optional. | Could be unique with branch/year/div if required by business. |
| `promotionRequests` | Embedded role promotion history. | dashboard, admin promotion queue. | apply promotion, approve/expire status updates. | Embedded because requests are user-owned and small. |
| `promotionRequests.requestedRole` | Target role. | dashboard/admin queue/approval. | apply promotion. | Enum `COORDINATOR` or `ADMIN`. |
| `promotionRequests.appliedAt` | Audit timestamp. | dashboard/admin queue. | apply promotion default. | Useful for sorting/auditing. |
| `promotionRequests.expiresAt` | One-hour request expiry. | pending queue, approval check. | apply promotion. | Could index nested pending/expiry fields. |
| `promotionRequests.status` | Request lifecycle. | dashboard/admin queue. | apply, approve, expire. | Values: `PENDING`, `APPROVED`, `EXPIRED`, `REJECTED`. |
| `resetOtp` | Hashed OTP for reset. | reset password. | forgot password, reset password clears. | Sensitive; null when unused. |
| `resetOtpExpires` | OTP expiry timestamp. | reset password. | forgot password, reset password clears. | Could use TTL-like cleanup later. |
| `activities` | Activity ids user participated in. | MyActivities flow. | add/remove volunteers. | Should ideally be ObjectId array for stronger Mongoose ref behavior. |
| `createdAt`, `updatedAt` | Audit timestamps from Mongoose. | dashboard/profile. | Mongoose. | Useful for reporting. |

Relationships:
- User to Activity is many-to-many.
- User stores activity ids in `activities`.
- Activity stores user ids in `volunteers` and coordinator ids in `coordinators`.
- The app manually keeps both sides in sync.

### Activity Model

| Field | Why it exists | Read by | Written by | Index/relationship |
|---|---|---|---|---|
| `activityName` | Human-readable name. | activity pages, user activities. | create/update activity. | Could index for search. |
| `activityDate` | Date of activity. | activity pages. | create/update activity. | Stored as string; Date would support range queries better. |
| `coordinators` | User ids allowed to manage activity. | my activities query, ownership checks. | create activity. | Should be indexed for coordinator dashboards. |
| `volunteers` | User ids participating. | activity cards, add/remove volunteers, user activity relationship. | create optional, add/remove volunteers. | Could index for reverse lookup. |
| `photosLink` | External photo album link. | activity cards. | create/update activity. | Optional. |
| `hrs` | Hours spent. | activity cards. | create/update activity. | String now; number may be better for analytics. |
| `createdAt`, `updatedAt` | Audit timestamps. | activity lists. | Mongoose. | Sorting uses `createdAt`. |

## 8. Why Services Exist

Controllers are like a restaurant's front counter: they take the order, check the request, and return the answer. Services are like the kitchen manager: they know how the work should be done. Repositories are like the stockroom clerk: they know where the ingredients are stored and how to fetch them.

In DocPilot:
- Controllers should know HTTP.
- Services should know business rules.
- Repositories should know MongoDB.

Why business logic belongs in services:
- `submitUserData` hashes passwords and assigns default role. That rule should be the same whether registration comes from REST, CLI, seed script, or admin panel.
- `applyForPromotion` determines the next role and prevents duplicate active requests. That is a business policy, not an HTTP formatting concern.
- `addVolunteersToActivityService` updates both Activity and User. That workflow is bigger than one database query.

Real company comparison:
- In a payments company, the controller receives "charge card"; the service checks fraud, balance, fees, and idempotency; the repository writes ledger entries.
- In DocPilot, the controller receives "promote user"; the service checks pending request/expiry; the repository updates the User document.

## 9. Why Repositories Exist

Repositories exist so services do not depend directly on Mongoose query syntax everywhere.

Advantages:
- Business logic reads like business logic: `findUserByEmail(email)` instead of `User.findOne({ email })`.
- If DB access changes, fewer files change.
- Queries become easier to test/mock.
- Repeated query patterns stay in one place.

Disadvantages:
- More files and function hopping.
- Thin repositories can feel like ceremony when they only wrap one Mongoose call.
- Cross-repository calls can blur boundaries if not watched.

Why not query Mongo directly from controllers:
- Controllers would mix HTTP, validation assumptions, business rules, and database details.
- Reuse becomes hard. For example, password reset and login both need user lookup.
- Testing controllers becomes harder because every controller also becomes a database component.

## 10. Dependency Graph

### Backend Import Graph

| File | Imports | Imported by |
|---|---|---|
| `backend/server.js` | `http`, `src/app.js`, `src/config/db.js` | npm scripts |
| `backend/src/app.js` | express, helmet, cors, rate limit, `modules/index.js`, Swagger UI/spec, morgan | `server.js` |
| `backend/src/config/db.js` | mongoose, dotenv | `server.js` |
| `backend/src/config/brevo.js` | dotenv | `auth.service.js` |
| `backend/src/config/swagger.js` | swagger-jsdoc | `app.js` |
| `backend/src/middleware/auth.middleware.js` | jsonwebtoken | auth/user/activity routes |
| `backend/src/middleware/role.middleware.js` | none | user/activity routes |
| `backend/src/middleware/validate.middleware.js` | ZodError | auth/user/activity routes |
| `backend/src/validators/common.schemas.js` | zod | auth/user/activity schemas |
| `backend/src/validators/auth/auth.schemas.js` | common schemas | `auth.routes.js` |
| `backend/src/validators/users/user.schemas.js` | common schemas | `user.routes.js` |
| `backend/src/validators/activities/activity.schemas.js` | common schemas | `activity.routes.js` |
| `backend/src/modules/index.js` | express, auth routes, user routes, activity routes | `app.js` |
| `backend/src/modules/auth/auth.routes.js` | express, authenticate, validate, auth controller, auth schemas | `modules/index.js` |
| `backend/src/modules/auth/auth.controller.js` | auth service | `auth.routes.js` |
| `backend/src/modules/auth/auth.service.js` | bcrypt, JWT, crypto, auth repository, Brevo config | `auth.controller.js` |
| `backend/src/modules/auth/auth.repository.js` | User model | `auth.service.js` |
| `backend/src/modules/users/user.routes.js` | express, auth/role/validate middleware, user schemas, user controller | `modules/index.js` |
| `backend/src/modules/users/user.controller.js` | user service | `user.routes.js` |
| `backend/src/modules/users/user.service.js` | user repository | `user.controller.js` |
| `backend/src/modules/users/user.repository.js` | Activity repository, User model | user service, activity service |
| `backend/src/modules/users/user.model.js` | mongoose | auth repository, user repository |
| `backend/src/modules/activities/activity.routes.js` | express, auth/role/validate middleware, activity schemas, activity controller | `modules/index.js` |
| `backend/src/modules/activities/activity.controller.js` | activity service | `activity.routes.js` |
| `backend/src/modules/activities/activity.service.js` | user repository, activity repository | `activity.controller.js` |
| `backend/src/modules/activities/activity.repository.js` | Activity model | activity service, user repository |
| `backend/src/modules/activities/activity.model.js` | mongoose | activity repository |

### Frontend Import Graph

| File | Imports | Imported by |
|---|---|---|
| `frontend/src/main.jsx` | React, ReactDOM, BrowserRouter, QueryClientProvider, Toaster, AuthProvider, App, CSS | `index.html` |
| `frontend/src/App.jsx` | Router, useAuth, ProtectedRoute, layout, pages, Spinner | `main.jsx` |
| `frontend/src/index.css` | Tailwind layers | `main.jsx` |
| `frontend/src/api/axios.js` | axios | AuthContext and services |
| `frontend/src/context/AuthContext.jsx` | React hooks, api, toast | `main.jsx`, `useAuth.js` |
| `frontend/src/hooks/useAuth.js` | AuthContext | App, guards, layout, pages |
| `frontend/src/hooks/useUsers.js` | React Query, userService | Dashboard, Profile, Users, MyActivities, Promotions |
| `frontend/src/hooks/useActivities.js` | React Query, activityService | Activities |
| `frontend/src/services/authService.js` | api | ForgotPassword |
| `frontend/src/services/userService.js` | api | useUsers, Profile, Promotions |
| `frontend/src/services/activityService.js` | api | useActivities, Activities |
| `frontend/src/components/ProtectedRoute.jsx` | Navigate, useAuth, Spinner | App |
| `frontend/src/components/layout/AppLayout.jsx` | useState, Outlet, Sidebar, Topbar | App |
| `frontend/src/components/layout/Sidebar.jsx` | NavLink, lucide icons, useAuth | AppLayout |
| `frontend/src/components/layout/Topbar.jsx` | icons, useAuth, Badge | AppLayout |
| `frontend/src/components/ui/Badge.jsx` | none | Dashboard, Profile, Users, Promotions, Activities, Topbar |
| `frontend/src/components/ui/Card.jsx` | none | Dashboard, Profile, Activities, MyActivities, Promotions |
| `frontend/src/components/ui/DataTable.jsx` | Spinner | Users |
| `frontend/src/components/ui/EmptyState.jsx` | Inbox icon | Activities, MyActivities, Promotions |
| `frontend/src/components/ui/Input.jsx` | forwardRef | Login, Register, ForgotPassword, Profile, Activities |
| `frontend/src/components/ui/Modal.jsx` | useEffect, X icon | Activities |
| `frontend/src/components/ui/Select.jsx` | forwardRef | Profile |
| `frontend/src/components/ui/Spinner.jsx` | none | Many loading states |
| `frontend/src/pages/Login.jsx` | form/Zod/router/icons/useAuth/Input/Spinner | App |
| `frontend/src/pages/Register.jsx` | form/Zod/router/icons/useAuth/Input/Spinner | App |
| `frontend/src/pages/ForgotPassword.jsx` | form/Zod/router/icons/authService/Input/Spinner | App |
| `frontend/src/pages/Dashboard.jsx` | icons/Card/Badge/Spinner/useAuth/useDashboard | App |
| `frontend/src/pages/Profile.jsx` | form/Zod/React Query/toast/icons/UI/useAuth/useDashboard/userService | App |
| `frontend/src/pages/MyActivities.jsx` | icons/UI/useAuth/useUserActivities | App |
| `frontend/src/pages/Activities.jsx` | form/Zod/React Query/toast/icons/UI/useMyActivities/activityService | App |
| `frontend/src/pages/Users.jsx` | useState, Search icon, DataTable, Badge, useUsers | App |
| `frontend/src/pages/Promotions.jsx` | React Query/toast/icons/UI/usePromotionRequests/userService | App |

## 11. Design Patterns Used

- MVC-ish architecture:
  - Models define data shape, controllers handle HTTP, routes map URLs. Services/repositories extend classic MVC with cleaner separation.

- Feature module pattern:
  - Auth, users, and activities each have their own route/controller/service/repository/model files. This helps developers reason by feature.

- Service layer:
  - Business rules live in services. Example: role promotion logic lives in `user.service.js`, not in `user.controller.js`.

- Repository pattern:
  - Database calls live in repositories. Example: `findUserByEmail` hides `User.findOne`.

- Middleware pipeline:
  - Express composes behavior in order: parse, validate, authenticate, authorize, handle.

- Schema validation pattern:
  - Zod schemas define request contracts separately from handlers.

- Role-Based Access Control:
  - Backend `authorizeRoles` and frontend `ProtectedRoute` both use roles to restrict capabilities.

- Context provider pattern:
  - `AuthProvider` makes auth state available across the React tree.

- Custom hook pattern:
  - `useDashboard`, `useUsers`, and `useMyActivities` package data fetching into reusable hooks.

- API service/facade pattern:
  - Frontend services hide raw endpoint details from pages.

- DTO/response shaping:
  - Services return simplified objects instead of raw Mongoose documents. Example: user dashboard hides password and OTP fields.

- Singleton-like model pattern:
  - Mongoose model exports are single model objects reused across repositories.

- Patterns not really used:
  - Dependency Injection: dependencies are imported directly, not injected.
  - Factory Pattern: only `authorizeRoles` and `validate` are middleware factories, not broad object factories.
  - Strategy Pattern: no interchangeable algorithm family is currently modeled.

## 12. Interview Questions And Ideal Answers

1. Why did you use JWT?
   - JWT lets the backend stay stateless. After login, the client sends a signed token, and the API verifies it without storing a session record.

2. Why store JWT in localStorage?
   - It is simple and persists across refreshes. The tradeoff is XSS risk; for higher security, httpOnly secure cookies would be better.

3. Why include role in the JWT?
   - Role is needed on every protected request. Including it avoids a DB lookup for basic role checks, though role changes require issuing a fresh token for perfect accuracy.

4. Why bcrypt?
   - Passwords must never be stored as plaintext. bcrypt is slow by design and includes salting, making brute-force attacks harder.

5. Why hash OTPs?
   - OTPs are temporary but still sensitive. Hashing means a DB leak does not immediately reveal usable reset codes.

6. Why Zod?
   - Zod gives declarative validation and parsing. It rejects invalid request shapes before business logic runs.

7. Why validate both frontend and backend?
   - Frontend validation improves UX. Backend validation is the real security boundary because clients can be bypassed.

8. Why a service layer?
   - Services keep business logic reusable and testable. Controllers stay focused on HTTP.

9. Why a repository layer?
   - Repositories isolate Mongo queries. Services can express intent without knowing query details.

10. Why MongoDB?
    - The data model is document-friendly: users have embedded promotion requests and activities store arrays of participant ids.

11. Why Express?
    - Express is lightweight, flexible, and works well for a modular REST API with middleware.

12. Why ES Modules?
    - Modern JavaScript module syntax keeps imports/exports consistent between frontend and backend.

13. Why Swagger?
    - It documents endpoints close to route definitions and exposes `/api-docs` for developers/testers.

14. Why Helmet?
    - It sets secure HTTP headers by default, reducing common web security risks.

15. Why rate limiting?
    - It reduces brute force and abuse, especially on login and password reset endpoints.

16. Why Morgan?
    - It gives quick request logs during development and helps trace failing API calls.

17. Why Brevo?
    - It provides an external SMTP/email API for password reset OTP delivery without hosting an email server.

18. Why React Query?
    - It handles fetching, caching, loading states, and invalidation after mutations.

19. Why Axios interceptors?
    - They centralize JWT attachment and 401 handling instead of repeating it in every service.

20. Why role-based routes on frontend if backend already checks roles?
    - Frontend guards improve UX and navigation clarity. Backend checks remain the real security control.

21. Why embed promotion requests in User?
    - Promotion requests are user-owned, small, and usually read with the user. Embedding avoids a separate collection for a simple workflow.

22. Why use `$addToSet` for volunteers?
    - It prevents duplicate ids in the volunteers array and user activities array.

23. Why use controllers at all?
    - Controllers are the boundary between HTTP and application logic. They format responses and status codes.

24. Why keep models separate from repositories?
    - Models define schema; repositories define application-specific queries. Keeping them separate avoids adding query clutter to schema files.

25. What would you improve first?
    - Add tests and central error handling, add JWT expiry, ensure DB indexes exist, and use transactions for cross-collection activity/user updates.

## 13. Senior Engineer Follow-Up Questions

- Why does JWT have no `expiresIn`?
  - Answer: It simplifies initial auth, but I would add expiration and refresh/login renewal for production security.

- How does logout invalidate a token?
  - Answer: Currently it does not invalidate server-side; logout removes the token client-side. For high-security use cases I would add token blacklist or short-lived access tokens.

- What happens if a user's role changes but their old token still says the old role?
  - Answer: Their token can be stale. A short token expiry or role lookup on sensitive routes would solve this.

- Why is `autoIndex: false` used while email relies on `unique: true`?
  - Answer: `autoIndex: false` is common in production to avoid runtime index builds, but indexes must be created separately through migrations or DB setup.

- Why are ids stored as `String` with `ref` instead of `ObjectId`?
  - Answer: It works for string ids, but ObjectId types would be more idiomatic and enable stronger Mongoose population/ref behavior.

- What happens if adding volunteers updates Activity but fails updating one User?
  - Answer: Data can become inconsistent. MongoDB transactions would be the production-grade fix.

- Why does deleting an activity not remove it from users?
  - Answer: It is a current consistency gap. It becomes a problem when users see stale activity ids.

- Why are route names like `/getUsers` instead of RESTful `/users`?
  - Answer: They are explicit and easy for beginners, but REST naming would be cleaner as the API matures.

- Why do some controllers do ownership checks?
  - Answer: It is understandable at current size, but policy logic could move into services or authorization helpers for reuse.

- Why does frontend register allow 6-character password while backend requires 8?
  - Answer: That is an inconsistency. Backend is authoritative; frontend should match it for better UX.

- Why is `activityDate` stored as string?
  - Answer: It simplifies form handling, but Date type would be better for sorting, filtering, and analytics.

- Why no central error handler?
  - Answer: Controllers currently catch errors individually. A central error middleware would reduce repetition and standardize responses.

- How are admins created?
  - Answer: The code promotes coordinators to admins, but the first admin likely needs manual DB setup or seed script.

- Is frontend route protection secure?
  - Answer: It is UX protection only. Backend `authenticate` and `authorizeRoles` are the actual security controls.

## 14. Architectural Strengths

- Clear backend layering: routes, controllers, services, repositories, models.
- Feature-based backend modules make auth/users/activities easy to navigate.
- Zod validation rejects bad input early.
- JWT authentication is centralized in middleware.
- RBAC is reusable through `authorizeRoles`.
- Passwords and OTPs are hashed.
- Forgot-password response avoids obvious email enumeration.
- React Query keeps server-state management cleaner than manual `useEffect` everywhere.
- Axios interceptors centralize token handling.
- Frontend services keep endpoint URLs out of most pages.
- Reusable UI components reduce visual duplication.
- Swagger docs are attached close to route definitions.

## 15. Architectural Weaknesses And Tradeoffs

- No automated tests.
  - Weak because regressions in auth, roles, and volunteer sync are easy to miss.
  - Tradeoff: Faster early development.
  - Problem point: When multiple developers change features.

- JWT has no expiry.
  - Weak because stolen tokens may remain valid indefinitely.
  - Tradeoff: Simpler login flow.
  - Problem point: Production or real user accounts.

- Logout is client-side only.
  - Weak because server does not invalidate tokens.
  - Tradeoff: Stateless API simplicity.
  - Problem point: Compromised tokens or shared devices.

- No central error middleware.
  - Weak because responses are repetitive and inconsistent.
  - Tradeoff: Explicit local handling is easy to understand.
  - Problem point: More modules and error types.

- Cross-collection updates lack transactions.
  - Weak because Activity and User can go out of sync.
  - Tradeoff: Simpler code.
  - Problem point: Partial failures, network errors, concurrent updates.

- Email uniqueness may rely on an index that is not auto-created.
  - Weak because `unique: true` is not validation by itself.
  - Tradeoff: `autoIndex: false` avoids production startup index builds.
  - Problem point: New database without manually created indexes.

- IDs are stored as strings.
  - Weak because ObjectId relationships are more idiomatic.
  - Tradeoff: Simpler JSON handling.
  - Problem point: Population, type consistency, advanced queries.

- Some controller logic is business/policy logic.
  - Weak because ownership checks may be duplicated later.
  - Tradeoff: Easy to read in the route handler.
  - Problem point: More activity permissions.

- Route naming is action-based.
  - Weak because REST conventions are less clear.
  - Tradeoff: Beginner-friendly endpoint names.
  - Problem point: Public API or larger client ecosystem.

- Frontend/backend validation mismatch.
  - Weak because frontend may accept a password backend rejects.
  - Tradeoff: Independent schemas are easy to write.
  - Problem point: User frustration and duplicated maintenance.

- No pagination for users/activities.
  - Weak because large collections can slow responses.
  - Tradeoff: Fine for small student projects.
  - Problem point: Hundreds/thousands of users or activities.

- Environment variables are not validated at startup.
  - Weak because missing `JWT_SECRET`, `MONGO_URI`, or Brevo settings fail later.
  - Tradeoff: Less setup code.
  - Problem point: Deployment.

## 16. Learning Roadmap

Read in this order:

1. `backend/server.js`
   - It is the smallest backend entrypoint and shows the app starts after DB connection.

2. `backend/src/app.js`
   - It teaches the global Express pipeline.

3. `backend/src/modules/index.js`
   - It shows how feature modules are mounted.

4. `backend/src/middleware/validate.middleware.js`
   - Validation affects nearly every write route.

5. `backend/src/middleware/auth.middleware.js`
   - Understand how `req.user` appears.

6. `backend/src/middleware/role.middleware.js`
   - Understand role restrictions.

7. `backend/src/validators/common.schemas.js`
   - Learn shared schema pieces.

8. `backend/src/validators/auth/auth.schemas.js`
   - Learn auth request contracts.

9. `backend/src/modules/users/user.model.js`
   - User is the central model for auth, roles, profile, reset, promotions, and activities.

10. `backend/src/modules/auth/auth.routes.js`
    - See auth endpoints and middleware order.

11. `backend/src/modules/auth/auth.controller.js`
    - See how HTTP maps to auth services.

12. `backend/src/modules/auth/auth.service.js`
    - Learn password/JWT/OTP logic.

13. `backend/src/modules/auth/auth.repository.js`
    - See DB calls backing auth.

14. `backend/src/validators/users/user.schemas.js`
    - Learn profile/promotion validation.

15. `backend/src/modules/users/user.routes.js`
    - See all user and promotion endpoints.

16. `backend/src/modules/users/user.controller.js`
    - See user HTTP handlers.

17. `backend/src/modules/users/user.service.js`
    - Learn promotion and profile business rules.

18. `backend/src/modules/users/user.repository.js`
    - Learn user DB operations and activity lookup.

19. `backend/src/modules/activities/activity.model.js`
    - Learn activity document shape.

20. `backend/src/validators/activities/activity.schemas.js`
    - Learn activity request contracts.

21. `backend/src/modules/activities/activity.routes.js`
    - See activity endpoint protection.

22. `backend/src/modules/activities/activity.controller.js`
    - See activity HTTP handlers and ownership checks.

23. `backend/src/modules/activities/activity.service.js`
    - Learn volunteer synchronization logic.

24. `backend/src/modules/activities/activity.repository.js`
    - Learn activity DB operations.

25. `backend/src/config/brevo.js`
    - Understand external email integration after auth reset flow.

26. `backend/src/config/swagger.js`
    - Understand API docs after routes make sense.

27. `frontend/src/main.jsx`
    - See frontend providers.

28. `frontend/src/App.jsx`
    - Learn route map and frontend role guards.

29. `frontend/src/api/axios.js`
    - Understand token attachment.

30. `frontend/src/context/AuthContext.jsx`
    - Understand frontend session lifecycle.

31. `frontend/src/services/*.js`
    - Map frontend calls to backend endpoints.

32. `frontend/src/hooks/*.js`
    - Understand React Query caching.

33. `frontend/src/components/ProtectedRoute.jsx`
    - Understand frontend route protection.

34. `frontend/src/components/layout/*.jsx`
    - Learn shell/navigation.

35. `frontend/src/components/ui/*.jsx`
    - Learn reusable UI primitives.

36. `frontend/src/pages/Login.jsx`, `Register.jsx`, `ForgotPassword.jsx`
    - Learn auth UI flows.

37. `frontend/src/pages/Dashboard.jsx`, `Profile.jsx`
    - Learn profile and promotion UI.

38. `frontend/src/pages/MyActivities.jsx`, `Activities.jsx`
    - Learn volunteer/activity UI flows.

39. `frontend/src/pages/Users.jsx`, `Promotions.jsx`
    - Learn coordinator/admin workflows.

This order is optimal because it starts with the backend request pipeline, then one feature end to end, then the central models, then the frontend shell, and finally the individual user workflows.

## 17. One-Sitting Project Explanation

DocPilot is a full-stack NSS activity management system. The frontend is a React single-page app. The backend is an Express API using MongoDB through Mongoose. The backend is organized around three features: auth, users, and activities.

The backend starts at `server.js`. It connects to MongoDB with `connectDB()`, creates an HTTP server around the Express app, and listens on `PORT` or 5000. The Express app in `app.js` applies global middleware: request logging, security headers, JSON parsing, CORS, and rate limiting. Then it mounts all API routes under `/api` and Swagger docs under `/api-docs`.

The `/api` router in `modules/index.js` delegates to three feature routers. `/auth` handles register, login, logout, forgot password, and reset password. `/users` handles dashboard profile, profile updates, user lists, user activities, promotion requests, and promotion approval. `/activity` handles coordinator activity management.

Each backend feature follows the same mental model:

```text
Route decides URL and middleware.
Controller handles HTTP.
Service handles business rules.
Repository handles database queries.
Model defines MongoDB shape.
```

Auth creates users, verifies passwords, signs JWTs, and handles OTP password reset. Passwords are hashed with bcrypt. Reset OTPs are also hashed and expire after 10 minutes. Forgot-password intentionally returns a generic success message so attackers cannot easily discover registered emails.

Users are the central entity. A user has identity fields, a role, optional academic profile fields, embedded promotion requests, reset OTP fields, and an activities array. Promotion is a workflow on the user: volunteers can request coordinator, coordinators can request admin, admins are the top role. Requests expire after one hour and must be approved by an admin.

Activities belong to coordinators and include volunteers. Activity management is coordinator-only. When volunteers are added to an activity, the service updates both the Activity document and each User document. That is why the activity service calls both activity and user repositories.

The frontend starts at `main.jsx`. It wraps the app in BrowserRouter, React Query, AuthProvider, and a toast system. `App.jsx` defines public routes and protected app routes. The frontend protects screens using `ProtectedRoute`, but the backend remains the real security boundary.

AuthContext owns login/logout/session restoration. Axios owns token attachment and global 401 handling. Services own endpoint URLs. Hooks own React Query fetching. Pages own form state and UI behavior.

If you need to explain this project in an interview, say:

"DocPilot uses a layered Express backend and a React SPA frontend. Requests enter Express through global middleware, then a feature router, then validation/auth/role middleware, then controllers. Controllers delegate business rules to services, services call repositories, and repositories use Mongoose models. The frontend mirrors that separation with pages, hooks, services, Axios, and AuthContext. The main business workflows are JWT auth, OTP password reset via Brevo, user profile and promotion workflow, and coordinator-managed activities with volunteer tracking."

That is the mental map of the whole system.
