# **BlackPay**

## 📌 Overview

This project demonstrates how to handle **distributed transactions** across microservices using the **Saga Pattern** and **Event-Driven Architecture**.
It simulates transferring money between two wallet services (`Service-A` and `Service-B`) through a central **Orchestrator**, using **RabbitMQ** for message passing and **PostgreSQL** for persistence.


---

## 💡 Motivation
This project was inspired by UPI systems and identified certain limitations in its architecture — especially around tight coupling, and difficulty handling multi-step workflows or service downtime.
UPI works brilliantly for instant, single-step, atomic transfers in a centralized ecosystem, but I wanted to explore a different approach:
* One that decentralizes transaction orchestration
* Keeps services loosely coupled
* Handles failures gracefully with compensating actions
* Works not only for payments, but for any multi-service transaction workflow

This led to the design of a Saga Orchestrator model using microservices, RabbitMQ for event-driven communication, PostgreSQL for persistence, and Express.js for service APIs — enabling a more resilient, extensible, and controllable payment service framework.

---

## 🚀 Problem Statement

In a microservices environment, a single business action (e.g., transferring money) often spans multiple services.
If one step fails, the system must **rollback** or **compensate** for earlier steps — which is tricky when services are independent.

This project solves that by:

* Coordinating transaction steps via a **central Orchestrator**.
* Using **asynchronous messaging** instead of direct calls.
* Implementing **compensating transactions** for failure handling.

---

## 🛠️ Technologies Used

| Layer / Purpose            | Technology               |
| -------------------------- | ------------------------ |
| **Frontend**               | React + TypeScript       |
| **Backend (Orchestrator)** | Node.js + Express + TypeScript |
| **Services**               | Node.js + Express        |
| **Messaging**              | RabbitMQ (AMQP protocol) |
| **Database**               | PostgreSQL               |
| **Transaction Pattern**    | Saga Pattern             |
| **ID Generation**          | UUID v4                  |
| **Data Parsing**           | body-parser              |
| **CORS Handling**          | cors middleware          |

---

## 🏗️ Architecture

### Components

* **Frontend (React)** – Sends transfer requests and displays transaction logs.
* **Orchestrator Service** – Coordinates the saga, stores transaction states in PostgreSQL, communicates via RabbitMQ.
* **Service-A (Debit Service)** – Deducts funds from a wallet.
* **Service-B (Credit Service)** – Adds funds to a wallet.
* **RabbitMQ** – Message broker for event-driven communication.
* **PostgreSQL** – Stores transactions and wallet balances.

---

### Flow Diagram

```mermaid
sequenceDiagram
    participant UI as Frontend (React)
    participant OR as Orchestrator
    participant MQ as RabbitMQ
    participant SA as Service-A
    participant SB as Service-B

    UI->>OR: POST /transactions {from, to, amount}
    OR->>DB: Save initial transaction
    OR->>MQ: Publish debit request
    MQ->>SA: Consume debit request
    SA->>DB: Update wallet balance
    SA->>MQ: Publish debit success
    MQ->>OR: Consume debit success
    OR->>MQ: Publish credit request
    MQ->>SB: Consume credit request
    SB->>DB: Update wallet balance
    SB->>MQ: Publish credit success
    MQ->>OR: Consume credit success
    OR->>DB: Mark transaction as COMPLETED
```

---

## ⚙️ How It Works

1. **User Request**

   * User selects sender, receiver, and amount.
   * Frontend sends request to Orchestrator.

2. **Orchestration**

   * Orchestrator generates a `transactionId` and logs it in PostgreSQL.
   * Publishes a **debit event** to RabbitMQ.

3. **Service Execution**

   * Service-A consumes the debit event, updates wallet balance, and replies.
   * Orchestrator then triggers a **credit event** for Service-B.
   * If any step fails, Orchestrator triggers a **compensation transaction**.

4. **Completion**

   * On success, transaction is marked `COMPLETED`.
   * On failure, transaction is marked `FAILED`.

---

## 🔑 Key Features

* **Saga Orchestration** – Centralized control over distributed transactions.
* **Event-Driven** – Loose coupling between services using RabbitMQ.
* **Fault Tolerance** – Compensation logic for failed steps.
* **Scalable Architecture** – Easily add new services without changing existing ones.
* **PostgreSQL Persistence** – Full transaction history and audit logging.

---

## 📦 Running the Project

```bash
# Start via Docker
docker-compose up -d

For more details to start refer Execution.md located in this folder.

```

---
## ⚖  BlackPay vs UPI Model
| Feature / Approach       | Saga Orchestrator (your project)                                                           | UPI Model                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| **Architecture**         | Microservices + Event-Driven + Orchestrator +  Real-time asynchronous calls                                              | Centralized API + Real-time asynchronous calls                                 |
| **Communication**        | Asynchronous messaging via RabbitMQ                                                        | Asynchronous API calls over NPCI’s UPI switch                                  |
| **Transaction Handling** | Distributed transactions coordinated via Saga Pattern                                      | Centralized ledger updates in real-time                                       |
| **Failure Handling**     | Compensation steps if any stage fails (e.g., refund debit)                                 | Immediate rollback at payment switch level (atomic)                           |
| **Scalability**          | High — services are independent, can be scaled separately                                  | High, but dependent on NPCI’s centralized infrastructure                      |
| **Extensibility**        | Easy to plug in new services (e.g., rewards, loyalty points)                               | Harder — must comply with UPI API contracts and regulations                   |
| **Coupling**             | Loose — services talk via events, no direct API dependencies                               | Tight — must integrate directly with UPI API                                  |
| **Offline Resilience**   | Works even if downstream services are temporarily offline (message queue stores events)    | Mostly online only — requires all parties to be reachable at transaction time |
| **Use Case Fit**         | Best for internal ecosystems (wallet-to-wallet, marketplace payouts, multi-step workflows) | Best for instant bank-to-bank payments between different institutions         |

---

## 📝 Future Improvements

* Add authentication & authorization.
* Implement retry policies for failed messages.
* Introduce monitoring & logging tools (Prometheus, Grafana).
* Support multiple currency transactions.

---