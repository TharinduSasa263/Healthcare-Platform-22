# Healthcare Platform – RESTful Services

This project implements a **RESTful microservices-based healthcare platform** with an **API Gateway** fronting multiple domain services. The services follow REST principles (resource-oriented endpoints, HTTP verbs/status codes) and include baseline measures for **scalability, security, and performance**.

## Architecture

- **API Gateway** (`api-gateway`, port `5000`)
  - Central entrypoint for clients
  - Proxies requests to internal services
  - Adds baseline hardening: **CORS**, **Helmet**, **compression**, **rate limiting**, **request logging**
- **Patient Service** (`patient-service`, port `5001`) – auth/admin
- **Doctor Service** (`doctor-service`, port `5002`) – auth/admin/doctor resources
- **Telemedicine Service** (`telemedicine-service`, port `5003`) – session management
- **Appointment Service** (`appointment-service`, port `5004`) – appointment booking/management
- **AI Service** (`ai-service`, port `5006`) – symptom analysis
- **Notification Service** (`notification-service`, port `5008`) – email notifications
- **Payment Service** (`payment-service`, port `5009`) – payments (JWT-protected routes)

## Gateway Routes (single REST entrypoint)

All external calls should go through the gateway:

- `GET /` – gateway health/status
- **Patients/Auth**: `/api/auth/*` → patient-service
- **Doctors**: `/api/doctors/*` → doctor-service
- **Telemedicine**: `/api/telemedicine/*` → telemedicine-service
- **Appointments**: `/api/appointments/*` → appointment-service
- **Payments**: `/api/payments/*` → payment-service
- **AI Symptoms**: `/api/symptoms/*` → ai-service
- **Notifications**: `/api/notifications/*` → notification-service

## Security, scalability, performance (what is implemented)

- **Security**
  - JWT authentication exists in auth services; payment routes use `Authorization: Bearer <token>` middleware
  - Gateway adds: **Helmet** (secure HTTP headers), **CORS** configuration, and consistent **502** handling when services are down
- **Scalability**
  - Services are **decoupled** and can be scaled horizontally behind the gateway
  - Gateway uses reverse proxying so clients don’t couple to internal service ports
- **Performance**
  - Gateway enables **compression**
  - Gateway enables **rate limiting** to protect services from bursts/abuse

## Running (development)

1. Install dependencies for each service (repeat inside each service folder):

```bash
npm install
```

2. Start services (each in its own terminal):

```bash
npm run dev
```

3. Start the gateway last:

```bash
cd api-gateway
npm install
npm run dev
```

## Environment variables

Gateway service targets are configured in `api-gateway/.env`:

- `PATIENT_SERVICE`, `DOCTOR_SERVICE`, `TELEMEDICINE_SERVICE`, `APPOINTMENT_SERVICE`, `PAYMENT_SERVICE`, `AI_SERVICE`, `NOTIFICATION_SERVICE`
- Optional: `CORS_ORIGIN`, `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX`, `PROXY_TIMEOUT_MS`

## Microservices + Docker + Kubernetes (assignment requirement)

### Docker (containerization)

Each microservice contains its own `Dockerfile`:

- `api-gateway/Dockerfile`
- `patient-service/Dockerfile`
- `doctor-service/Dockerfile`
- `telemedicine-service/Dockerfile`
- `appointment-service/Dockerfile`
- `ai-service/Dockerfile`
- `notification-service/Dockerfile`
- `payment-service/Dockerfile`

### Docker Compose (local orchestration/integration)

Run the full microservices stack (gateway + services + MongoDB):

```bash
docker compose up --build
```

Gateway will be exposed on `http://localhost:5000`.

### Kubernetes (cluster orchestration)

Kubernetes manifests are in `k8s/`:

- `k8s/namespace.yaml`
- `k8s/mongo.yaml`
- `k8s/config.yaml`
- `k8s/secrets.example.yaml` (example only — do not store real secrets in git)
- `k8s/*.yaml` for each microservice `Deployment` + `Service`

Apply (example):

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/mongo.yaml
kubectl apply -f k8s/config.yaml
kubectl apply -f k8s/secrets.example.yaml
kubectl apply -f k8s/patient-service.yaml
kubectl apply -f k8s/doctor-service.yaml
kubectl apply -f k8s/telemedicine-service.yaml
kubectl apply -f k8s/appointment-service.yaml
kubectl apply -f k8s/ai-service.yaml
kubectl apply -f k8s/notification-service.yaml
kubectl apply -f k8s/payment-service.yaml
kubectl apply -f k8s/api-gateway.yaml
```

Note: the Kubernetes deployments reference local image names like `healthcare/api-gateway:latest`. For a real cluster you would push these images to a registry (DockerHub/GHCR) and update `image:` values accordingly.

