import React, { useEffect, useState } from "react";
import {
  Check,
  X,
  Clock,
  Store,
  Eye,
  ChevronDown,
  CheckCircle2,
  XCircle,
  Search,
} from "lucide-react";
import { useAdminAuth } from "../context/AdminAuthContext";
import { apiFetch } from "../../lib/api";
import { useLang } from "../../lib/i18n";

const STATUS_STYLES = {
  PENDING: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30",
  APPROVED: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30",
  REJECTED: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
};

const STATUS_ICONS = {
  PENDING: Clock,
  APPROVED: CheckCircle2,
  REJECTED: XCircle,
};

export default function SellerApplicationsPage() {
  const { token } = useAdminAuth();
  const { t } = useLang();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [adminNote, setAdminNote] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const data = await apiFetch("/admin/seller-applications", { token });
      setApplications(data.applications || []);
    } catch {
    } finally {
      setLoading(false);
    }
  }

  async function handleReview(id, status) {
    setActionLoading(true);
    try {
      await apiFetch(`/admin/seller-applications/${id}`, {
        method: "PATCH",
        body: { status, adminNote },
        token,
      });
      setSelected(null);
      setAdminNote("");
      load();
    } catch {
    } finally {
      setActionLoading(false);
    }
  }

  const filtered = applications
    .filter((a) => filter === "ALL" || a.status === filter)
    .filter((a) =>
      !search ||
      a.full_name.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase()) ||
      a.business_name.toLowerCase().includes(search.toLowerCase())
    );

  const counts = {
    ALL: applications.length,
    PENDING: applications.filter((a) => a.status === "PENDING").length,
    APPROVED: applications.filter((a) => a.status === "APPROVED").length,
    REJECTED: applications.filter((a) => a.status === "REJECTED").length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Store className="w-6 h-6 text-red-500" />
            {t("admin.sellers.title")}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t("admin.sellers.subtitle")}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex gap-2 flex-wrap">
          {["ALL", "PENDING", "APPROVED", "REJECTED"].map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                filter === s
                  ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}>
              {t(`admin.sellers.filter${s.charAt(0) + s.slice(1).toLowerCase()}`)} ({counts[s]})
            </button>
          ))}
        </div>
        <div className="relative sm:ml-auto">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("admin.sellers.search")}
            className="pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:border-red-500 w-full sm:w-64 transition" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-900/50 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-gray-500 dark:text-gray-400">
                <th className="px-4 py-3 font-medium">{t("admin.sellers.name")}</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">{t("admin.sellers.business")}</th>
                <th className="px-4 py-3 font-medium hidden md:table-cell">{t("admin.sellers.type")}</th>
                <th className="px-4 py-3 font-medium">{t("admin.sellers.status")}</th>
                <th className="px-4 py-3 font-medium hidden lg:table-cell">{t("admin.sellers.date")}</th>
                <th className="px-4 py-3 font-medium">{t("admin.sellers.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filtered.map((app) => {
                const Icon = STATUS_ICONS[app.status];
                return (
                  <tr key={app.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
                    <td className="px-4 py-3">
                      <div className="font-medium">{app.full_name}</div>
                      <div className="text-xs text-gray-500">{app.email}</div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">{app.business_name}</td>
                    <td className="px-4 py-3 hidden md:table-cell capitalize">{app.business_type}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_STYLES[app.status]}`}>
                        <Icon className="w-3.5 h-3.5" />
                        {app.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-gray-500">{new Date(app.created_at).toLocaleDateString("fr-FR")}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => { setSelected(app); setAdminNote(app.admin_note || ""); }}
                        className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-500">{t("admin.sellers.empty")}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">{t("admin.sellers.details")}</h2>
                <button onClick={() => setSelected(null)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-gray-500">{t("admin.sellers.name")}</span><p className="font-medium">{selected.full_name}</p></div>
                <div><span className="text-gray-500">{t("admin.sellers.email")}</span><p className="font-medium">{selected.email}</p></div>
                <div><span className="text-gray-500">{t("admin.sellers.phone")}</span><p className="font-medium">{selected.phone}</p></div>
                <div><span className="text-gray-500">{t("admin.sellers.business")}</span><p className="font-medium">{selected.business_name}</p></div>
                <div><span className="text-gray-500">{t("admin.sellers.type")}</span><p className="font-medium capitalize">{selected.business_type}</p></div>
                <div><span className="text-gray-500">{t("admin.sellers.city")}</span><p className="font-medium">{selected.city || "—"}</p></div>
              </div>

              {selected.description && (
                <div className="text-sm">
                  <span className="text-gray-500">{t("admin.sellers.description")}</span>
                  <p className="mt-1 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">{selected.description}</p>
                </div>
              )}

              {selected.paid && (
                <div className="text-sm bg-green-500/10 border border-green-500/30 rounded-xl p-3 text-green-600 dark:text-green-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  {t("admin.sellers.paid")} — {selected.plan}
                </div>
              )}

              {selected.status === "PENDING" && (
                <>
                  <div>
                    <label className="text-sm text-gray-500 mb-1 block">{t("admin.sellers.note")}</label>
                    <textarea rows={2} value={adminNote} onChange={(e) => setAdminNote(e.target.value)}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:border-red-500 transition resize-none" />
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => handleReview(selected.id, "APPROVED")} disabled={actionLoading}
                      className="flex-1 py-3 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition disabled:opacity-50 flex items-center justify-center gap-2">
                      <Check className="w-4 h-4" /> {t("admin.sellers.approve")}
                    </button>
                    <button onClick={() => handleReview(selected.id, "REJECTED")} disabled={actionLoading}
                      className="flex-1 py-3 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition disabled:opacity-50 flex items-center justify-center gap-2">
                      <X className="w-4 h-4" /> {t("admin.sellers.reject")}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
