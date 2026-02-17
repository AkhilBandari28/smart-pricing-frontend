// src/payments/PaymentSuccess.jsx
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/api";

export default function PaymentSuccess() {
  const [params] = useSearchParams();

  useEffect(() => {
    api.post("/payment/verify", {
      gatewayOrderId: params.get("order_id"),
      gatewayPaymentId: params.get("payment_id")
    });
  }, []);

  return (
    <div>
      <h2>Payment Successful 🎉</h2>
      <p>Your order has been confirmed.</p>
    </div>
  );
}
