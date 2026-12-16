import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Store, Mail, Lock, ArrowRight } from "lucide-react";
import { useSellerAuth } from "../context/SellerAuthContext";
import ThemeToggle from "../../components/ThemeToggle";

export default function SellerLoginPage() {
  const { login } = useSellerAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      navigate("/seller");
    } else {
      setError(result.message);
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black text-gray-900 dark:text-white flex transition-colors duration-300">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-12 bg-gradient-to-br from-green-600/10 to-emerald-500/5">
        <div className="max-w-md text-center">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center">
            <Store className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Espace Vendeur</h2>
          <p className="text-gray-500 dark:text-gray-400">Gérez vos véhicules, suivez vos réservations et développez votre activité sur DjibDrive.</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center">
              <Store className="w-8 h-8 text-white" />
            </div>
          </div>

          <h1 className="text-2xl font-bold mb-1">Connexion Vendeur</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">Accédez à votre espace de gestion</p>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-500 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="vendeur@email.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:border-green-500 transition" />
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:border-green-500 transition" />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-green-500/30 transition disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? "Connexion..." : "Accéder à mon espace"}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
            Pas encore vendeur ? <a href="/devenir-vendeur" className="text-green-500 hover:underline font-medium">Faire une demande</a>
          </p>
        </div>
      </div>
    </div>
  );
}
