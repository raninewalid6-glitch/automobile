import React, { createContext, useContext, useState } from "react";
import { apiFetch } from "../../lib/api";

const SELLER_SESSION_KEY = "seller_session";
const SellerAuthContext = createContext(null);

export function SellerAuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const stored = sessionStorage.getItem(SELLER_SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  });

  const login = async (email, password) => {
    try {
      const { user, token } = await apiFetch("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      if (user.role !== "OWNER") {
        return { success: false, message: "Ce compte n'est pas un compte vendeur" };
      }
      const next = { user, token };
      setSession(next);
      sessionStorage.setItem(SELLER_SESSION_KEY, JSON.stringify(next));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message || "Connexion impossible" };
    }
  };

  const logout = () => {
    setSession(null);
    sessionStorage.removeItem(SELLER_SESSION_KEY);
  };

  return (
    <SellerAuthContext.Provider
      value={{
        sellerUser: session?.user ?? null,
        token: session?.token ?? null,
        isSellerAuthenticated: !!session,
        login,
        logout,
      }}
    >
      {children}
    </SellerAuthContext.Provider>
  );
}

export const useSellerAuth = () => useContext(SellerAuthContext);
