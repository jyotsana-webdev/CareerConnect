# CareerConnect – Job & Internship Portal

CareerConnect is a full-stack web application designed to connect job seekers with recruiters through a centralized platform for discovering job opportunities and internships. It provides separate dashboards for students, recruiters, and administrators to manage the recruitment process efficiently.

## Project Overview

CareerConnect aims to simplify the job and internship search process by providing an interactive platform where students can explore opportunities, recruiters can publish openings and manage applications, and administrators can oversee platform activities.

## Features

### Student / Job Seeker
- User registration and login
- Browse job and internship opportunities
- Search and explore available listings
- View job and internship details
- Apply for opportunities
- Manage profile
- Track application status

### Recruiter
- Recruiter registration and login
- Manage company-related information
- Post job and internship opportunities
- Edit and manage postings
- View applications received
- Update application statuses

### Admin
- Dedicated admin login and dashboard
- Manage students and users
- Manage recruiters
- Manage jobs and internships
- Manage applications
- View platform activity and statistics

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js

### Database
- MongoDB

### Authentication & Tools
- JSON Web Token (JWT)
- bcrypt
- Postman
- Git & GitHub

## Project Structure

```text
CareerConnect/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── styles/
│   │   └── utils/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── server.js
│   └── package.json
```

## Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/jyotsana-webdev/CareerConnect.git
cd CareerConnect
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure the required environment variables using `.env.example` as a reference.

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

The backend requires environment variables for configuration, including:

- MongoDB connection string
- JWT secret
- Server port

Never commit your actual `.env` file or private credentials to GitHub.

## Project Status

CareerConnect is an academic MCA minor project and is currently under development.

## Author

**Jyotsana**  
MCA Student | Aspiring Full-Stack Web Developer
