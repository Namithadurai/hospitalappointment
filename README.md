# 🏥 MediBook — Hospital Appointment Booking System (v2)

Full-stack Hospital Appointment System with **role-based access**, **doctor availability management**, **appointment auto-rescheduling**, and **real-time patient notifications**.

**Stack:** React.js + Tailwind CSS + Node.js + Express + MongoDB + JWT

---

## 🗄️ Database: `hospital_db`

| Collection      | Description                                      |
|-----------------|--------------------------------------------------|
| `admins`        | Admin accounts (created by other admins)         |
| `patients`      | Patient accounts (self-registered)               |
| `doctors`       | Doctor profiles with availability status         |
| `slots`         | Appointment time slots per doctor                |
| `appointments`  | Bookings with postponement history               |
| `notifications` | Patient notifications (auto + manual)            |

---

## ⚙️ Prerequisites

- [Node.js](https://nodejs.org/) v16+
- [MongoDB](https://www.mongodb.com/) running locally, or a MongoDB Atlas URI
- npm

---

## 🚀 Setup & Run

### Step 1 — Backend

```bash
cd hospital-app/backend
npm install
```

Edit `.env` if needed:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/hospital_db
JWT_SECRET=hospital_super_secret_jwt_key_2024
JWT_EXPIRE=7d
```

```bash
npm run dev        # starts on http://localhost:5000
```

### Step 2 — Frontend (new terminal)

```bash
cd hospital-app/frontend
npm install
npm start          # opens http://localhost:3000
```

### Step 3 — Create First Admin

On the **Login page**, click **"Create default admin (first-time setup only)"**

Or via terminal:
```bash
curl -X POST http://localhost:5000/api/auth/seed-admin
```

**Default Admin:** `admin@hospital.com` / `Admin@123`

---

## 👥 User Roles

### 🔐 Admin
- Logs in via the shared login page
- Full access to Admin Dashboard with 7 tabs:
  - **Overview** — live stats, recent appointments
  - **Doctors** — add, edit, delete doctors; toggle availability
  - **Slots** — create appointment slots with conflict prevention
  - **Appointments** — view all, update status (Booked→Confirmed→Completed), cancel
  - **Patients** — view and manage all registered patients
  - **Admins** — create and delete other admin accounts *(admin-only)*
  - **Notifications** — send manual notifications to patients

### 🧑‍💼 Patient
- Self-registers at `/register` (patient-only form)
- Books appointments from admin-created doctor slots
- Receives automatic notifications for changes
- Dashboard shows upcoming appointments + postponement alerts
- Views appointment history with timeline and reschedule info

---

## 🔄 Doctor Unavailability & Auto-Rescheduling

When an admin marks a doctor as **unavailable**:

1. All `Booked` / `Confirmed` appointments for that doctor are found
2. For each appointment, the system looks for the **next available unbooked slot** for the same doctor
3. If a future slot exists → **appointment is automatically rescheduled** + patient notified via notification
4. If no future slot exists → **appointment is cancelled** + patient notified
5. When the doctor is marked **available again** → all patients with rescheduled appointments are notified

---

## 📡 API Reference

### Auth
| Method | Endpoint              | Access  | Description                    |
|--------|-----------------------|---------|--------------------------------|
| POST   | /api/auth/register    | Public  | Patient self-registration      |
| POST   | /api/auth/login       | Public  | Login (admin or patient)       |
| GET    | /api/auth/profile     | Auth    | Get logged-in user             |
| POST   | /api/auth/seed-admin  | Public  | Create first admin (once only) |
| POST   | /api/auth/admin       | Admin   | Create new admin account       |
| GET    | /api/auth/admins      | Admin   | List all admins                |
| DELETE | /api/auth/admins/:id  | Admin   | Delete an admin                |

### Doctors
| Method | Endpoint                    | Access  | Description                        |
|--------|-----------------------------|---------|------------------------------------|
| POST   | /api/doctors                | Admin   | Create doctor                      |
| GET    | /api/doctors                | Public  | List (filter by specialization)    |
| GET    | /api/doctors/:id            | Public  | Single doctor                      |
| PUT    | /api/doctors/:id            | Admin   | Update doctor                      |
| DELETE | /api/doctors/:id            | Admin   | Delete doctor                      |
| PUT    | /api/doctors/:id/availability | Admin | Toggle availability + auto-reschedule |

### Slots
| Method | Endpoint              | Access  | Description                  |
|--------|-----------------------|---------|------------------------------|
| POST   | /api/slots            | Admin   | Create slot (conflict check) |
| GET    | /api/slots/all        | Admin   | All slots                    |
| GET    | /api/slots/:doctor_id | Public  | Slots for a doctor           |
| DELETE | /api/slots/:id        | Admin   | Delete slot                  |

### Appointments
| Method | Endpoint                       | Access   | Description              |
|--------|--------------------------------|----------|--------------------------|
| POST   | /api/appointments              | Patient  | Book appointment         |
| GET    | /api/appointments/my           | Patient  | My appointments          |
| GET    | /api/appointments/all          | Admin    | All appointments         |
| GET    | /api/appointments/stats        | Admin    | Dashboard stats          |
| DELETE | /api/appointments/:id          | Auth     | Cancel appointment       |
| PUT    | /api/appointments/:id/status   | Admin    | Update status            |

### Notifications
| Method | Endpoint                    | Access  | Description                  |
|--------|-----------------------------|---------|------------------------------|
| GET    | /api/notifications/my       | Patient | Get my notifications         |
| PUT    | /api/notifications/read-all | Patient | Mark all read                |
| PUT    | /api/notifications/:id/read | Patient | Mark one read                |
| DELETE | /api/notifications/:id      | Patient | Delete notification          |
| POST   | /api/notifications/send     | Admin   | Send manual notification     |

---

## 🖥️ Pages

| Route                           | Page                     | Role     |
|---------------------------------|--------------------------|----------|
| `/login`                        | Login (all roles)        | Public   |
| `/register`                     | Patient Registration     | Public   |
| `/dashboard`                    | Patient Dashboard        | Patient  |
| `/doctors`                      | Doctor Listing           | Auth     |
| `/doctors/:id/availability`     | Doctor Slots             | Auth     |
| `/book/:doctorId/:slotId`       | Book Appointment         | Patient  |
| `/history`                      | Appointment History      | Patient  |
| `/admin`                        | Full Admin Dashboard     | Admin    |

---

## ✅ Features Checklist

- [x] Role-based auth: Admin and Patient with separate dashboards
- [x] Admin creates/edits/deletes doctors
- [x] Admin creates time slots (overlap conflict prevention)
- [x] Admin toggles doctor availability with reason and date
- [x] Auto-reschedule appointments when doctor unavailable
- [x] Auto-cancel when no future slots available
- [x] Patient notification bell (live polling every 30s)
- [x] Mark notifications read / delete notifications
- [x] Admin sends manual notifications to any patient
- [x] Patient dashboard shows postponement alerts prominently
- [x] Appointment history shows original + new slot info
- [x] Patient filters doctors by specialization / availability
- [x] Printable appointment slip (window.print)
- [x] JWT auth with role middleware
- [x] express-validator on all inputs
- [x] Admin creates more admin accounts
- [x] Admin cannot delete their own account
