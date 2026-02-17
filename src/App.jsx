// // import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// // import { Toaster } from 'react-hot-toast';

// // // Context Providers
// // import { AuthProvider } from './context/AuthContext';
// // import { ThemeProvider } from './context/ThemeContext';

// // // Layout Components
// // import { Layout, ProtectedRoute } from './components/layout';

// // // Public Pages
// // import HomePage from './pages/HomePage';
// // import NotFoundPage from './pages/NotFoundPage';

// // // Auth Pages
// // import LoginPage from './pages/auth/LoginPage';
// // import RegisterPage from './pages/auth/RegisterPage';

// // // Product Pages
// // import ProductsPage from './pages/products/ProductsPage';
// // import ProductDetailPage from './pages/products/ProductDetailPage';

// // // Checkout & Payment Pages
// // import CheckoutPage from './pages/checkout/CheckoutPage';
// // import PaymentPage from './pages/checkout/PaymentPage';
// // import PaymentVerificationPage from './pages/checkout/PaymentVerificationPage';

// // // Order Pages
// // import UserOrdersPage from './pages/orders/UserOrdersPage';
// // import OrderDetailPage from './pages/orders/OrderDetailPage';

// // // Admin Pages
// // import AdminDashboardPage from './pages/admin/DashboardPage';
// // import AdminOrdersPage from './pages/admin/OrdersPage';
// // import AdminProductsPage from './pages/admin/ProductsPage';
// // import ProductFormPage from './pages/admin/ProductFormPage';

// // function App() {
// //   return (
// //     <ThemeProvider>
// //       <AuthProvider>
// //         <Router>
// //           <Routes>
// //             {/* Public routes with layout */}
// //             <Route element={<Layout />}>
// //               <Route path="/" element={<HomePage />} />
// //               <Route path="/products" element={<ProductsPage />} />
// //               <Route path="/products/:id" element={<ProductDetailPage />} />

// //               {/* Auth routes - accessible only when NOT logged in */}
// //               <Route path="/login" element={<LoginPage />} />
// //               <Route path="/register" element={<RegisterPage />} />

// //               {/* Protected routes - require authentication */}
// //               <Route element={<ProtectedRoute />}>
// //                 {/* Checkout flow */}
// //                 <Route path="/checkout/:negotiationId" element={<CheckoutPage />} />
// //                 <Route path="/payment/:checkoutId" element={<PaymentPage />} />
// //                 <Route path="/payment/:paymentId/verify" element={<PaymentVerificationPage />} />

// //                 {/* User orders */}
// //                 <Route path="/orders" element={<UserOrdersPage />} />
// //                 <Route path="/orders/:id" element={<OrderDetailPage />} />
// //               </Route>

// //               {/* Admin routes - require admin role */}
// //               <Route element={<ProtectedRoute requireAdmin />}>
// //                 <Route path="/admin" element={<AdminDashboardPage />} />
// //                 <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
// //                 <Route path="/admin/orders" element={<AdminOrdersPage />} />
// //                 <Route path="/admin/products" element={<AdminProductsPage />} />
// //                 <Route path="/admin/products/new" element={<ProductFormPage />} />
// //                 <Route path="/admin/products/:id/edit" element={<ProductFormPage />} />
// //               </Route>

// //               {/* 404 catch-all */}
// //               <Route path="*" element={<NotFoundPage />} />
// //             </Route>
// //           </Routes>
// //         </Router>

// //         {/* Global toast notifications */}
// //         <Toaster
// //           position="top-right"
// //           toastOptions={{
// //             duration: 4000,
// //             style: {
// //               background: 'var(--toast-bg, #1e293b)',
// //               color: 'var(--toast-color, #f1f5f9)',
// //               borderRadius: '0.75rem',
// //               border: '1px solid var(--toast-border, #334155)',
// //             },
// //             success: {
// //               iconTheme: {
// //                 primary: '#10b981',
// //                 secondary: '#f1f5f9',
// //               },
// //             },
// //             error: {
// //               iconTheme: {
// //                 primary: '#f43f5e',
// //                 secondary: '#f1f5f9',
// //               },
// //             },
// //           }}
// //         />
// //       </AuthProvider>
// //     </ThemeProvider>
// //   );
// // }

// // export default App;

// // !===================================================

// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import { Toaster } from "react-hot-toast";
// import TrustDashboard from "./pages/trust/TrustDashboard";
// import UserTrustDashboard from "./pages/admin/UserTrustDashboard";

// // Context Providers
// import { AuthProvider } from "./context/AuthContext";
// import { ThemeProvider } from "./context/ThemeContext";

// // Layout Components
// import { Layout, ProtectedRoute } from "./components/layout";

// // Public Pages
// import HomePage from "./pages/HomePage";
// import NotFoundPage from "./pages/NotFoundPage";

// // Auth Pages
// import LoginPage from "./pages/auth/LoginPage";
// import RegisterPage from "./pages/auth/RegisterPage";

// // Product Pages
// import ProductsPage from "./pages/products/ProductsPage";
// import ProductDetailPage from "./pages/products/ProductDetailPage";

// // Checkout & Payment Pages
// import CheckoutPage from "./pages/checkout/CheckoutPage";
// import PaymentPage from "./pages/checkout/PaymentPage";
// import PaymentVerificationPage from "./pages/checkout/PaymentVerificationPage";

// // Order Pages
// import UserOrdersPage from "./pages/orders/UserOrdersPage";
// import OrderDetailPage from "./pages/orders/OrderDetailPage";

// // Admin Pages
// import AdminDashboardPage from "./pages/admin/DashboardPage";
// import AdminOrdersPage from "./pages/admin/OrdersPage";
// import AdminProductsPage from "./pages/admin/ProductsPage";
// import ProductFormPage from "./pages/admin/ProductFormPage";

// import PriceSensitivityDashboard from "./pages/admin/PriceSensitivityDashboard";

// function App() {
//   return (
//     <ThemeProvider>
//       <AuthProvider>
//         <Router>
//           <Routes>
//             {/* Public routes with layout */}
//             <Route element={<Layout />}>
//               <Route path="/" element={<HomePage />} />
//               <Route path="/products" element={<ProductsPage />} />
//               <Route path="/products/:id" element={<ProductDetailPage />} />
//               {/* Auth routes - accessible only when NOT logged in */}
//               <Route path="/auth/login" element={<LoginPage />} />
//               <Route path="/auth/register" element={<RegisterPage />} />
//               {/* Also support legacy routes */}
//               <Route path="/login" element={<LoginPage />} />
//               <Route path="/register" element={<RegisterPage />} />
//               {/* Protected routes - require authentication */}
//               <Route element={<ProtectedRoute />}>
//                 {/* Checkout flow */}
//                 <Route
//                   path="/checkout/:negotiationId"
//                   element={<CheckoutPage />}
//                 />
//                 <Route path="/payment/:checkoutId" element={<PaymentPage />} />
//                 <Route
//                   path="/payment/:paymentId/verify"
//                   element={<PaymentVerificationPage />}
//                 />

//                 {/* User orders */}
//                 <Route path="/orders" element={<UserOrdersPage />} />
//                 <Route path="/orders/:id" element={<OrderDetailPage />} />
//               </Route>
//               {/* Admin routes - require admin role */}
//               <Route element={<ProtectedRoute requireAdmin />}>
//                 <Route path="/admin" element={<AdminDashboardPage />} />
//                 <Route
//                   path="/admin/dashboard"
//                   element={<AdminDashboardPage />}
//                 />
//                 <Route path="/admin/orders" element={<AdminOrdersPage />} />
//                 <Route path="/admin/products" element={<AdminProductsPage />} />
//                 <Route
//                   path="/admin/products/new"
//                   element={<ProductFormPage />}
//                 />
//                 <Route
//                   path="/admin/products/:id/edit"
//                   element={<ProductFormPage />}
//                 />
//               </Route>
//               {/* // USER ROUTE - Trust Dashboard (inside ProtectedRoute) */}
//               <Route element={<ProtectedRoute />}>
//                 {/* ... existing protected routes ... */}
//                 <Route path="/trust" element={<TrustDashboard />} />
//               </Route>
//               {/* // ADMIN ROUTE - User Trust Dashboard (inside ProtectedRoute
//               requireAdmin) */}
//               <Route element={<ProtectedRoute requireAdmin />}>
//                 {/* ... existing admin routes ... */}
//                 <Route path="/admin/trust" element={<UserTrustDashboard />} />
//               </Route>
//               {/* // Inside your Routes component, under admin routes: */}
//               <Route element={<ProtectedRoute requireAdmin />}>
//                 {/* ... existing admin routes ... */}
//                 <Route
//                   path="/admin/price-sensitivity"
//                   element={<PriceSensitivityDashboard />}
//                 />
//               </Route>
//               {/* 404 catch-all */}
//               <Route path="*" element={<NotFoundPage />} />
//             </Route>
//           </Routes>
//         </Router>

//         {/* Global toast notifications */}
//         <Toaster
//           position="top-right"
//           toastOptions={{
//             duration: 4000,
//             style: {
//               background: "var(--toast-bg, #1e293b)",
//               color: "var(--toast-color, #f1f5f9)",
//               borderRadius: "0.75rem",
//               border: "1px solid var(--toast-border, #334155)",
//             },
//             success: {
//               iconTheme: {
//                 primary: "#10b981",
//                 secondary: "#f1f5f9",
//               },
//             },
//             error: {
//               iconTheme: {
//                 primary: "#f43f5e",
//                 secondary: "#f1f5f9",
//               },
//             },
//           }}
//         />
//       </AuthProvider>
//     </ThemeProvider>
//   );
// }

// export default App;



// !==========================================


import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Context Providers
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

// Layout Components
import { Layout, ProtectedRoute } from "./components/layout";

// Public Pages
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";

// Auth Pages
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";

// Product Pages
import ProductsPage from "./pages/products/ProductsPage";
import ProductDetailPage from "./pages/products/ProductDetailPage";

// Checkout & Payment Pages
import CheckoutPage from "./pages/checkout/CheckoutPage";
import PaymentPage from "./pages/checkout/PaymentPage";
import PaymentVerificationPage from "./pages/checkout/PaymentVerificationPage";

// Order Pages
import UserOrdersPage from "./pages/orders/UserOrdersPage";
import OrderDetailPage from "./pages/orders/OrderDetailPage";

// User Pages
import TrustDashboard from "./pages/trust/TrustDashboard";

// Admin Pages
import AdminDashboardPage from "./pages/admin/DashboardPage";
import AdminOrdersPage from "./pages/admin/OrdersPage";
import AdminProductsPage from "./pages/admin/ProductsPage";
import ProductFormPage from "./pages/admin/ProductFormPage";
import UserTrustDashboard from "./pages/admin/UserTrustDashboard";
import PriceSensitivityDashboard from "./pages/admin/PriceSensitivityDashboard";
import AIModelMonitoring from "./pages/admin/AIModelMonitoring";

import AiMonitoringDashboard from './pages/admin/AiMonitoringDashboard';


function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public routes with layout */}
            <Route element={<Layout />}>
              {/* Home */}
              <Route path="/" element={<HomePage />} />
              
              {/* Products */}
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:id" element={<ProductDetailPage />} />
              
              {/* Auth routes */}
              <Route path="/auth/login" element={<LoginPage />} />
              <Route path="/auth/register" element={<RegisterPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              {/* Protected routes - require authentication */}
              <Route element={<ProtectedRoute />}>
                {/* Checkout flow */}
                <Route path="/checkout/:negotiationId" element={<CheckoutPage />} />
                <Route path="/payment/:checkoutId" element={<PaymentPage />} />
                <Route path="/payment/:paymentId/verify" element={<PaymentVerificationPage />} />
                
                {/* User orders */}
                <Route path="/orders" element={<UserOrdersPage />} />
                <Route path="/orders/:id" element={<OrderDetailPage />} />
                
                {/* User trust dashboard */}
                <Route path="/trust" element={<TrustDashboard />} />
              </Route>
              
              {/* Admin routes - require admin role */}
              <Route element={<ProtectedRoute requireAdmin />}>
                {/* Dashboard */}
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                
                {/* Orders */}
                <Route path="/admin/orders" element={<AdminOrdersPage />} />
                
                {/* Products */}
                <Route path="/admin/products" element={<AdminProductsPage />} />
                <Route path="/admin/products/new" element={<ProductFormPage />} />
                <Route path="/admin/products/:id/edit" element={<ProductFormPage />} />
                
                {/* Trust Management */}
                <Route path="/admin/trust" element={<UserTrustDashboard />} />
                
                {/* AI Analytics */}
                <Route path="/admin/price-sensitivity" element={<PriceSensitivityDashboard />} />
                <Route path="/admin/ai-monitoring" element={<AIModelMonitoring />} />
              </Route>

              <Route path="/admin/ai-monitoring" element={<AiMonitoringDashboard />} />
              
              {/* 404 catch-all */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Router>

        {/* Global toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "var(--toast-bg, #1e293b)",
              color: "var(--toast-color, #f1f5f9)",
              borderRadius: "0.75rem",
              border: "1px solid var(--toast-border, #334155)",
            },
            success: {
              iconTheme: {
                primary: "#10b981",
                secondary: "#f1f5f9",
              },
            },
            error: {
              iconTheme: {
                primary: "#f43f5e",
                secondary: "#f1f5f9",
              },
            },
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;