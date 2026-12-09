# Traffic Simulation Engine

A Java-based traffic simulation platform that combines a desktop visualisation, simulation engine, REST API, PostgreSQL persistence, Docker containerisation, AWS cloud deployment, automated testing, and CI/CD.

The project originally started as a standalone Java/JavaFX traffic simulator and has since been expanded into a layered Spring Boot backend application with containerised cloud deployment on AWS.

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
- GitHub Actions CI/CD
- Docker image storage using Amazon ECR
- Cloud deployment using Amazon ECS / AWS Fargate
- PostgreSQL hosted using Amazon RDS
- Public HTTPS REST API deployed on AWS

## Tech Stack

### Backend
- Java 25
- Spring Boot 4
- Spring Web / REST
- Spring Data JPA
- Hibernate

### Database
- PostgreSQL
- SQL
- Amazon RDS

### Desktop UI
- JavaFX 25

### Cloud & DevOps
- AWS
- Amazon ECS
- AWS Fargate
- Amazon ECR
- Amazon RDS
- Docker
- Docker Compose
- GitHub Actions
- CI/CD
- Maven
- Git
- GitHub

### Testing
- JUnit 5

## Architecture

The application is split into several layers.

### Local Application Architecture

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
│   REST Controller    │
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

## AWS Cloud Architecture

The backend is also deployed to AWS using a containerised architecture:

```text
GitHub
   │
   ▼
GitHub Actions
   │
   ├── Run Maven / JUnit tests
   │
   ▼
Build Docker Image
   │
   ▼
Amazon ECR
   │
   ▼
Amazon ECS / AWS Fargate
   │
   ▼
Spring Boot REST API
   │
   ▼
Amazon RDS PostgreSQL
```

The same Spring Boot application can run locally with Docker Compose or in AWS using environment-based configuration.

### Local environment

```text
Spring Boot
    │
    ▼
Docker PostgreSQL
```

### AWS environment

```text
ECS / Fargate
    │
    ▼
Amazon RDS PostgreSQL
```

This allows the project to remain fully runnable locally even when the cloud deployment is not active.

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

## Running Locally with Docker

The easiest way to run the backend and PostgreSQL database together locally is with Docker Compose.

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

Then configure the local database credentials.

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

## CI/CD Pipeline

GitHub Actions is configured to automatically test the project and deploy the backend to AWS.

### Continuous Integration

Tests run automatically for pushes and pull requests targeting:

- `development`
- `main`

The CI process:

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
Run Maven / JUnit Tests
        │
        ▼
Pass / Fail
```

### Continuous Deployment

When code is pushed to `main` and the test job succeeds, GitHub Actions automatically:

```text
Push to main
        │
        ▼
Run Tests
        │
        ▼
Build Docker Image
        │
        ▼
Authenticate with AWS
        │
        ▼
Push Image to Amazon ECR
        │
        ▼
Update Amazon ECS Express Service
        │
        ▼
Deploy New Fargate Task
        │
        ▼
Health Check / Canary Deployment
        │
        ▼
Production Deployment
```

The deployment pipeline uses a dedicated IAM user with restricted permissions for ECR and ECS deployment.

## AWS Deployment

The cloud deployment currently uses:

- **Amazon ECR** for Docker image storage
- **Amazon ECS Express Mode** for container orchestration
- **AWS Fargate** for serverless container compute
- **Amazon RDS PostgreSQL** for persistent simulation data
- **VPC security groups** to control ECS-to-RDS access
- **GitHub Actions** for automated testing and deployment

The deployed Spring Boot backend is publicly accessible through an HTTPS ECS endpoint.

Completed simulation runs are persisted to RDS and can be retrieved through the history endpoint.

## Environment Configuration

The application uses environment variables so the same codebase can run locally or in AWS.

Example datasource configuration:

```properties
spring.datasource.url=${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/traffic_simulation}
spring.datasource.username=${SPRING_DATASOURCE_USERNAME:traffic_user}
spring.datasource.password=${SPRING_DATASOURCE_PASSWORD:traffic_password}
```

Locally, the application falls back to the Docker PostgreSQL instance.

In AWS, ECS supplies the RDS connection details through environment variables.

Sensitive values such as database passwords are not stored in the repository.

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

Feature work is developed separately before being integrated into the `development` branch and ultimately merged into the stable `main` branch.

GitHub Actions validates changes during the development workflow, while successful pushes to `main` can automatically trigger an AWS deployment.

## Roadmap

Planned development includes:

- Web-based simulation dashboard
- Kubernetes deployment
- Multiple traffic lanes
- Traffic lights
- Junctions and intersections
- Roundabouts
- More advanced traffic-routing behaviour
- Expanded simulation analytics
- Additional automated tests
- Improved cloud monitoring and observability

## Purpose

This project is being developed as a software engineering portfolio project focused on applying backend development, database integration, testing, containerisation, cloud deployment and CI/CD practices to an existing Java simulation system.

It demonstrates the progression of a standalone Java simulation into a containerised backend platform capable of running both locally and in AWS.