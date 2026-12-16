import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Car, Eye, Plus, TrendingUp, CalendarCheck } from "lucide-react";
import { useSellerAuth } from "../context/SellerAuthContext";
import { apiFetch } from "../../lib/api";

export default function SellerDashboard() {
  const { sellerUser, token } = useSellerAuth();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/seller/cars", { token })
      .then((data) => setCars(data.cars || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalCars = cars.length;
  const publishedCars = cars.filter((c) => c.status === "PUBLISHED").length;
  const forRent = cars.filter((c) => c.is_for_rent).length;
  const forSale = cars.filter((c) => c.is_for_sale).length;

  const stats = [
    { label: "Total véhicules", value: totalCars, icon: Car, color: "blue" },
    { label: "Publiés", value: publishedCars, icon: Eye, color: "green" },
    { label: "En location", value: forRent, icon: CalendarCheck, color: "orange" },
    { label: "En vente", value: forSale, icon: TrendingUp, color: "purple" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">
          Bienvenue, {sellerUser?.full_name?.split(" ")[0]} 👋
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Gérez vos véhicules et suivez votre activité
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
              <div className={`w-10 h-10 bg-${stat.color}-500/10 rounded-xl flex items-center justify-center mb-3`}>
                <Icon className={`w-5 h-5 text-${stat.color}-500`} />
              </div>
              <div className="text-2xl font-bold">{loading ? "—" : stat.value}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</div>
            </div>
          );
        })}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link to="/seller/cars/new"
          className="flex items-center gap-4 p-6 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl text-white hover:shadow-lg hover:shadow-green-500/30 transition">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <Plus className="w-6 h-6" />
          </div>
          <div>
            <div className="font-bold text-lg">Ajouter un véhicule</div>
            <div className="text-sm text-white/80">Publiez une nouvelle annonce</div>
          </div>
        </Link>
        <Link to="/seller/cars"
          className="flex items-center gap-4 p-6 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-green-500/50 transition">
          <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
            <Car className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <div className="font-bold text-lg">Mes véhicules</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Voir et gérer vos annonces</div>
          </div>
        </Link>
      </div>

      {/* Recent cars */}
      {!loading && cars.length > 0 && (
        <div>
          <h2 className="text-lg font-bold mb-4">Derniers véhicules ajoutés</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cars.slice(0, 3).map((car) => (
              <div key={car.id} className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                {car.images?.[0] && (
                  <img src={car.images[0]} alt={car.title} className="w-full h-40 object-cover" />
                )}
                <div className="p-4">
                  <div className="font-bold">{car.title}</div>
                  <div className="text-sm text-gray-500">{car.brand} {car.model} — {car.year}</div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      car.status === "PUBLISHED"
                        ? "bg-green-500/10 text-green-600"
                        : "bg-yellow-500/10 text-yellow-600"
                    }`}>
                      {car.status === "PUBLISHED" ? "Publié" : "Brouillon"}
                    </span>
                    {car.is_for_rent && <span className="text-xs text-blue-500">{car.rent_price_per_day?.toLocaleString()} FDJ/jour</span>}
                    {car.is_for_sale && <span className="text-xs text-purple-500">{car.sale_price?.toLocaleString()} FDJ</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && cars.length === 0 && (
        <div className="text-center py-16 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-200 dark:border-gray-700">
          <Car className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold mb-2">Aucun véhicule</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Commencez par ajouter votre premier véhicule</p>
          <Link to="/seller/cars/new"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full font-semibold hover:shadow-lg transition">
            <Plus className="w-4 h-4" /> Ajouter un véhicule
          </Link>
        </div>
      )}
    </div>
  );
}
