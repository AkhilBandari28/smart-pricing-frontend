// src/admin/RecentOrdersTable.jsx
export default function RecentOrdersTable({ orders }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Order ID</th>
          <th>Price</th>
          <th>Status</th>
          <th>Payment</th>
        </tr>
      </thead>
      <tbody>
        {orders.map(o => (
          <tr key={o.orderId}>
            <td>{o.orderId}</td>
            <td>₹{o.finalPrice}</td>
            <td>{o.orderStatus}</td>
            <td>{o.paymentStatus}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
