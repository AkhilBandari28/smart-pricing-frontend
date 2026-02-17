// src/admin/AdminStatsCards.jsx
export default function AdminStatsCards({ stats }) {
  return (
    <div className="grid">
      <Card title="Total Orders" value={stats.totalOrders} />
      <Card title="Total Users" value={stats.totalUsers} />
      <Card title="Revenue" value={`₹${stats.totalRevenue}`} />
      <Card title="Pending Orders" value={stats.pendingOrders} />
    </div>
  );
}

function Card({ title, value }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <p>{value}</p>
    </div>
  );
}
