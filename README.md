# Traffic Simulation Engine

A Java-based traffic simulation platform that combines a desktop visualisation, simulation engine, REST API, PostgreSQL persistence, Docker containerisation, automated testing, and continuous integration.

The project originally started as a standalone Java/JavaFX traffic simulator and has since been expanded into a layered Spring Boot backend application.

## Features

- Traffic simulation engine written in Java
- Vehicle spawning and movement simulation
- Configurable simulation duration and road behaviour
- Traffic density and congestion tracking
- Near-collision detection
- Simulation statistics including:
    - Vehicles spawned
    - Vehicles completed
    - Average vehicle speed
    - Near collisions
    - Congestion level
- JavaFX desktop visualisation
- Spring Boot REST API
- Automatic scheduled simulation execution
- PostgreSQL persistence for completed simulation runs
- Historical simulation results
- Dockerised backend and database
- Automated JUnit testing
- GitHub Actions continuous integration

## Tech Stack

### Backend
- Java 25
- Spring Boot 4
- Spring Web / REST
- Spring Data JPA
- Hibernate

### Database
- PostgreSQL 17
- SQL

### Desktop UI
- JavaFX 25

### Development & DevOps
- Maven
- Docker
- Docker Compose
- Git
- GitHub
- GitHub Actions
- JUnit 5

## Architecture

The application is split into several layers:

```text
                    ┌──────────────────────┐
                    │     JavaFX UI        │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │  Simulation Engine   │
                    └──────────────────────┘


Client / API Request
        │
        ▼
┌──────────────────────┐
│  REST Controller     │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ Simulation Service   │
└───────┬────────┬─────┘
        │        │
        ▼        ▼
┌────────────┐  ┌──────────────────┐
│ Simulation │  │ JPA Repository   │
│ Engine     │  └────────┬─────────┘
└────────────┘           │
                         ▼
                ┌──────────────────┐
                │   PostgreSQL     │
                └──────────────────┘
```

The simulation engine contains the core traffic behaviour and is shared by both the JavaFX application and Spring Boot backend.

The backend exposes simulation functionality through REST endpoints and stores completed simulation results in PostgreSQL.

## REST API

### Start a simulation

```http
POST /api/simulations/start
```

Starts a new simulation.

---

### Manually advance the simulation

```http
POST /api/simulations/tick
```

Advances the current simulation by one tick.

The backend also automatically advances running simulations using scheduled execution.

---

### Get current simulation state

```http
GET /api/simulations/current
```

Returns the current state and statistics of the active simulation.

---

### Get simulation history

```http
GET /api/simulations/history
```

Returns completed simulation runs stored in PostgreSQL.

---

### Get a simulation by ID

```http
GET /api/simulations/{id}
```

Returns a specific persisted simulation run.

## Running with Docker

The easiest way to run the backend and PostgreSQL database together is with Docker Compose.

### 1. Clone the repository

```bash
git clone https://github.com/JakeGlover777/Traffic-Simulation-Engine.git
cd Traffic-Simulation-Engine
```

### 2. Create your environment file

Copy:

```text
.env.example
```

to:

```text
.env
```

Then configure the database credentials.

Example:

```env
POSTGRES_DB=traffic_simulation
POSTGRES_USER=your_username
POSTGRES_PASSWORD=your_password
```

The `.env` file is excluded from Git.

### 3. Start the application

```bash
docker compose up --build
```

Docker Compose starts:

- Spring Boot backend
- PostgreSQL database

The API is then available at:

```text
http://localhost:8080
```

To stop the containers:

```bash
docker compose down
```

## Running the JavaFX Application

### Windows

```powershell
.\mvnw.cmd javafx:run
```

### Linux / macOS

```bash
./mvnw javafx:run
```

## Running Tests

### Windows

```powershell
.\mvnw.cmd test
```

### Linux / macOS

```bash
./mvnw test
```

The current test suite includes simulation lifecycle tests covering simulation startup, tick progression, completion, and state behaviour.

## Continuous Integration

GitHub Actions is configured to automatically run the Maven test suite when code is pushed to or submitted through a pull request against:

- `development`
- `main`

The workflow:

```text
Push / Pull Request
        │
        ▼
Checkout Repository
        │
        ▼
Set Up Java 25
        │
        ▼
Run Maven Tests
        │
        ▼
Pass / Fail
```

This provides automated continuous integration for the project.

## Project Structure

```text
src/main/java/com/jakeglover/trafficsimulation
│
├── controller
│   └── REST API controllers
│
├── engine
│   └── Core traffic simulation logic
│
├── model
│   └── API response models and persistence entities
│
├── repository
│   └── Spring Data JPA repositories
│
├── service
│   └── Application and simulation services
│
├── ui
│   └── JavaFX desktop application
│
└── TrafficSimulationBackend.java
```

## Development Workflow

The project uses a Git branching workflow:

```text
feature/*
    │
    ▼
development
    │
    ▼
main
```

Feature work is developed separately before being integrated into the development branch and ultimately merged into the stable main branch.

## Roadmap

Planned development includes:

- AWS cloud deployment
- Automated deployment pipeline
- Web-based simulation dashboard
- Kubernetes deployment
- Multiple traffic lanes
- Traffic lights
- Junctions and intersections
- Roundabouts
- More advanced traffic-routing behaviour
- Expanded simulation analytics

## Purpose

This project is being developed as a software engineering portfolio project focused on applying backend development, database integration, testing, containerisation, CI/CD and cloud engineering practices to an existing Java simulation system.