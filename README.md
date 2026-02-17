# Smart Pricing & Negotiation Platform

A modern React-based frontend for a dynamic pricing and negotiation e-commerce platform. Features real-time price negotiation, secure checkout, and comprehensive admin dashboard.

## Features

- **Dynamic Price Negotiation**: Real-time negotiation interface with offer/counter-offer system
- **Secure Checkout Flow**: Multi-step checkout with payment processing
- **User Dashboard**: Order tracking, negotiation history
- **Admin Dashboard**: Revenue analytics, order management, product CRUD
- **Responsive Design**: Mobile-first approach with luxury fintech aesthetic
- **Dark/Light Mode**: System-aware theme switching

## Tech Stack

- **React 19** - UI library
- **Vite** - Build tool and dev server
- **React Router v7** - Client-side routing
- **Tailwind CSS v4** - Utility-first styling
- **Axios** - HTTP client with interceptors
- **Context API** - State management
- **Lucide React** - Icon library
- **React Hot Toast** - Notifications
- **date-fns** - Date formatting

## Project Structure

```
src/
├── components/
│   ├── common/          # Reusable UI components
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── Card.jsx
│   │   ├── Modal.jsx
│   │   ├── Badge.jsx
│   │   ├── EmptyState.jsx
│   │   ├── Pagination.jsx
│   │   └── Loading.jsx
│   ├── layout/          # Layout components
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── Layout.jsx
│   │   └── ProtectedRoute.jsx
│   ├── products/        # Product components
│   │   └── ProductCard.jsx
│   └── negotiation/     # Negotiation components
│       └── NegotiationInterface.jsx
├── pages/
│   ├── HomePage.jsx
│   ├── NotFoundPage.jsx
│   ├── auth/
│   │   ├── LoginPage.jsx
│   │   └── RegisterPage.jsx
│   ├── products/
│   │   ├── ProductsPage.jsx
│   │   └── ProductDetailPage.jsx
│   ├── checkout/
│   │   ├── CheckoutPage.jsx
│   │   ├── PaymentPage.jsx
│   │   └── PaymentVerificationPage.jsx
│   ├── orders/
│   │   ├── UserOrdersPage.jsx
│   │   └── OrderDetailPage.jsx
│   └── admin/
│       ├── DashboardPage.jsx
│       ├── OrdersPage.jsx
│       ├── ProductsPage.jsx
│       └── ProductFormPage.jsx
├── context/
│   ├── AuthContext.jsx  # Authentication state
│   └── ThemeContext.jsx # Theme management
├── services/
│   └── api.js           # Axios instance & API methods
├── utils/
│   └── helpers.js       # Utility functions
├── App.jsx              # Main app with routing
├── main.jsx             # Entry point
└── index.css            # Global styles & Tailwind
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Backend API running on port 8080

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd smart-pricing-platform
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
# .env file (already included)
VITE_API_URL=http://localhost:8080/api
```

4. Start the development server:
```bash
npm run dev
```

5. Open http://localhost:5173 in your browser

### Build for Production

```bash
npm run build
npm run preview  # Preview production build
```

## API Integration

The frontend expects a backend API with the following endpoints:

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Products
- `GET /api/products` - List products (with pagination, filters)
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Negotiation
- `POST /api/negotiations/product/:id/offer` - Submit offer
- `POST /api/negotiations/:id/accept` - Accept offer
- `GET /api/negotiations/:id/status` - Check negotiation status
- `GET /api/negotiations/my` - User's negotiations

### Checkout & Payment
- `POST /api/checkout` - Create checkout session
- `POST /api/payments` - Initialize payment
- `POST /api/payments/:id/process` - Process payment
- `GET /api/payments/:id/verify` - Verify payment status

### Orders
- `GET /api/orders/my` - User's orders
- `GET /api/orders/:id` - Order details
- `POST /api/orders/:id/cancel` - Cancel order

### Admin
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/orders` - All orders
- `PUT /api/admin/orders/:id/status` - Update order status

## Design System

### Colors
- **Primary**: Deep navy/slate (#102a43 to #0a1929)
- **Accent**: Gold/amber (#fbbf24 to #d97706)
- **Success**: Emerald (#10b981)
- **Danger**: Rose (#f43f5e)

### Typography
- **Display**: Sora (headings)
- **Body**: DM Sans (content)
- **Code**: JetBrains Mono (technical)

### Key Patterns
- Glass morphism cards with backdrop blur
- Gradient buttons with glow effects
- Smooth 300ms transitions
- Skeleton loading states
- Staggered animations

## User Flows

### Negotiation Flow
1. Browse products → Select product
2. View product details → Start negotiation
3. Submit offer → Wait for response
4. Accept/Counter/Reject → Price locked on acceptance
5. Proceed to checkout within lock period

### Checkout Flow
1. Review locked price → Enter shipping info
2. Payment page → Enter card details
3. Process payment → Verification page
4. Order confirmation → Track in dashboard

### Admin Flow
1. Login as admin → View dashboard
2. Monitor revenue, orders, products
3. Manage orders (update status, process refunds)
4. Manage products (add, edit, delete)

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

MIT License
