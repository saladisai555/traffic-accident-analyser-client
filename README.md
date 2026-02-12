# Accident Dashboard

Real-time accident severity prediction and monitoring dashboard using Next.js 16 and FastAPI backend.

## Features

- User authentication with email verification
- Interactive HERE maps with traffic overlay
- Real-time accident severity prediction
- Manual prediction form with validation
- Accident hotspot visualization
- Weather and traffic condition monitoring

## Tech Stack

- Next.js 16 (App Router)
- React 19 with React Compiler
- TypeScript
- TanStack Query v5
- Axios
- Leaflet with React Leaflet
- Tailwind CSS v4
- HERE Maps API

## Getting Started

1. Install dependencies:
```bash
pnpm install
```

2. Set up environment variables in `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_HERE_API_KEY=your_here_api_key
```

3. Start the development server:
```bash
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── dashboard/          # Dashboard page with map
│   ├── login/              # Login page
│   ├── predict/            # Manual prediction page
│   ├── register/           # Registration page
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page (redirects to dashboard)
│   └── providers.tsx       # React Query and Auth providers
├── components/
│   ├── Header.tsx          # Navigation header
│   ├── HereMap.tsx         # HERE map with traffic overlay
│   ├── HotspotList.tsx     # Accident hotspots list
│   ├── LoginForm.tsx       # Login form component
│   ├── PredictForm.tsx     # Prediction form with validation
│   ├── PredictionCard.tsx  # Prediction result display
│   ├── ProtectedRoute.tsx  # Route protection wrapper
│   └── RegisterForm.tsx    # Registration form component
├── contexts/
│   └── AuthContext.tsx     # Authentication context
├── lib/
│   ├── api.ts              # Axios instance with interceptors
│   └── constants.ts        # App constants and validation rules
└── types/
    └── api.ts              # TypeScript type definitions
```

## API Integration

The frontend integrates with the FastAPI backend at `http://localhost:8000`:

- **Authentication**: `/auth/register`, `/auth/login`, `/auth/verify-otp`, `/auth/me`
- **Prediction**: `/predict/` (full prediction with user inputs)
- **Dashboard**: `/dashboard/predict-location`, `/dashboard/hotspots`

## Environment Variables

- `NEXT_PUBLIC_API_URL`: Backend API base URL
- `NEXT_PUBLIC_HERE_API_KEY`: HERE Maps API key for map tiles and traffic overlay

## Authentication Flow

1. Register with email, password, and location
2. Verify email with OTP code
3. Login to receive JWT token
4. Token stored in localStorage
5. Auto-redirect to login on 401 errors

## Map Features

- HERE base map tiles
- Real-time traffic overlay
- Clickable accident hotspots
- Location selection for predictions
- Default center: Visakhapatnam (17.6868, 83.2185)
- User location centering (if provided)

## Prediction Features

- 7 user input fields required
- Weather data fetched from backend
- Traffic data fetched from backend
- Client-side validation
- Real-time severity prediction
- Probability distribution display
- Alert email feature (backend implementation pending)
