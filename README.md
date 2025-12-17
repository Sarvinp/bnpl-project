# BNPL Full-Stack Project

A full-stack TypeScript application with React frontend and Node.js/Express backend.

## Project Structure

```
bnpl-project/
├── backend/          # Node.js + Express + TypeScript
│   ├── src/
│   │   └── index.ts
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/         # React + TypeScript
│   ├── src/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   └── index.tsx
│   ├── public/
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. The `.env` file is already created. You can modify it if needed.

4. Start development server:
   ```bash
   npm run dev
   ```

   Backend runs on `http://localhost:5000`

### Frontend Setup

1. Open a **new terminal** and navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies (if not already installed):
   ```bash
   npm install
   ```

3. Start development server:
   ```bash
   npm start
   ```

   Frontend runs on `http://localhost:3000` and will automatically open in your browser.

## Available Scripts

### Backend Scripts
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production (outputs to `dist/`)
- `npm start` - Start production server (requires build first)
- `npm run type-check` - Type check without building

### Frontend Scripts
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests

## API Endpoints

### Backend API (`http://localhost:5000/api`)

- `GET /api/health` - Health check endpoint
- `GET /api/data` - Sample data endpoint

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **TypeScript** - Type-safe JavaScript
- **ts-node-dev** - Development server with hot reload
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

### Frontend
- **React** - UI library
- **TypeScript** - Type-safe JavaScript
- **CSS3** - Modern styling

## Development Tips

1. **Hot Reloading**: Both servers support hot reloading. Changes automatically reflect in the browser.
2. **Type Safety**: Take advantage of TypeScript's type checking for better code quality.
3. **CORS**: The backend is configured to allow CORS requests from the frontend.

## Next Steps

- Add database integration (MongoDB, PostgreSQL, etc.)
- Add authentication (JWT, OAuth, etc.)
- Add more API endpoints
- Enhance the frontend UI
- Add state management (Redux, Zustand, etc.)
- Add testing (Jest, React Testing Library, etc.)

## License

ISC
