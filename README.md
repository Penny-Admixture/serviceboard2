# ServiceBoard UI

A web-based dashboard for managing and monitoring local development services. This application consists of a React frontend and a Node.js backend.

## How to Run

### Prerequisites

- [Node.js](https://nodejs.org/) (which includes npm)
- Your local services (PostgreSQL, ComfyUI, etc.) installed and configured as specified in `src/constants.ts`.

### 1. Install Dependencies

Open a terminal in the project's root directory and run:

```bash
npm install
```

This will install all the necessary packages for both the frontend and the backend. You only need to do this once.

### 2. Start the Application

To run both the backend server and the frontend development server at the same time, use the following command:

```bash
npm run dev
```

This command does two things:
1.  Starts the backend server on `http://localhost:4000`.
2.  Starts the React frontend with Vite on `http://localhost:5173` (or another available port), which should automatically open in your browser.

You can now use the interface to start and stop your local services.