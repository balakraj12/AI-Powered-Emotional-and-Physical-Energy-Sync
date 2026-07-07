# production-Grade REST API Documentation

This document outlines the design, structures, and endpoints of the **Energy Sync REST API Engine** built with Node.js, Express, TypeScript, and Mongoose. 

The application utilizes a **Controller → Service → Repository → Model** architecture pattern with centralized error handlers, query parsers, and input sanitization layers powered by **Zod**.

---

## 🔑 Authentication Protocol

All secure endpoints require a standard JWT access token passed via the `Authorization` header.
```http
Authorization: Bearer <your_jwt_access_token>
```

---

## 📋 1. Task Management APIs

Manages user-specific tasks mapped against somatic energies and mood profiles.

### List Tasks (with Query Filters, Pagination, Sorting & Search)
* **Endpoint:** `GET /api/tasks`
* **Access:** Secure (Protected)
* **Query Parameters:**
  * `page` (default: `1`): The page offset.
  * `limit` (default: `10`): Max number of items per page.
  * `sortBy` (default: `createdAt`): Sort field (`title`, `dueDate`, `createdAt`).
  * `sortOrder` (default: `desc`): Sort order (`asc` | `desc`).
  * `completed` (optional): Filter tasks by completion (`true` | `false`).
  * `energyRequired` (optional): Filter tasks by level (`Low` | `Medium` | `High`).
  * `vibeRequired` (optional): Filter by required mood (`Calm`, `Focused`, `Stressed`, `Energetic`, `Tired`).
  * `search` (optional): Perform regex text searches matching against titles.

* **Response Example (`200 OK`):**
  ```json
  {
    "success": true,
    "items": [
      {
        "id": "t-1",
        "title": "Define SaaS database schemas in MongoDB",
        "energyRequired": "High",
        "vibeRequired": "Focused",
        "completed": false,
        "dueDate": null,
        "createdAt": "2026-06-24T09:22:44.000Z",
        "updatedAt": "2026-06-24T09:22:44.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
  ```

### Get Task By ID
* **Endpoint:** `GET /api/tasks/:id`
* **Access:** Secure (Protected)
* **Response Example (`200 OK`):**
  ```json
  {
    "success": true,
    "task": {
      "id": "t-1",
      "title": "Define SaaS database schemas in MongoDB",
      "energyRequired": "High",
      "vibeRequired": "Focused",
      "completed": false,
      "dueDate": null,
      "createdAt": "2026-06-24T09:22:44.000Z"
    }
  }
  ```

### Create Task
* **Endpoint:** `POST /api/tasks`
* **Access:** Secure (Protected)
* **Request Body Validation Rules (Zod):**
  * `title` (string, required, length 1-100)
  * `energyRequired` (string enum: `'Low' | 'Medium' | 'High'`, optional, default `'Medium'`)
  * `vibeRequired` (string enum: `'Calm' | 'Focused' | 'Stressed' | 'Energetic' | 'Tired'`, required)
  * `dueDate` (string/ISO formatted, optional, nullable)
* **Request Body Example:**
  ```json
  {
    "title": "Audit system cluster configs",
    "energyRequired": "High",
    "vibeRequired": "Focused",
    "dueDate": "2026-07-01T12:00:00.000Z"
  }
  ```
* **Response Example (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Task created successfully",
    "task": {
      "id": "t-847291",
      "title": "Audit system cluster configs",
      "energyRequired": "High",
      "vibeRequired": "Focused",
      "completed": false,
      "dueDate": "2026-07-01T12:00:00.000Z",
      "createdAt": "2026-06-24T09:24:00.000Z"
    }
  }
  ```

### Update Task
* **Endpoint:** `PUT /api/tasks/:id`
* **Access:** Secure (Protected)
* **Request Body Validation Rules (Zod):** (All fields optional)
  * `title`, `energyRequired`, `vibeRequired`, `completed` (boolean), `dueDate` (nullable)
* **Request Body Example:**
  ```json
  {
    "completed": true
  }
  ```
* **Response Example (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Task updated successfully",
    "task": {
      "id": "t-1",
      "completed": true
    }
  }
  ```

### Delete Task
* **Endpoint:** `DELETE /api/tasks/:id`
* **Access:** Secure (Protected)
* **Response Example (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Task deleted successfully"
  }
  ```

---

## 🫁 2. Session Management APIs

Tracks breathing, meditation, and bio-sync sessions. Saves logs and updates user profile stats dynamically.

### List Sessions (with Query Filters, Pagination, Sorting & Search)
* **Endpoint:** `GET /api/sessions`
* **Access:** Secure (Protected)
* **Query Parameters:**
  * `page` (default: `1`) | `limit` (default: `10`)
  * `sortBy` (`createdAt` | `duration` | `rating`) | `sortOrder` (`asc` | `desc`)
  * `rating` (optional, 1-5)
  * `emotionBefore` / `emotionAfter` (optional)
  * `minDuration` / `maxDuration` (optional, seconds)
  * `search` (optional, matches against `notes`)

* **Response Example (`200 OK`):**
  ```json
  {
    "success": true,
    "items": [
      {
        "id": "s-1",
        "duration": 1500,
        "emotionBefore": "Stressed",
        "physicalBefore": 4,
        "emotionAfter": "Calm",
        "physicalAfter": 6,
        "notes": "Completed MongoDB setup block. Stress level decreased nicely.",
        "rating": 5,
        "createdAt": "2026-06-24T05:22:14.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
  ```

### Log Session
Completing a session automatically increments the user's `totalMinutesSynced` and steps up their login/session streak!
* **Endpoint:** `POST /api/sessions`
* **Access:** Secure (Protected)
* **Request Body Validation Rules (Zod):**
  * `duration` (number, min: 10)
  * `emotionBefore` / `emotionAfter` (enum, required)
  * `physicalBefore` / `physicalAfter` (number, 1-10, required)
  * `notes` (string, max: 500, optional)
  * `rating` (number, 1-5, required)
* **Request Body Example:**
  ```json
  {
    "duration": 600,
    "emotionBefore": "Tired",
    "physicalBefore": 3,
    "emotionAfter": "Focused",
    "physicalAfter": 8,
    "notes": "Excellent box breathing block. Realigned energy matrices.",
    "rating": 5
  }
  ```
* **Response Example (`210 Created`):**
  ```json
  {
    "success": true,
    "message": "Sync session logged successfully",
    "session": {
      "id": "s-93821",
      "duration": 600,
      "emotionBefore": "Tired",
      "physicalBefore": 3,
      "emotionAfter": "Focused",
      "physicalAfter": 8,
      "notes": "Excellent box breathing block. Realigned energy matrices.",
      "rating": 5,
      "createdAt": "2026-06-24T09:25:00.000Z"
    },
    "user": {
      "username": "balakraj46",
      "totalMinutesSynced": 130,
      "currentStreak": 5
    }
  }
  ```

---

## 📈 3. Somatic Analytics APIs

Manages the daily score aggregation log data used to render linear trends and charts.

### Fetch Somatic Logs
* **Endpoint:** `GET /api/analytics`
* **Access:** Secure (Protected)
* **Response Example (`200 OK`):**
  ```json
  {
    "success": true,
    "logs": [
      {
        "id": "l-1",
        "date": "Mon",
        "emotionScore": 7,
        "physicalScore": 6,
        "focusScore": 75,
        "productivityScore": 80
      }
    ]
  }
  ```

### Log Daily Biometrics (Upsert)
Logs or replaces the day's record.
* **Endpoint:** `POST /api/analytics`
* **Access:** Secure (Protected)
* **Request Body Validation Rules (Zod):**
  * `date` (string, required)
  * `emotionScore` (number, 1-10)
  * `physicalScore` (number, 1-10)
  * `focusScore` (number, 1-100)
  * `productivityScore` (number, 1-100)
* **Request Body Example:**
  ```json
  {
    "date": "Mon",
    "emotionScore": 8,
    "physicalScore": 7,
    "focusScore": 85,
    "productivityScore": 82
  }
  ```
* **Response Example (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Daily biometric log recorded successfully",
    "log": {
      "id": "l-1",
      "date": "Mon",
      "emotionScore": 8,
      "physicalScore": 7,
      "focusScore": 85,
      "productivityScore": 82
    }
  }
  ```

---

## 🔔 4. Notifications & Smart Insights APIs

Manages system-generated notifications and somatic routine prompts.

### Get Notifications (Filtering, Pagination & Search)
* **Endpoint:** `GET /api/notifications`
* **Access:** Secure (Protected)
* **Query Parameters:**
  * `category` (`productivity` | `wellness` | `exercise` | `warning`)
  * `completed` / `read` (`true` | `false`)
  * `search` (optional)

* **Response Example (`200 OK`):**
  ```json
  {
    "success": true,
    "items": [
      {
        "id": "ins-1",
        "category": "productivity",
        "title": "Optimal Strategic Flow Sync",
        "description": "Your physical energy is high and mind is focused.",
        "actionableStep": "Schedule a 45-minute distraction-free coding session.",
        "estimatedTime": "45 mins",
        "completed": false,
        "read": false
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 10
  }
  ```

### Update Notification Status (Mark Completed or Read)
* **Endpoint:** `PUT /api/notifications/:id`
* **Access:** Secure (Protected)
* **Request Body Example:**
  ```json
  {
    "completed": true,
    "read": true
  }
  ```
* **Response Example (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Notification status updated successfully"
  }
  ```

### Mark All As Read
* **Endpoint:** `PUT /api/notifications/mark-all-read`
* **Access:** Secure (Protected)
* **Response Example (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "All notifications marked as read"
  }
  ```

---

## ⚙️ 5. User Preferences APIs

Governs user customization toggles and calibration multipliers.

### Get User Preferences
* **Endpoint:** `GET /api/preferences`
* **Access:** Secure (Protected)
* **Response Example (`200 OK`):**
  ```json
  {
    "success": true,
    "preferences": {
      "notificationsEnabled": true,
      "audioBreathsEnabled": true,
      "sensitivity": 5,
      "theme": "dark"
    }
  }
  ```

### Update User Preferences
* **Endpoint:** `PUT /api/preferences`
* **Access:** Secure (Protected)
* **Request Body Validation Rules (Zod):**
  * `notificationsEnabled` (boolean, optional)
  * `audioBreathsEnabled` (boolean, optional)
  * `sensitivity` (number, 1-10, optional)
  * `theme` (enum: `'dark' | 'light'`, optional)
* **Request Body Example:**
  ```json
  {
    "sensitivity": 7,
    "notificationsEnabled": false
  }
  ```
* **Response Example (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Calibration thresholds and controls updated successfully",
    "preferences": {
      "notificationsEnabled": false,
      "audioBreathsEnabled": true,
      "sensitivity": 7,
      "theme": "dark"
    }
  }
  ```

---

## 🛠️ Validation Errors Handling

When an invalid request payload is sent, the Zod validation layer returns a `400 Bad Request` with an explicit list of validation issues:

* **Response Example (`400 Bad Request`):**
  ```json
  {
    "success": false,
    "message": "Validation failed",
    "errors": [
      {
        "field": "sensitivity",
        "message": "Number must be less than or equal to 10"
      }
    ]
  }
  ```
