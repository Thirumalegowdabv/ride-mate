# RideMate — Peer-to-Peer Auto & Cab Ride-Sharing Platform

RideMate is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application built to help daily commuters share **Auto** and **Cab** rides along overlapping routes. Users can host rides, request to join with a custom pickup point, verify gender safety preferences, and unlock phone numbers only after host approval.

---

## 1. Problem Statement & Core Workflows

### Practical Problem Solved
Commuters traveling along the same route often pay full individual fares for autos or cabs because they lack a structured way to coordinate shared rides. At the same time, sharing rides with strangers raises safety concerns, and posting phone numbers publicly on open boards exposes personal contact details to unverified users.

### Core User Workflows
1. **Registration & Login:** Users create an account and sign in using JWT-based authentication.
2. **Hosting a Ride:** A host creates a ride post specifying pickup hub, destination, departure date and time, vehicle type (`Auto` or `Cab`), total seats, total fare (automatically split per seat), optional landmark notes, and host gender tag.
3. **Browsing & Filtering Rides:** Riders search the Ride Board by pickup hub or destination, filter by ride status, and use quick-filter pills (`All Rides`, `Auto`, `Cab`, `Female Host`).
4. **Join-Request & Approval Flow:** Riders submit a join request with their custom pickup point and gender tag. The host reviews pending requests and approves or declines them. Approving a request decrements available seats and updates the ride status to `full` when seats reach zero.
5. **Privacy-Gated Contact Reveal:** Host phone numbers and gender details remain hidden from unapproved users and unlock only after a join request is approved.
6. **Trip Completion & History:** Hosts mark finished trips as `completed` (or delete open listings). Completed trips stay accessible in **My Trips** for trip history.

---

## 2. Features & Functionality

* **JWT Authentication & Route Middleware:** Account registration, login, session persistence via React Context, and Express middleware (`protect` and `optionalProtect`).
* **Ride Board Search & Quick Filters:** Combined filtering across pickup hub, destination, ride status (`open`, `full`, `completed`, `cancelled`), and quick-filter pills (`All Rides`, `Auto`, `Cab`, `Female Host`).
* **Request-Based Seat Management:** Riders submit custom pickup locations; hosts approve or decline requests directly from the Ride Board or My Trips.
* **Safety & Privacy Controls:**
  * `Male` / `Female` safety tagging for both hosts and riders.
  * Server-side response filtering strips host phone numbers and gender details from public `GET /api/rides` responses until a rider's request is approved.
* **Ride Lifecycle & History:**
  * Automatic seat-count updates and `open` / `full` status transitions.
  * Host action to mark rides `completed`, plus rider option to leave a ride before completion.
* **Validation & Error Handling:** Mongoose schema validation, input checks in controllers, centralized Express error middleware, and UI feedback alerts.

---

## 3. Technologies Used

* **Frontend:** React.js (Vite), React Context API, CSS3
* **Backend:** Node.js, Express.js
* **Database:** MongoDB, Mongoose ODM
* **Authentication & Security:** JSON Web Tokens (JWT), bcrypt, `dotenv`
* **Development & AI Tooling:** Visual Studio Code, Git, GitHub, **Code0 VS Code Extension** (`frigga.code0`)

---

## 4. Application Architecture

RideMate separates the React single-page frontend (`client/`) from the RESTful Express and MongoDB backend (`server/`).

### Folder Structure
```text
ride-mate/
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── components/
│       │   ├── CreateRideModal.jsx
│       │   ├── Navbar.jsx
│       │   ├── RequestList.jsx
│       │   └── RideCard.jsx
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── pages/
│       │   ├── AuthPage.jsx
│       │   ├── MyTrips.jsx
│       │   └── RideBoard.jsx
│       ├── services/
│       │   └── api.js
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── docs/
│   ├── approved-contact-reveal.png
│   ├── auth-login.jpg
│   ├── hosted-trips.png
│   ├── post-ride-modal.png
│   └── ride-board.png
└── server/
    ├── .env.example
    ├── app.js
    ├── server.js
    ├── package.json
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── authController.js
    │   └── rideController.js
    ├── middleware/
    │   ├── authMiddleware.js
    │   └── errorHandler.js
    ├── models/
    │   ├── RidePost.js
    │   └── User.js
    └── routes/
        ├── authRoutes.js
        └── rideRoutes.js
```

### Key API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/rides` | Public (`optionalProtect`) | Fetch rides with privacy filtering based on caller approval status |
| `POST` | `/api/rides` | Protected | Create a new Auto or Cab ride listing |
| `POST` | `/api/rides/:id/join` | Protected | Submit a join request with pickup point and rider gender tag |
| `PATCH` | `/api/rides/:id/requests/:requestId/approve` | Protected (Host) | Approve a pending join request and decrement available seats |
| `PATCH` | `/api/rides/:id/requests/:requestId/decline` | Protected (Host) | Decline a pending join request |
| `PATCH` | `/api/rides/:id/complete` | Protected (Host) | Mark an active ride as `completed` |
| `DELETE` | `/api/rides/:id/leave` | Protected (Rider) | Withdraw from a requested or joined ride |
| `DELETE` | `/api/rides/:id` | Protected (Host) | Delete a ride listing |

---

## 5. Setup & Installation Instructions

### Prerequisites
* **Node.js** (v18+) and **npm**
* **MongoDB** (local MongoDB service or MongoDB Atlas URI)
* **Git**

### Step 1: Clone the Repository
```bash
git clone [https://github.com/Thirumalegowdabv/ride-mate.git](https://github.com/Thirumalegowdabv/ride-mate.git)
cd ride-mate
```

### Step 2: Configure Environment Variables
Create `.env` files from the provided templates and add your local credentials:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
* In `server/.env`, configure `PORT`, `MONGO_URI`, and `JWT_SECRET`.
* In `client/.env`, configure `VITE_API_URL` to point to your backend server (e.g., `http://localhost:5000/api`).

### Step 3: Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

---

## 6. Instructions to Run the Application

Open two terminal windows from the project root directory:

### Terminal 1 — Start the Backend Server
```bash
cd server
npm run dev
```

### Terminal 2 — Start the Frontend Client
```bash
cd client
npm run dev
```

Open the local URL displayed by Vite (typically `http://localhost:5173`) in your browser.

---

## 7. Screenshots & Application Walkthrough

### 1. User Authentication
Sign in with mobile number and password or create a new commuter account.

![RideMate Sign In](./docs/auth-login.jpg)

### 2. Ride Board & Pre-Approval Privacy
Browse available rides using Pickup Hub search, Destination search, Status dropdown, and quick-filter pills (`All Rides`, `Auto`, `Cab`, `Female Host`). Before approval, the host's phone number and gender tag remain hidden from unapproved users.

![Ride Board and Quick Filters](./docs/ride-board.png)

### 3. Posting a Ride
Hosts select vehicle type (`Auto` or `Cab`), gender safety tag (`Male` or `Female`), pickup hub, destination, departure date/time, seat count, total fare, and optional pickup landmarks.

![Post a Ride Modal](./docs/post-ride-modal.png)

### 4. Host Trip Management & Approved Riders
In **My Trips**, hosts view completed and active rides alongside approved riders and their contact details.

![My Trips Hosted Rides and Approved Riders](./docs/hosted-trips.png)

### 5. Post-Approval Contact Reveal & Completed Lifecycle
Once a join request is approved by the host, the rider's **My Trips** view unlocks the host's gender tag and contact number and reflects the `Ride Completed` status.

![Request Approved Contact Reveal](./docs/approved-contact-reveal.png)

---

## 8. AI Development Experience (Code0 VS Code Extension)

I used the **Code0 VS Code Extension** (`frigga.code0`) during planning, implementation, and debugging to accelerate full-stack development while independently validating business logic, privacy rules, and UI state transitions in Chrome and MongoDB.

### Specific Development Tasks Using Code0

1. **Join-Request Schema & Seat Lifecycle (`server/models/RidePost.js` & `server/controllers/rideController.js`)**
   * **How Code0 helped:** Assisted in designing the `joinRequests` subdocument structure (storing rider ID, custom pickup point, rider gender tag, and `pending`/`approved`/`declined` status) and drafting the approval/decline controller logic.
   * **What I independently verified:** Tested edge cases in the app—blocking hosts from joining their own rides, preventing duplicate pending requests from the same user, and verifying that approving the last available seat reduces `availableSeats` to `0` and changes status from `open` to `full`.
   * **Final outcome:** Accurate seat-count updates and join-request persistence in MongoDB.

2. **Server-Side Contact Privacy Filtering (`server/middleware/authMiddleware.js` & `server/controllers/rideController.js`)**
   * **How Code0 helped:** Helped structure `optionalProtect` middleware so `GET /api/rides` stays accessible to unauthenticated visitors while attaching `req.user` when a valid JWT is present.
   * **What I independently verified:** Inspected raw JSON payloads in Chrome DevTools Network tab across three states (logged out, logged-in unapproved requester, and approved rider/host) to confirm phone numbers and gender tags were excluded for unauthorized viewers and returned only after approval.
   * **Final outcome:** Backend-enforced contact privacy rather than relying only on frontend hiding.

3. **Frontend Component Modularization (`RideCard.jsx`, `RequestList.jsx`, `MyTrips.jsx`)**
   * **How Code0 helped:** Assisted in splitting ride presentation (`RideCard.jsx`), host request approval controls (`RequestList.jsx`), and trip history (`MyTrips.jsx`) into separate React components.
   * **What I independently verified:** Tested all state actions in Chrome (requesting to join, leaving a ride, approving/declining requests, marking rides complete, and deleting rides) to confirm UI buttons and seat counts updated properly without stale state.
   * **Final outcome:** Maintainable component structure with clear action controls for hosts and riders.

4. **Ride Board Search & Quick-Filter Pills (`client/src/pages/RideBoard.jsx`)**
   * **How Code0 helped:** Generated a structured implementation plan for client-side `useMemo` filtering across pickup hubs, destinations, ride status, and quick-filter pills (`All Rides`, `Auto`, `Cab`, `Female Host`). When Code0 reached its daily tool limit before writing the file, I reviewed the generated plan and implemented the filter pills directly in `RideBoard.jsx`.
   * **What I independently verified:** Tested combinations of text searches, status filters, and quick-filter pills in Chrome, and confirmed `Reset Filters` restores the default open-rides view.
   * **Final outcome:** Fast multi-criteria filtering on the Ride Board without extra API calls.

---

## 9. Known Limitations & Future Improvements

* **In-Memory Board Filtering:** `RideBoard.jsx` filters pickup hub, destination, vehicle type, and host gender on the client via `useMemo`. Moving these filters and pagination to server-side MongoDB queries would improve scalability for larger datasets.
* **Manual Refresh for Other Active Sessions:** State updates immediately for the user performing an action, while other open sessions require a refresh to see new requests or approvals. Adding WebSockets (Socket.io) would enable real-time updates.
* **Text-Based Location Search:** Pickup hubs and destinations currently match by text substring rather than map coordinates or autocomplete.