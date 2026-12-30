
# Traffic Violation & Challan Management System

## Overview

The Traffic Violation & Challan Management System is a web-based application designed to manage vehicle records, traffic violations and challan information.

Police officers issue a challan directly against a vehicle number when they stop someone on the road. Anyone can then enter a vehicle number to see its paid and unpaid challans, without creating an account.

The application uses role-based authentication for officers and MongoDB to maintain and retrieve records.

## Features

### Police Portal
- Secure police officer login.
- Issue a challan in one form: vehicle number, driver details, violation, location, fine and due date.
- Search challan records by vehicle number.
- Update challan payment status.
- View dashboard statistics.

### Challan Lookup (public)
- Enter a vehicle number; no registration or sign-in.
- View the history of paid and unpaid challans.
- View the total amount due.
- Driver and officer details are never returned.

### Authentication and Security
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected officer routes.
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

The landing page hero, the sign-in screen and the police dashboard use a motorcycle modelled and rendered in Blender (`blender/traffic_violation_hero_working1.blend`). It is a 120-frame turntable stored as transparent WebP images in `client/public/bike-sequence/`, and is drawn on a canvas:

- **Landing page:** the bike turns as you scroll (GSAP ScrollTrigger).
- **Sign in and police dashboard:** the bike idles in a slow loop. Drag it, or use the left and right arrow keys, to turn it.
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

Create a `.env` file inside the server directory using `.env.sample` as a reference.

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

### Deployment

- **Backend (Render):** root directory `server`, build command `npm install && npm run build`, start command `npm start`. Set `MONGO_URI` and `JWT_SECRET`, and allow Render to reach the database under Network Access in MongoDB Atlas.
- **Frontend (Vercel):** root directory `client`. Set `VITE_API_URL` to the backend's address ending in `/api`, for example `https://your-service.onrender.com/api`, then redeploy. The value is baked in at build time.

### Upgrading an existing database

If the database holds challans from the earlier vehicle and violation workflow, run this once from the server directory before using the new version:

```bash
npm run migrate
```

It copies the vehicle and violation details onto each challan and drops the old indexes. Without it, issuing new challans fails with a duplicate key error. Back up the database first.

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
| POST | /api/auth/login | Officer login |
| GET | /api/auth/me | Get authenticated user |
| GET | /api/auth/police-check | Check police access |

### Challans

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/challans/lookup/:registrationNumber | Challan history  |
| POST | /api/challans | Issue a challan (police) |
| GET | /api/challans | Retrieve all challans (police) |
| PATCH | /api/challans/:id/pay | Update payment status (police) |

## Important Notes

- Anyone who knows a vehicle number can see its challan history. Driver and officer details are not included.
- Police accounts are created through a controlled backend script.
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

Core authentication, challan issuing, public challan lookup and the police dashboard have been implemented.
