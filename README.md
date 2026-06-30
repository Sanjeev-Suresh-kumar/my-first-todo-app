# Todo App — Full Stack (React + Express + MySQL) on AWS

A full stack todo list application built from scratch as a learning project covering the complete web development lifecycle — from frontend UI to cloud deployment.

**Live demo:** `http://<your-aws-ip>` *(replace with your current AWS public IP, or remove this line if the instance is stopped)*

---

## Overview

This project demonstrates a complete production-style deployment pipeline:

- A **React** single-page application for the user interface
- A **Node.js / Express** REST API backend
- A **MySQL** database for persistent storage
- **Apache** configured as a reverse proxy in front of both the static frontend and the API
- Deployed on an **AWS EC2** instance (Ubuntu), with environment-based configuration and process management via **PM2**

---

## Architecture

```
Browser
   |
   |  HTTP (port 80)
   v
Apache (reverse proxy)
   |--- serves React build files directly
   |--- forwards /api/* requests to:
   v
Express API (port 5000, managed by PM2)
   |
   |  SQL queries
   v
MySQL (port 3306)
```

Key design decisions:

- **Reverse proxy pattern:** Apache is the only publicly exposed entry point (port 80). The Express API (port 5000) and MySQL (port 3306) are not reachable from the internet — only from within the same server. This keeps the internal architecture hidden and reduces attack surface.
- **Environment-based configuration:** Database credentials are never hardcoded. They're loaded via `dotenv` from a `.env` file that is excluded from version control.
- **Process management:** The Express server is run under PM2 so it survives SSH disconnects, restarts automatically on crashes, and comes back up automatically on server reboot.
- **Least privilege database access:** The application connects to MySQL using a dedicated `todoapp` user with permissions scoped only to its own database — never the MySQL root account.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (functional components, hooks) |
| Backend | Node.js, Express |
| Database | MySQL |
| Web server / reverse proxy | Apache (`mod_proxy`, `mod_proxy_http`) |
| Process manager | PM2 |
| Hosting | AWS EC2 (Ubuntu 24.04 LTS) |
| Security | IAM users with least-privilege policies, Security Groups, environment variables |

---

## Features

- Create todos with a title and description
- View all todos, fetched live from MySQL on page load
- Data persists permanently — refreshing or reopening the browser does not lose data
- Clean separation between frontend, backend, and database, each independently deployable

---

## Project Structure

```
my-todo-app/
├── frontend/          # React application
│   ├── src/
│   │   ├── App.js     # Main component: state, API calls, UI
│   │   └── App.css
│   └── package.json
│
├── backend/           # Express API
│   ├── server.js      # API endpoints + MySQL connection
│   ├── .env            # Local only — not committed (see .gitignore)
│   └── package.json
│
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/todos` | Returns all todos |
| POST | `/api/todos` | Creates a new todo (`title`, `description`) |

---

## Running Locally

**Prerequisites:** Node.js, npm, MySQL installed locally.

**1. Clone the repository**
```bash
git clone https://github.com/<your-username>/my-todo-app.git
cd my-todo-app
```

**2. Set up the database**
```sql
CREATE DATABASE my_first_db_app;
USE my_first_db_app;

CREATE TABLE todos1 (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT FALSE
);
```

**3. Configure and start the backend**
```bash
cd backend
npm install
```
Create a `.env` file in `backend/`:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=my_first_db_app
PORT=5000
```
```bash
node server.js
```

**4. Start the frontend**
```bash
cd ../frontend
npm install
npm start
```

The app will be available at `http://localhost:3000`, with the API running at `http://localhost:5000`.

---

## Deployment Summary

The production deployment on AWS follows these steps:

1. Launch an EC2 instance (Ubuntu 24.04 LTS, t3.micro)
2. Install Node.js, MySQL, and Apache on the server
3. Create the database, table, and a dedicated least-privilege MySQL user
4. Upload backend code and the React production build (`npm run build`) via SCP
5. Run the Express API under PM2 for persistence across reboots
6. Configure Apache to serve the React build and reverse-proxy `/api/*` to Express
7. Lock down Security Groups so only ports 80 (HTTP) and 22 (SSH, restricted to a known IP) are exposed

---

## What This Project Demonstrates

- Building a REST API and connecting it to a relational database
- Configuring a reverse proxy and understanding why direct frontend-to-backend port exposure doesn't work in production
- Managing environment-specific configuration safely (dev vs. production credentials)
- Linux server administration: package installation, file permissions and ownership (`chmod`/`chown`), service management (`systemctl`)
- AWS fundamentals: EC2, Security Groups, IAM least-privilege access, SSH key-based authentication
- Process management for long-running Node.js services in production
