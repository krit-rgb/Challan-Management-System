
# Traffic Violation & Challan Management System

## Overview

The Traffic Violation & Challan Management System is a web-based application designed to manage vehicle records, traffic violations and challan information.

The system provides separate interfaces for police officers and vehicle owners. Police officers can manage vehicle registrations, record traffic violations, generate challans and update payment records. Vehicle owners can view information related to their own vehicles, violations and challans.

The application uses role-based authentication and MongoDB to maintain and retrieve records.

## Features

### Police Portal
- Secure police officer login.
- View registered vehicles.
- Register vehicles against vehicle owners.
- Record traffic violations.
- View violation records.
- Generate challans against recorded violations.
- Set fine amounts and due dates.
- Update challan payment status.
- View dashboard statistics.

### Vehicle Owner Portal
- User registration and login.
- View registered vehicles associated with their account.
- View personal traffic violation history.
- View challan records.
- Check pending and paid challans.
- View total pending fine amount.

### Authentication and Security
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control.
- Protected application routes.
- Backend filtering of user-specific records.
- Controlled creation of police accounts.

## Technology Stack

### Frontend
- React.js
- TypeScript
- Vite
- React Router
- Axios
- CSS

### Backend
- Node.js
- Express.js
- TypeScript
- Mongoose

### Database
- MongoDB Atlas

### Additional Tools
- Git and GitHub
- Visual Studio Code
- Postman
- Blender
- GSAP and ScrollTrigger

## Interface and 3D Motorcycle

The landing page hero, the sign-in screens and both dashboards use a motorcycle modelled and rendered in Blender (`blender/traffic_violation_hero_working1.blend`). It is a 120-frame turntable stored as transparent WebP images in `client/public/bike-sequence/`, and is drawn on a canvas:

- **Landing page:** the bike turns as you scroll (GSAP ScrollTrigger).
- **Sign in, register and dashboards:** the bike idles in a slow loop. Drag it, or use the left and right arrow keys, to turn it.
- **Reduced motion:** with `prefers-reduced-motion` the hero does not pin or scrub.

To regenerate the frames after changing the Blender scene, see the usage notes at the top of `blender/tools/render_bike_frames.py` and `blender/tools/crop_bike_frames.py`.

## Project Architecture

The application follows a client-server architecture.

1. The React frontend provides the user interface.
2. Axios communicates with the Express REST API.
3. Express routes requests to the appropriate controllers.
4. Middleware verifies authentication and user roles.
5. Mongoose communicates with MongoDB.
6. The backend returns the requested records to the frontend.

## Installation and Setup

### Prerequisites
- Node.js
- npm
- MongoDB Atlas account or MongoDB instance

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd capstone
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

```bash
cd ../server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the server directory using `.env.example` as a reference.

Configure:
- PORT
- MONGO_URI
- JWT_SECRET

### 5. Start the backend

From the server directory:

```bash
npm run dev
```

### 6. Start the frontend

Open another terminal:

```bash
cd client
npm run dev
```

Open the local Vite URL displayed in the terminal.

### 7. Create a police account

Configure the POLICE_NAME, POLICE_EMAIL and POLICE_PASSWORD variables in the backend environment file.

Run:

```bash
npm run create:police
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a vehicle owner |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get authenticated user |
| GET | /api/auth/police-check | Check police access |

### Vehicles

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/vehicles | Register vehicle (police) |
| GET | /api/vehicles | Retrieve accessible vehicles |

### Violations

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/violations | Record violation (police) |
| GET | /api/violations | Retrieve accessible violations |

### Challans

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/challans | Generate challan (police) |
| GET | /api/challans | Retrieve accessible challans |
| PATCH | /api/challans/:id/pay | Update payment status (police) |

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/users | Retrieve vehicle owners (police) |

## Important Notes

- Public registration creates normal vehicle-owner accounts only.
- Police accounts are created through a controlled backend script.
- Vehicle owners can access only records associated with their accounts.
- Challan payment status is manually updated in the current implementation.
- No actual payment gateway is integrated.
- Traffic violations are recorded by authorised police officers; automatic AI-based violation detection is not implemented.

## Future Scope

- Integration with verified and updated traffic penalty schedules.
- Online payment gateway integration.
- PDF challan generation and downloading.
- Email and SMS notifications.
- Advanced search, filtering and reporting.
- Optional AI-assisted traffic violation detection.

## Project Status

Core authentication, vehicle management, violation management, challan management and role-specific dashboards have been implemented.
