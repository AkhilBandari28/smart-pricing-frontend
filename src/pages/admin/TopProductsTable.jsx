// src/admin/TopProductsTable.jsx
export default function TopProductsTable({ products }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Product</th>
          <th>Sales</th>
        </tr>
      </thead>
      <tbody>
        {products.map(p => (
          <tr key={p.productId}>
            <td>{p.productName}</td>
            <td>{p.salesCount}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
