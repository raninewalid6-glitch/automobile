import React, { useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import {
  Car,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Store,
  X,
} from "lucide-react";
import { useSellerAuth } from "../context/SellerAuthContext";
import ThemeToggle from "../../components/ThemeToggle";

const navLinks = [
  { to: "/seller", icon: LayoutDashboard, label: "Tableau de bord", exact: true },
  { to: "/seller/cars", icon: Car, label: "Mes véhicules" },
  { to: "/seller/cars/new", icon: Plus, label: "Ajouter un véhicule" },
];

export default function SellerLayout() {
  const { sellerUser, logout } = useSellerAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (link) =>
    link.exact ? location.pathname === link.to : location.pathname.startsWith(link.to) && link.to !== "/seller";

  return (
    <div dir="ltr" className="min-h-screen bg-white dark:bg-black text-gray-900 dark:text-white transition-colors duration-300">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.15),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.08),transparent_30%)]" />

      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden lg:flex lg:w-72 flex-col border-r border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-black/80 backdrop-blur-xl">
        <div className="flex items-center gap-3 px-6 h-20 border-b border-gray-200 dark:border-gray-800">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
            <Store className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold">DjibDrive</div>
            <div className="text-xs text-gray-500">Espace Vendeur</div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link);
            return (
              <Link key={link.to} to={link.to}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                  active
                    ? "bg-green-500/10 text-green-600 dark:text-green-400"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}>
                <Icon className="w-5 h-5" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3 px-4 py-2 mb-2">
            <div className="w-8 h-8 bg-green-500/10 rounded-full flex items-center justify-center">
              <span className="text-sm font-bold text-green-600">{sellerUser?.full_name?.[0]}</span>
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">{sellerUser?.full_name}</div>
              <div className="text-xs text-gray-500 truncate">{sellerUser?.email}</div>
            </div>
          </div>
          <button onClick={logout}
            className="flex items-center gap-2 w-full px-4 py-2.5 rounded-xl text-sm text-red-500 hover:bg-red-500/10 transition">
            <LogOut className="w-4 h-4" /> Déconnexion
          </button>
        </div>
      </aside>

      {/* Topbar mobile */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-30 h-16 bg-white/90 dark:bg-black/90 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
            <Store className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-sm">Espace Vendeur</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute top-16 left-0 right-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 p-4 space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link);
              return (
                <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                    active
                      ? "bg-green-500/10 text-green-600 dark:text-green-400"
                      : "text-gray-600 dark:text-gray-400"
                  }`}>
                  <Icon className="w-5 h-5" />
                  {link.label}
                </Link>
              );
            })}
            <button onClick={() => { setMobileOpen(false); logout(); }}
              className="flex items-center gap-2 w-full px-4 py-3 rounded-xl text-sm text-red-500">
              <LogOut className="w-4 h-4" /> Déconnexion
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="relative lg:pl-72 pt-16 lg:pt-0">
        <main className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
