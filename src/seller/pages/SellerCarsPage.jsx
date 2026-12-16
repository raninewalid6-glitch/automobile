import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Car, Edit, Eye, Plus, Trash2, Search } from "lucide-react";
import { useSellerAuth } from "../context/SellerAuthContext";
import { apiFetch } from "../../lib/api";

export default function SellerCarsPage() {
  const { token } = useSellerAuth();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState(null);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const data = await apiFetch("/seller/cars", { token });
      setCars(data.cars || []);
    } catch {} finally { setLoading(false); }
  }

  async function handleDelete(id) {
    if (!confirm("Supprimer ce véhicule ?")) return;
    setDeleting(id);
    try {
      await apiFetch(`/seller/cars/${id}`, { method: "DELETE", token });
      setCars((prev) => prev.filter((c) => c.id !== id));
    } catch {} finally { setDeleting(null); }
  }

  const filtered = cars.filter((c) =>
    !search ||
    c.title?.toLowerCase().includes(search.toLowerCase()) ||
    c.brand?.toLowerCase().includes(search.toLowerCase()) ||
    c.model?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Car className="w-6 h-6 text-green-500" />
            Mes véhicules
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{cars.length} véhicule(s) au total</p>
        </div>
        <Link to="/seller/cars/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-semibold hover:shadow-lg transition text-sm">
          <Plus className="w-4 h-4" /> Ajouter
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un véhicule..."
          className="pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:border-green-500 w-full sm:w-80 transition" />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-200 dark:border-gray-700">
          <Car className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold mb-2">{search ? "Aucun résultat" : "Aucun véhicule"}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            {search ? "Essayez un autre terme de recherche" : "Ajoutez votre premier véhicule"}
          </p>
          {!search && (
            <Link to="/seller/cars/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full font-semibold hover:shadow-lg transition">
              <Plus className="w-4 h-4" /> Ajouter un véhicule
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((car) => (
            <div key={car.id} className="bg-white dark:bg-gray-900/50 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:border-green-500/50 transition group">
              <div className="relative h-44 bg-gray-100 dark:bg-gray-800">
                {car.images?.[0] ? (
                  <img src={car.images[0]} alt={car.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Car className="w-12 h-12 text-gray-300 dark:text-gray-600" />
                  </div>
                )}
                <span className={`absolute top-3 right-3 text-xs px-2.5 py-1 rounded-full font-medium ${
                  car.status === "PUBLISHED"
                    ? "bg-green-500 text-white"
                    : "bg-yellow-500 text-white"
                }`}>
                  {car.status === "PUBLISHED" ? "Publié" : "Brouillon"}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-lg truncate">{car.title || `${car.brand} ${car.model}`}</h3>
                <p className="text-sm text-gray-500 mt-1">{car.brand} {car.model} — {car.year}</p>
                <div className="flex gap-2 mt-2">
                  {car.is_for_rent && (
                    <span className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full">
                      Location: {car.rent_price_per_day?.toLocaleString()} FDJ/j
                    </span>
                  )}
                  {car.is_for_sale && (
                    <span className="text-xs bg-purple-500/10 text-purple-600 dark:text-purple-400 px-2 py-0.5 rounded-full">
                      Vente: {car.sale_price?.toLocaleString()} FDJ
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100 dark:border-gray-800">
                  <Link to={`/seller/cars/${car.id}/edit`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-medium bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-500/20 transition">
                    <Edit className="w-3.5 h-3.5" /> Modifier
                  </Link>
                  <button onClick={() => handleDelete(car.id)} disabled={deleting === car.id}
                    className="flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl text-sm font-medium bg-red-500/10 text-red-500 hover:bg-red-500/20 transition disabled:opacity-50">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
