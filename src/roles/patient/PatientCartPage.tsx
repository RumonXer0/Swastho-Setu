import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { Modal } from "../../shared/components/Modal";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { formatCurrency, formatNumber } from "../../shared/utils/format";

export const PatientCartPage: React.FC = () => {
  const { state, currentPatient, updateCartQty, removeFromCart, placeMedicineOrder, showToast } = useAppStore();
  const { lang, t } = useT();
  const navigate = useNavigate();

  const [fulfilment, setFulfilment] = useState<"pickup" | "delivery">("pickup");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<"cod" | "bkash_mock">("cod");
  const [addrError, setAddrError] = useState("");
  const [bkashOpen, setBkashOpen] = useState(false);
  const [bkashPin, setBkashPin] = useState("1234");

  if (!currentPatient) return null;

  const clinic = state.cart[0] ? state.clinics.find((c) => c.id === state.cart[0].clinicId) : undefined;
  const total = state.cart.reduce((sum, item) => {
    const stk = state.stock.find((s) => s.id === item.stockId);
    return sum + (stk ? stk.price * item.qty : 0);
  }, 0);

  const submitOrder = (trxId?: string) => {
    const ok = placeMedicineOrder({
      patientId: currentPatient.id,
      fulfilment,
      address: fulfilment === "delivery" ? address : undefined,
      payment,
      trxId,
    });
    if (ok) {
      showToast(t("patient.orderPlacedSuccess"), "success");
      navigate("/patient/orders");
    }
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (fulfilment === "delivery" && !address.trim()) {
      setAddrError(t("auth.errRequired"));
      return;
    }
    setAddrError("");
    if (payment === "bkash_mock") {
      setBkashOpen(true);
    } else {
      submitOrder();
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{t("patient.cartTitle")}</h1>

      {state.cart.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="w-5 h-5" />}
          title={t("patient.cartEmpty")}
          action={
            <Link to="/patient/medicines">
              <Button variant="teal">{t("patient.browseMedicines")}</Button>
            </Link>
          }
        />
      ) : (
        <form onSubmit={handleCheckout} className="space-y-5" noValidate>
          <Card className="space-y-3">
            {clinic && (
              <p className="text-xs font-semibold text-teal-800 dark:text-teal-400 pb-2 border-b border-slate-100 dark:border-slate-800">
                {lang === "bn" ? clinic.nameBn : clinic.name} · {lang === "bn" ? clinic.areaBn : clinic.area}
              </p>
            )}

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {state.cart.map((item) => {
                const med = state.medicines.find((m) => m.id === item.medicineId);
                const stk = state.stock.find((s) => s.id === item.stockId);
                if (!med || !stk) return null;
                return (
                  <div key={item.stockId} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {lang === "bn" ? med.brandBn : med.brand} ({med.strength})
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                        {formatCurrency(stk.price, lang)} × {formatNumber(item.qty, lang)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateCartQty(item.stockId, item.qty - 1)}
                        className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        {formatNumber(item.qty, lang)}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateCartQty(item.stockId, item.qty + 1)}
                        disabled={item.qty >= stk.qty}
                        className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={t("app.remove")}
                        onClick={() => removeFromCart(item.stockId)}
                        className="w-8 h-8 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Total</span>
              <span className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">{formatCurrency(total, lang)}</span>
            </div>
          </Card>

          <Card className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">{t("patient.fulfilmentMethod")}</label>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setFulfilment("pickup")}
                  className={`p-3 rounded-lg border text-xs font-medium text-left cursor-pointer ${
                    fulfilment === "pickup"
                      ? "bg-teal-50 dark:bg-teal-950/60 border-teal-700 dark:border-teal-500 text-teal-900 dark:text-teal-200"
                      : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {t("patient.pickup")}
                </button>
                <button
                  type="button"
                  onClick={() => setFulfilment("delivery")}
                  className={`p-3 rounded-lg border text-xs font-medium text-left cursor-pointer ${
                    fulfilment === "delivery"
                      ? "bg-teal-50 dark:bg-teal-950/60 border-teal-700 dark:border-teal-500 text-teal-900 dark:text-teal-200"
                      : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {t("patient.delivery")}
                </button>
              </div>
            </div>

            {fulfilment === "delivery" && (
              <div>
                <label htmlFor="cart-addr" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("patient.deliveryAddress")}
                </label>
                <input
                  id="cart-addr"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t("patient.addressPlaceholder")}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                />
                {addrError && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{addrError}</p>}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">{t("patient.paymentMethod")}</label>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPayment("cod")}
                  className={`p-3 rounded-lg border text-xs font-medium text-left cursor-pointer ${
                    payment === "cod"
                      ? "bg-teal-50 dark:bg-teal-950/60 border-teal-700 dark:border-teal-500 text-teal-900 dark:text-teal-200"
                      : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {t("patient.paymentCod")}
                </button>
                <button
                  type="button"
                  onClick={() => setPayment("bkash_mock")}
                  className={`p-3 rounded-lg border text-xs font-medium text-left cursor-pointer ${
                    payment === "bkash_mock"
                      ? "bg-pink-50 dark:bg-pink-950/50 border-pink-600 dark:border-pink-500 text-pink-900 dark:text-pink-200"
                      : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {t("patient.paymentBkash")}
                </button>
              </div>
            </div>

            <Button type="submit" variant="teal" size="lg" className="w-full">
              {t("patient.placeOrder")}
            </Button>
          </Card>
        </form>
      )}

      <Modal open={bkashOpen} onClose={() => setBkashOpen(false)} title={t("patient.bkashMockTitle")} maxWidth="sm">
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-pink-50 dark:bg-pink-950/50 border border-pink-200 dark:border-pink-800 space-y-1">
            <p className="text-sm font-bold text-pink-900 dark:text-pink-200 tabular-nums">{formatCurrency(total, lang)}</p>
            <p className="text-xs text-pink-800 dark:text-pink-300">{t("patient.bkashMockDesc")}</p>
          </div>
          <div>
            <label htmlFor="bkash-pin" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t("patient.bkashPinLabel")}
            </label>
            <input
              id="bkash-pin"
              type="password"
              value={bkashPin}
              onChange={(e) => setBkashPin(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 font-mono"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setBkashOpen(false)}>{t("app.cancel")}</Button>
            <Button
              variant="teal"
              onClick={() => {
                setBkashOpen(false);
                submitOrder(`BKX${Math.floor(100000 + Math.random() * 900000)}`);
              }}
            >
              {t("app.confirm")}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
