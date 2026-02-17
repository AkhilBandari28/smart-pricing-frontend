// src/admin/AdminDashboard.jsx
import { useEffect, useState } from "react";
import api from "../api/api";
import AdminStatsCards from "./AdminStatsCards";
import TopProductsTable from "./TopProductsTable";
import RecentOrdersTable from "./RecentOrdersTable";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/admin/dashboard").then(res => setStats(res.data.data));
    api.get("/admin/dashboard/top-products").then(res => setTopProducts(res.data.data));
    api.get("/admin/dashboard/orders").then(res => setOrders(res.data.data.content));
  }, []);

  if (!stats) return <p>Loading...</p>;

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <AdminStatsCards stats={stats} />
      <TopProductsTable products={topProducts} />
      <RecentOrdersTable orders={orders} />
    </div>
  );
}
