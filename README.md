# SwiftParcel – Courier Booking & Tracking System

**ITUE301: Advanced Web Development Frameworks**  
**Open-Book Practical Examination – Set A**  
**Charotar University of Science and Technology (CHARUSAT)**  
**Chandubhai S. Patel Institute of Technology (CSPIT)**

---

## 1. Project Overview

SwiftParcel is a web-based Courier Booking and Tracking System developed to simplify parcel booking, tracking, and delivery management.

The system allows customers to register, log in, book courier parcels, calculate delivery charges, and track parcel status. It also provides an agent dashboard to manage parcel hubs and update delivery statuses.

The application uses a React frontend, Node.js and Express backend, and MongoDB database.

## 2. Objectives

- Provide an easy-to-use courier booking platform.
- Allow customers to book and track parcels online.
- Calculate parcel charges dynamically based on weight and delivery type.
- Provide secure authentication using JWT.
- Allow agents to manage hubs and parcel delivery status.
- Improve API performance through caching.
- Implement asynchronous notifications using EventEmitter.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend build tool |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | MongoDB object modelling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Node-cache | API response caching |
| EventEmitter | Asynchronous event handling |
| CSS | User interface styling |
| Thunder Client | API testing |

## 4. Project Structure

```text
SwiftParcel/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── package.json
│   └── server.js
│
├── screenshots/
├── .env.example
├── .gitignore
└── README.md
```

*Note: The folder structure may vary depending on the final implementation.*

## 5. Main Features

### Customer Features
- Customer registration and login.
- Secure authentication using JWT.
- Book a new courier parcel.
- Select source and destination hubs.
- Enter parcel weight and delivery type.
- View automatically calculated delivery charges.
- View personal parcel booking history.
- Track parcel delivery status.
- Cancel eligible bookings.

### Agent Features
- Secure agent access.
- View parcel information.
- Manage hub availability.
- Update parcel delivery status.
- Monitor parcel progress.

### Backend Features
- RESTful API architecture.
- JWT authentication middleware.
- Role-based authorization.
- Request logging middleware.
- Input validation.
- Centralized error handling.
- Response caching.
- Asynchronous event notifications.

## 6. Parcel Charge Calculation

The parcel delivery charge is calculated using the following formula:

**Base Charge:**

```text
Base Charge = 50 + (20 × Parcel Weight)
```

**Final Charge:**

```text
Standard Delivery = Base Charge

Express Delivery = Base Charge × 1.5
```

The weight is measured in kilograms. The backend calculates the final charge to prevent users from submitting an arbitrary price.

## 7. Parcel Status Flow

A parcel follows the delivery status sequence:

```text
Booked
   |
   v
Picked Up
   |
   v
In Transit
   |
   v
Delivered
```

A booking can be cancelled when it is still in the eligible booked state, subject to ownership verification.

## 8. API Endpoints

Base URL:

```text
http://localhost:5000/api/v1
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a customer |
| POST | `/auth/login` | Login a customer |

### Hub Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/hubs` | Get available hubs |
| PATCH | `/hubs/:id` | Update hub information |

### Parcel Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/parcels` | Book a parcel |
| GET | `/parcels/my` | Get customer's parcels |
| PATCH | `/parcels/:id/cancel` | Cancel a parcel |
| PATCH | `/parcels/:id/status` | Update parcel status |

Protected endpoints require a valid JWT token.

## 9. Installation and Setup

### Prerequisites

Install the following software:

- Node.js
- MongoDB Community Server or MongoDB Atlas
- MongoDB Compass (optional, for database viewing)
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/24it013-jpg/-itue301-exam-24it013-A.git
```

```bash
cd -itue301-exam-24it013-A
```

### Step 2: Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure the required environment variables, including:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

### Step 3: Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

*The commands above assume the generated project uses these folders and npm scripts. Adjust them if your actual project structure differs.*

## 10. Caching Implementation

The backend uses Node-cache to temporarily store frequently requested hub information.

- Cache duration: 60 seconds.
- Cache miss: Data is fetched from MongoDB and stored.
- Cache hit: Cached data is returned.
- Hub updates invalidate the relevant cache.

The API response includes an `X-Cache` header to indicate whether the response was served from cache.

## 11. Event-Driven Notification System

Node.js EventEmitter is used to handle parcel booking notifications asynchronously.

When a parcel is booked:

1. The parcel is saved in MongoDB.
2. A `parcel-booked` event is emitted.
3. A notification listener processes the event asynchronously.
4. The booking API does not wait for the simulated notification to finish.

This helps keep the booking response independent of notification processing.

## 12. Testing

The API can be tested using Thunder Client in Visual Studio Code.

Suggested testing sequence:

1. Register a customer.
2. Login and obtain a JWT token.
3. Fetch available hubs.
4. Book a parcel.
5. Retrieve personal parcel bookings.
6. Test parcel cancellation.
7. Update parcel status using an authorized agent.
8. Test caching by repeating the hub request.

Frontend pages should also be tested for navigation, authentication, form validation, and role-based access.

## 13. Future Scope

- Real-time parcel tracking using WebSockets.
- Email and SMS notifications.
- Online payment gateway integration.
- Google Maps integration.
- Delivery partner mobile application.
- Redis-based distributed caching.
- Message queue integration for scalable notifications.

## 14. Conclusion

SwiftParcel provides a simple and efficient solution for courier booking and parcel tracking. It demonstrates the practical implementation of modern web development technologies, REST APIs, authentication, database management, middleware, caching, and event-driven programming.

The project helps improve the courier booking process by providing a centralized platform for customers and delivery agents.

---

## 15. Project Information

| Field | Details |
|---|---|
| Project Name | SwiftParcel |
| Subject Code | ITUE301 |
| Subject | Advanced Web Development Frameworks |
| Examination | Open-Book Practical Examination |
| Set | A |
| Student Roll Number | 24IT013 |
| Batch | A |
| University | CHARUSAT |
| Institute | CSPIT |
| GitHub Repository | https://github.com/24it013-jpg/-itue301-exam-24it013-A.git |

**Developed as part of the ITUE301 Practical Examination, Academic Year 2026–27.**