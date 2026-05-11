# 🚀 TaskLink - Smart Service Provider Platform (Oman)

TaskLink is a high-performance, mobile-first service marketplace designed to connect customers with mobile service providers (Food Trucks, Car Mechanics, Car Electricians) in real-time. Built with modern web technologies, it features role-based dashboards, a sophisticated mock database, and a premium user interface.

![TaskLink Hero](https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&q=80&w=1200)

## ✨ Key Features

### 👤 User Roles
- **Customers**: Browse services, request on-site assistance via GPS matching, and track orders.
- **Providers**: Manage service listings, toggle availability (Online/Offline), and handle service requests through a specialized dashboard.
- **Admin**: Monitor platform metrics, manage user/provider directories, and approve/revoke partner access.

### 🛠 Technical Highlights
- **Intelligent Service Matching**: Simulates GPS-based dispatching of the nearest available provider.
- **Real-Time Notifications**: Built-in notification system for status updates (Acceptance, In-Progress, Completion).
- **Data Visualization**: Interactive charts for platform metrics using Recharts.
- **State Management**: Optimized data fetching and caching using TanStack Query.
- **Mock Persistence**: Sophisticated asynchronous mock API with `localStorage` persistence, simulating a real backend experience.

## 💻 Tech Stack

- **Frontend**: React 18, Vite
- **Styling**: Tailwind CSS, Radix UI (Shadcn/ui patterns)
- **State Management**: TanStack Query (React Query)
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Charts**: Recharts
- **Notifications**: Sonner

## 🏗 Project Structure

```text
src/
├── api/          # Mock Database & Async API Queries
├── components/   # Reusable UI Components (Cards, Buttons, Map, etc.)
├── pages/        # Role-based Dashboards (Admin, Provider, Customer)
├── lib/          # Utility functions & Theme config
└── App.jsx       # Routing & Protected Route Logic
```

## 📊 System Architecture

### Application Workflow
```mermaid
graph TD
    User((User)) -->|Interacts| UI[React Components]
    UI -->|Queries/Mutations| TQ[TanStack Query]
    TQ -->|Async Fetch| MAPI[Mock API]
    MAPI -->|CRUD Operations| DB[(localStorage DB)]
    DB -->|Persists| Browser[(Browser Cache)]
```

### User Journey Flow
```mermaid
sequenceDiagram
    participant C as Customer
    participant A as Admin
    participant P as Provider

    C->>A: Request Service (GPS Match)
    A->>A: Validate & Log Request
    A->>P: Alert Provider (Notification)
    P->>P: Check Availability
    P->>C: Accept/Decline Request
    C->>C: Track Live Status
```

### Data Schema (Mock SQL)
```mermaid
erDiagram
    CUSTOMER ||--o{ SERVICE_REQUEST : "makes"
    PROVIDER ||--o{ SERVICE : "offers"
    SERVICE ||--o{ SERVICE_REQUEST : "is booked in"
    PROVIDER ||--o{ NOTIFICATION : "receives"
    CUSTOMER ||--o{ NOTIFICATION : "receives"
```

## 🚀 Getting Started

1. **Clone the repository**:
   ```bash
   git clone <your-repo-url>
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

## 🔒 Security
- **Role-Based Access Control (RBAC)**: Protected routes ensure that only authorized users can access specific dashboards.
- **Session Persistence**: Secure simulation of user sessions and persistent login states.

---

<div align="center">
  <p><b>Built by Amr Ibrahim - Data Engineer & ML Engineer</b></p>
  <p>Developing Smart Solutions for the Omani Service Market</p>
</div>
