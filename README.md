# Vasool – Smart Payment Reminder & Collection Management System

> A full-stack web application that helps businesses efficiently manage customer dues, payment collections, and financial records through a secure, intuitive, and scalable platform.

![React](https://img.shields.io/badge/React-Frontend-blue)
![Node.js](https://img.shields.io/badge/Node.js-Backend-green)
![Express](https://img.shields.io/badge/Express.js-API-black)
![MySQL](https://img.shields.io/badge/MySQL-Database-orange)
![JWT](https://img.shields.io/badge/JWT-Authentication-red)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## 📖 Overview

**Vasool** is a modern payment reminder and collection management system designed for small businesses, retailers, agencies, distributors, and service providers. The application simplifies credit sales management by enabling users to track customer balances, record payments, monitor outstanding dues, and gain business insights through an interactive dashboard.

The project was developed using a full-stack JavaScript architecture with a focus on scalability, clean code, responsive design, and secure authentication.

---

## ✨ Key Features

* Secure user authentication using JWT
* Customer registration and management
* Payment recording and due tracking
* Customer ledger with transaction history
* Business dashboard with real-time statistics
* Search, filter, and sort customer records
* Responsive design for desktop and mobile devices
* RESTful API architecture
* MySQL database integration
* Clean and modular project structure

---

## 🏗️ System Architecture

```text
Client (React + Vite)
        │
        │ REST API
        ▼
Server (Node.js + Express)
        │
        ▼
     MySQL Database
```

---

## 🛠️ Technology Stack

### Frontend

* React.js
* TypeScript
* Vite
* Tailwind CSS
* React Router
* Axios

### Backend

* Node.js
* Express.js
* JWT Authentication
* bcrypt
* CORS
* dotenv

### Database

* MySQL

### Development Tools

* Git
* GitHub
* VS Code
* Postman

### Deployment

* Frontend: Vercel
* Backend: Render

---

## 📂 Folder Structure

```text
vasool/
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── config/
│   └── package.json
│
├── database/
│   └── schema.sql
│
├── README.md
└── .gitignore
```

---

## 🚀 Getting Started

### Clone the Repository

```bash
git clone https://github.com/your-username/vasool.git
```

### Navigate to the Project

```bash
cd vasool
```

### Install Dependencies

#### Frontend

```bash
cd client
npm install
```

#### Backend

```bash
cd ../server
npm install
```

---

## ⚙️ Environment Variables

Create a `.env` file inside the backend directory.

```env
PORT=5000

DB_HOST=your_database_host
DB_PORT=3306
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=your_database_name

JWT_SECRET=your_secret_key
```

---

## ▶️ Running the Application

### Backend

```bash
npm run dev
```

### Frontend

```bash
npm run dev
```

Open your browser and visit:

```
http://localhost:5173
```

---

## 📸 Application Preview

Include screenshots of the following pages:

* Login Page
* Dashboard
* Customer Management
* Add Customer
* Ledger
* Payment History
* Reports

---

## 🔒 Security

* JWT-based authentication
* Password encryption
* Protected API routes
* Environment variable configuration
* Server-side validation

---

## 📈 Future Improvements

* WhatsApp payment reminders
* Email notifications
* Automated reminder scheduling
* Invoice generation (PDF)
* QR code payment support
* Export reports (PDF/Excel)
* Multi-user role management
* Business analytics dashboard
* Cloud storage for invoices
* Mobile application

---

## 🧪 Future Scope

Vasool can be extended into a SaaS platform that supports multiple businesses with independent workspaces, subscription plans, analytics, automated communication, and cloud-based data management.

---

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a new feature branch.
3. Commit your changes.
4. Push to your branch.
5. Open a Pull Request.

---

## 📄 License

This project is licensed under the MIT License.

---

## 👩‍💻 Author

**N. Dhivija**

B.Tech (Computer Science & Engineering – AI & ML)

GitHub: https://github.com/dhivija2038

---

### ⭐ Support

If you found this project helpful, consider giving it a **Star** on GitHub. Your support is appreciated and helps showcase the project to others.
