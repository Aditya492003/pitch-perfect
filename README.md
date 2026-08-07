# Pitch Perfect - Turf Booking Platform ⚽🏏

Pitch Perfect is a modern web application designed for booking sports turfs, managing slots, and handling online payments seamlessly.

## 🚀 Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL (Neon Serverless DB)
- **Authentication**: Clerk
- **Payments**: Stripe Integration

---

## 🛠️ Getting Started & Local Setup

Follow these steps to set up the project locally for development.

### 1. Prerequisites
- Node.js (v18+ recommended)
- npm or yarn

### 2. Clone the Repository
```bash
git clone https://github.com/Aditya492003/pitch-perfect.git
cd pitch-perfect
```

### 3. Environment Variables Setup

Create your environment configuration files based on the sample files provided:

#### **Frontend Setup**
Copy `.env.example` to `.env.local` in the project root directory:
```bash
cp .env.example .env.local
```
Fill in your credentials in `.env.local`:
```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key_here
```

#### **Backend Setup**
Copy `backend/.env.example` to `backend/.env`:
```bash
cp backend/.env.example backend/.env
```
Fill in your credentials in `backend/.env`:
```env
PORT=5000
DATABASE_URL=postgresql://user:password@host/neondb?sslmode=require
CLERK_SECRET_KEY=your_clerk_secret_key_here
STRIPE_SECRET_KEY=your_stripe_secret_key_here
```

---

## 💻 Running the Application

### 1. Install Dependencies
Install dependencies for both frontend and backend:

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### 2. Start Development Servers

#### **Start Backend Server**
```bash
cd backend
npm run dev
```

#### **Start Frontend App**
In a new terminal:
```bash
npm run dev
```

Open your browser at `http://localhost:5173` to view the app.

---

## 📄 Database Setup
To initialize the database schema, run the SQL script located at `neon-schema.sql` on your PostgreSQL database (Neon DB console).

---

## 🤝 Contributing
Feel free to open issues or submit pull requests to improve the platform!
