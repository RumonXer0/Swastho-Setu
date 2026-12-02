import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bot, MapPin, Pill, Search, ShoppingCart, Snowflake } from "lucide-react";
import { CITIES } from "../../data/seed";
import { Badge } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { Modal } from "../../shared/components/Modal";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { StockItem } from "../../shared/types";
import { formatCurrency, formatNumber, formatRelativeTime } from "../../shared/utils/format";

export const PatientMedicinesPage: React.FC = () => {
  const { state, addToCart, showToast } = useAppStore();
  const { lang, t } = useT();

  const [query, setQuery] = useState("");
  const [city, setCity] = useState("all");
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [coldChainOnly, setColdChainOnly] = useState(false);
  const [fewLeftOnly, setFewLeftOnly] = useState(false);
  const [conflictItem, setConflictItem] = useState<StockItem | null>(null);

  const enrichedStock = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.stock
      .map((s) => {
        const med = state.medicines.find((m) => m.id === s.medicineId);
        const clinic = state.clinics.find((c) => c.id === s.clinicId);
        return { stock: s, med, clinic };
      })
      .filter(({ stock, med, clinic }) => {
        if (!med || !clinic) return false;
        if (q) {
          const hay = `${med.brand} ${med.brandBn} ${med.generic} ${med.genericBn} ${clinic.name} ${clinic.nameBn}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (city !== "all" && clinic.city !== city) return false;
        if (emergencyOnly && !clinic.emergencyReady) return false;
        if (coldChainOnly && !stock.coldChain) return false;
        if (fewLeftOnly && (stock.qty <= 0 || stock.qty >= 10)) return false;
        return true;
      })
      .sort((a, b) => a.clinic!.distanceKm - b.clinic!.distanceKm || b.stock.qty - a.stock.qty);
  }, [state.stock, state.medicines, state.clinics, query, city, emergencyOnly, coldChainOnly, fewLeftOnly]);

  // Generic substitute suggestions when searching
  const substitutes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const matchedMeds = state.medicines.filter(
      (m) => m.brand.toLowerCase().includes(q) || m.generic.toLowerCase().includes(q)
    );
    const generics = new Set(matchedMeds.map((m) => m.generic));
    return state.medicines.filter(
      (m) => generics.has(m.generic) && !matchedMeds.some((mm) => mm.id === m.id)
    );
  }, [query, state.medicines]);

  const handleAdd = (item: StockItem) => {
    const res = addToCart(item, 1, false);
    if (res === "added") {
      showToast(t("patient.addedToCart"), "success");
    } else if (res === "clinic_conflict") {
      setConflictItem(item);
    }
  };

  const cartCount = state.cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            {t("patient.medicinesTitle")}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{t("patient.medicinesSub")}</p>
        </div>
        {cartCount > 0 && (
          <Link to="/patient/cart">
            <Button variant="teal" icon={<ShoppingCart className="w-4 h-4" />}>
              {t("nav.cart")} ({formatNumber(cartCount, lang)})
            </Button>
          </Link>
        )}
      </div>

      {/* AI Medicine Finder Card */}
      <Card className="bg-slate-900 dark:bg-slate-900 text-white border-slate-900 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-700 text-white flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white">{t("patient.aiMedCardTitle")}</h2>
              <Badge tone="info">{t("ai.comingSoonBadge")}</Badge>
            </div>
            <p className="text-xs text-slate-300 mt-1">{t("patient.aiMedCardDesc")}</p>
          </div>
        </div>
        <Link to="/patient/medicines/ai-finder" className="shrink-0">
          <Button variant="teal" size="sm">{t("patient.openAiMedFinder")}</Button>
        </Link>
      </Card>

      {/* Search & Filters */}
      <Card padding="sm" className="space-y-3">
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("patient.searchMedsPlaceholder")}
              aria-label={t("patient.searchMedsPlaceholder")}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label={t("patient.cityFilter")}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          >
            <option value="all">{t("patient.cityFilter")}: {t("app.all")}</option>
            {CITIES.map((c) => (
              <option key={c.en} value={c.en}>{lang === "bn" ? c.bn : c.en}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setEmergencyOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
              emergencyOnly
                ? "bg-teal-700 text-white border-teal-700"
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700"
            }`}
          >
            {t("patient.emergencyReadyFilter")}
          </button>
          <button
            type="button"
            onClick={() => setColdChainOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer inline-flex items-center gap-1 ${
              coldChainOnly
                ? "bg-teal-700 text-white border-teal-700"
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700"
            }`}
          >
            <Snowflake className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t("patient.coldChainFilter")}</span>
          </button>
          <button
            type="button"
            onClick={() => setFewLeftOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
              fewLeftOnly
                ? "bg-teal-700 text-white border-teal-700"
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700"
            }`}
          >
            {t("patient.fewLeftFilter")}
          </button>
        </div>

        {substitutes.length > 0 && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t("patient.genericSubstitutes")}:</span>
            {substitutes.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setQuery(sub.brand)}
                className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                {lang === "bn" ? sub.brandBn : sub.brand} ({sub.strength})
              </button>
            ))}
          </div>
        )}
      </Card>

      {/* Stock Results */}
      {enrichedStock.length === 0 ? (
        <EmptyState
          icon={<Pill className="w-5 h-5" />}
          title={t("app.noData")}
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setQuery("");
                setCity("all");
                setEmergencyOnly(false);
                setColdChainOnly(false);
                setFewLeftOnly(false);
              }}
            >
              {t("patient.clearFilters")}
            </Button>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {enrichedStock.slice(0, 40).map(({ stock, med, clinic }) => {
            if (!med || !clinic) return null;
            const outOfStock = stock.qty <= 0;
            const fewLeft = stock.qty > 0 && stock.qty < 10;

            return (
              <Card key={stock.id} className="flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        {lang === "bn" ? med.brandBn : med.brand}{" "}
                        <span className="text-xs font-normal text-slate-600 dark:text-slate-400">{med.strength}</span>
                      </h2>
                      {stock.coldChain && (
                        <Badge tone="info" icon={<Snowflake className="w-3 h-3" />}>
                          {t("patient.coldChainFilter")}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {lang === "bn" ? med.genericBn : med.generic} · {lang === "bn" ? med.formBn : med.form}
                    </p>
                  </div>
                  <p className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
                    {formatCurrency(stock.price, lang)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                  <div className="space-y-0.5">
                    <p className="font-medium text-slate-800 dark:text-slate-200">
                      {lang === "bn" ? clinic.nameBn : clinic.name}
                    </p>
                    <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <MapPin className="w-3 h-3" aria-hidden="true" />
                      <span>{lang === "bn" ? clinic.cityBn : clinic.city}</span>
                      <span>·</span>
                      <span>{t("patient.awayKm", { km: clinic.distanceKm })}</span>
                      <span>·</span>
                      <span>{t("patient.updatedAgo", { time: formatRelativeTime(stock.updatedAt, lang) })}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge tone={outOfStock ? "danger" : fewLeft ? "warning" : "success"}>
                      {outOfStock ? t("patient.outOfStock") : t("patient.inStockCount", { qty: stock.qty })}
                    </Badge>
                    <Button
                      variant="teal"
                      size="sm"
                      disabled={outOfStock}
                      onClick={() => handleAdd(stock)}
                    >
                      {t("patient.addToCart")}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(conflictItem)}
        onClose={() => setConflictItem(null)}
        title={t("nav.cart")}
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-700 dark:text-slate-300">{t("patient.differentClinicWarn")}</p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConflictItem(null)}>{t("app.cancel")}</Button>
            <Button
              variant="teal"
              onClick={() => {
                if (conflictItem) {
                  addToCart(conflictItem, 1, true);
                  showToast(t("patient.addedToCart"), "success");
                }
                setConflictItem(null);
              }}
            >
              {t("patient.clearAndAdd")}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
