import React from "react";
import { useSellerAuth } from "../context/SellerAuthContext";
import SellerLoginPage from "../pages/SellerLoginPage";

export default function RequireSellerAuth({ children }) {
  const { isSellerAuthenticated } = useSellerAuth();
  if (!isSellerAuthenticated) {
    return <SellerLoginPage />;
  }
  return children;
}
