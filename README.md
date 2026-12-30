# CineBook — Movie Ticket Booking Platform

<p align="center">
  <strong>A full-stack cinema ticket booking application built with Angular, Spring Boot and PostgreSQL.</strong>
</p>

<p align="center">
  <a href="https://cinebook-frontend-pied.vercel.app">Live application</a> ·
  <a href="https://cinebook-backend-oyzb.onrender.com/api/v1/health">Backend health</a> ·
  <a href="https://github.com/amar673/cinebook-backend">Backend repository</a>
</p>

![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Frontend-3178C6?logo=typescript&logoColor=white)
![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-Backend-6DB33F?logo=springboot&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)

## Overview

CineBook is a full-stack movie ticket booking platform designed around the customer booking journey and cinema administration workflows. The Angular frontend communicates with a separately deployed Spring Boot REST API backed by PostgreSQL.

## Live links

| Resource | URL |
|---|---|
| Customer application | https://cinebook-frontend-pied.vercel.app |
| Backend health endpoint | https://cinebook-backend-oyzb.onrender.com/api/v1/health |
| Angular source | https://github.com/amar673/cinebook-frontend |
| Spring Boot source | https://github.com/amar673/cinebook-backend |

## Features

### Customer application
- Browse movies and view movie information.
- Explore theatres and available showtimes.
- Select a show date and showtime.
- Interactive seat selection with seat availability and pricing.
- Booking and payment-record workflow.
- Digital ticket QR support.
- Responsive application experience.
- Dark and light theme.

### Admin application
- Admin authentication and protected administration routes.
- Manage movies, theatres, screens and shows.
- Manage users and bookings.
- Ticket lookup, QR scanning and check-in workflow.

## Technology

| Area | Stack |
|---|---|
| Frontend | Angular 21, TypeScript, HTML, CSS |
| Backend | Java 21, Spring Boot |
| Security | Spring Security, JWT |
| Database | PostgreSQL |
| Communication | REST APIs |
| Frontend deployment | Vercel |
| Backend deployment | Render |

## Application architecture

```text
Browser
  |
  v
Angular 21 application
  |
  | HTTP / REST
  v
Spring Boot REST API
  |
  +-- Spring Security / JWT
  +-- Controllers
  +-- Services
  +-- Repositories
  |
  v
PostgreSQL
```

The frontend and backend are maintained as separate repositories and deployed independently.

## Run locally

### Prerequisites
- Node.js and npm
- Angular CLI compatible with Angular 21
- A running CineBook backend

### Setup

```bash
git clone https://github.com/amar673/cinebook-frontend.git
cd cinebook-frontend
npm install
npx ng serve
```

Open http://localhost:4200.

For local development, configure the frontend API environment to use your local backend URL. The deployed application uses the hosted backend.

### Production build

```bash
npm run build
```

## Backend setup

The Spring Boot API and its database configuration are documented in the [backend repository](https://github.com/amar673/cinebook-backend).

## Engineering highlights

- Separate frontend and backend deployments.
- JWT-based authentication and role-based authorization.
- Relational modelling of theatres, screens, seats, shows and bookings.
- Show-specific seat inventory and availability tracking.
- Administrative workflows for operational management.
- QR-based ticket verification and check-in.

## Author

**Amar** · [GitHub profile](https://github.com/amar673)

---

*CineBook — Your movie. Your seat. Your experience.*
