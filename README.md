# MVP Service Booking Platform

A functional prototype for a service booking platform, built with **Flutter** (Web & Mobile) and **Node.js** (Backend).

## 🚀 How to Run

### Backend (Node.js)
1.  Navigate to the `backend` directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the server:
    ```bash
    node index.js
    ```
    The backend will run on `http://localhost:3001`.

### Frontend (Flutter)
1.  Navigate to the `frontend` directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    flutter pub get
    ```
3.  Start the app (choose Chrome for Web or an Emulator for Mobile):
    ```bash
    flutter run
    ```
    - **Note for Android Emulator**: The app automatically uses `10.0.2.2:3001` for the backend.
    - **Note for Web/Desktop**: The app automatically uses `localhost:3001`.

---

## 📝 1. Prompt Log
Documentation of AI assistance per requirement.

### Backend Development
- **Prompt**: "Create a Node.js Express server with JWT authentication. Implement CRUD endpoints for services, and endpoints for booking management (create, view, and update status). Support role-based access for Admins (manage services/all bookings) and Users (manage own bookings). Use a JSON file for persistence and include CORS support."
- **Assistant Guidance**: Helped structure the mock DB (`db.json`) and implement the `authenticateToken` middleware with JWT.

### Frontend Development
- **Prompt**: "Build a Flutter app compatible with Web and Mobile. Implement state management using Provider. Create screens for: Login/Signup, Home (Service Discovery), Service Detail (Date/Time picker), User Bookings, and an Admin Dashboard (Service Management and full Booking schedule overview)."
- **Assistant Guidance**: Advised on using `kIsWeb` for dynamic `baseUrl` handling between $localhost$ and $10.0.2.2$.

### Database Creation
- **Prompt**: "Define a normalized JSON schema for a service booking platform that manages Users (Id, Name, Email, Role), Services (Id, Name, Description, Price, Duration), and Bookings (Id, UserId, UserName, ServiceId, Date, Time, Status)."
- **Assistant Guidance**: Structured `db.json` with initial mock data for general consultations and haircuts.

---

## 🛠️ Features
- **User Role**: Signup/Login, Browse Services, Book Slots, Manage History.
- **Admin Role**: Dashboard, Full Service CRUD (Create, Edit, Delete), Manage All Bookings.
- **Persistence**: JSON-based mock database (`backend/db.json`).
- **Real-time**: Refresh button in Admin panel to pull latest data.

---

## 🌐 Netlify Deployment
Detailed instructions are in `netlify_deployment_guide.md`.
- **Backend**: Converted to Netlify Functions using `serverless-http`.
- **Frontend**: Configured for static hosting with SPA routing logic.

🌍 Live URLs:
Frontend App: https://sage-frangipane-4da52f.netlify.app
Backend API: https://benevolent-froyo-3489b0.netlify.app/api/services
🔗 GitHub Repositories:
Frontend: manojkumawat003/proCreaterFrontend
Backend: manojkumawat003/proCreaterBackend
