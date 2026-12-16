import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ImagePlus, Save, Trash2, Upload } from "lucide-react";
import { apiFetch, apiUpload } from "../../lib/api";
import { useSellerAuth } from "../context/SellerAuthContext";

const transmissions = { AUTOMATIC: "Automatique", MANUAL: "Manuelle" };
const fuels = { PETROL: "Essence", DIESEL: "Diesel", HYBRID: "Hybride", ELECTRIC: "Électrique" };
const categories = { ECONOMY: "Économique", SEDAN: "Berline", SUV: "SUV / 4x4", LUXURY: "Luxe", VAN: "Van / Utilitaire" };
const cities = ["Djibouti", "Balbala", "Arta", "Tadjourah", "Ali Sabieh", "Dikhil", "Obock"];

const defaultCar = {
  title: "", brand: "", model: "", year: new Date().getFullYear(),
  transmission: "AUTOMATIC", fuelType: "PETROL", category: "SUV",
  seats: 5, doors: 5, airConditioning: true, color: "", plateNumber: "",
  city: "Djibouti", address: "", images: [""], status: "DRAFT",
  isForRent: true, isForSale: false, rentPricePerDay: 0, salePrice: 0,
  mileage: 0, insurance: "", depositAmount: 0,
};

const inputClass = "w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-black/50 px-4 py-2.5 text-sm focus:outline-none focus:border-green-500 transition";

export default function SellerCarForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { token } = useSellerAuth();
  const [form, setForm] = useState(defaultCar);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    if (!isEdit) return;
    apiFetch(`/seller/cars/${id}`, { token })
      .then((data) => {
        const car = data.car;
        setForm({ ...defaultCar, ...car, images: car.images?.length > 0 ? car.images : [""] });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const handleFiles = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      const data = await apiUpload("/seller/uploads", { files, token });
      setForm((f) => ({ ...f, images: [...f.images.filter((u) => u?.trim()), ...data.urls] }));
    } catch (err) { setError(err.message); }
    finally { setUploading(false); e.target.value = ""; }
  };

  const removeImage = (i) => setForm((f) => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, images: form.images.filter((u) => u?.trim()) };
      if (isEdit) {
        await apiFetch(`/seller/cars/${id}`, { method: "PUT", token, body: payload });
      } else {
        await apiFetch("/seller/cars", { method: "POST", token, body: payload });
      }
      navigate("/seller/cars");
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to="/seller/cars" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white transition">
        <ArrowLeft className="w-4 h-4" /> Retour à mes véhicules
      </Link>

      <h1 className="text-2xl font-bold">{isEdit ? "Modifier le véhicule" : "Ajouter un véhicule"}</h1>

      {error && <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-500 text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Infos de base */}
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
          <h2 className="font-bold text-lg">Informations du véhicule</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1">
              <span className="text-sm text-gray-500">Titre de l'annonce *</span>
              <input type="text" required value={form.title} onChange={(e) => set("title", e.target.value)} className={inputClass} />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-gray-500">Marque *</span>
              <input type="text" required value={form.brand} onChange={(e) => set("brand", e.target.value)} className={inputClass} />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-gray-500">Modèle *</span>
              <input type="text" required value={form.model} onChange={(e) => set("model", e.target.value)} className={inputClass} />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-gray-500">Année *</span>
              <input type="number" required value={form.year} onChange={(e) => set("year", +e.target.value)} className={inputClass} />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-gray-500">Transmission</span>
              <select value={form.transmission} onChange={(e) => set("transmission", e.target.value)} className={inputClass}>
                {Object.entries(transmissions).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-sm text-gray-500">Carburant</span>
              <select value={form.fuelType} onChange={(e) => set("fuelType", e.target.value)} className={inputClass}>
                {Object.entries(fuels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-sm text-gray-500">Catégorie</span>
              <select value={form.category} onChange={(e) => set("category", e.target.value)} className={inputClass}>
                {Object.entries(categories).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-sm text-gray-500">Couleur</span>
              <input type="text" value={form.color} onChange={(e) => set("color", e.target.value)} className={inputClass} />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-gray-500">Kilométrage</span>
              <input type="number" value={form.mileage} onChange={(e) => set("mileage", +e.target.value)} className={inputClass} />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-gray-500">Plaque</span>
              <input type="text" value={form.plateNumber} onChange={(e) => set("plateNumber", e.target.value)} className={inputClass} />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-gray-500">Ville</span>
              <select value={form.city} onChange={(e) => set("city", e.target.value)} className={inputClass}>
                {cities.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-sm text-gray-500">Places</span>
              <input type="number" value={form.seats} onChange={(e) => set("seats", +e.target.value)} className={inputClass} />
            </label>
          </div>
        </div>

        {/* Prix */}
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
          <h2 className="font-bold text-lg">Tarification</h2>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isForRent} onChange={(e) => set("isForRent", e.target.checked)}
                className="w-4 h-4 accent-green-500" />
              <span className="text-sm font-medium">Location</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isForSale} onChange={(e) => set("isForSale", e.target.checked)}
                className="w-4 h-4 accent-green-500" />
              <span className="text-sm font-medium">Vente</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {form.isForRent && (
              <label className="space-y-1">
                <span className="text-sm text-gray-500">Prix location / jour (FDJ)</span>
                <input type="number" value={form.rentPricePerDay} onChange={(e) => set("rentPricePerDay", +e.target.value)} className={inputClass} />
              </label>
            )}
            {form.isForSale && (
              <label className="space-y-1">
                <span className="text-sm text-gray-500">Prix de vente (FDJ)</span>
                <input type="number" value={form.salePrice} onChange={(e) => set("salePrice", +e.target.value)} className={inputClass} />
              </label>
            )}
            <label className="space-y-1">
              <span className="text-sm text-gray-500">Caution (FDJ)</span>
              <input type="number" value={form.depositAmount} onChange={(e) => set("depositAmount", +e.target.value)} className={inputClass} />
            </label>
          </div>
        </div>

        {/* Photos */}
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
          <h2 className="font-bold text-lg">Photos</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {form.images.filter((u) => u?.trim()).map((url, i) => (
              <div key={i} className="relative group rounded-xl overflow-hidden h-32 bg-gray-200 dark:bg-gray-800">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(i)}
                  className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
              className="h-32 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center gap-2 hover:border-green-500 transition text-gray-400 hover:text-green-500">
              {uploading ? <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin" /> : <ImagePlus className="w-6 h-6" />}
              <span className="text-xs">{uploading ? "Upload..." : "Ajouter"}</span>
            </button>
          </div>
          <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={handleFiles} />
        </div>

        {/* Statut + Submit */}
        <div className="flex flex-col sm:flex-row gap-3">
          <select value={form.status} onChange={(e) => set("status", e.target.value)}
            className="px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-black/50 text-sm focus:outline-none focus:border-green-500">
            <option value="DRAFT">Brouillon</option>
            <option value="PUBLISHED">Publier maintenant</option>
          </select>
          <button type="submit" disabled={saving}
            className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-green-500/30 transition disabled:opacity-50 flex items-center justify-center gap-2">
            <Save className="w-4 h-4" />
            {saving ? "Enregistrement..." : isEdit ? "Mettre à jour" : "Enregistrer"}
          </button>
        </div>
      </form>
    </div>
  );
}
