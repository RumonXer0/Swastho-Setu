import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { StatusTimeline } from "../../shared/components/StatusTimeline";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { formatCurrency, formatDateTime, formatNumber } from "../../shared/utils/format";

export const PatientOrdersPage: React.FC = () => {
  const { currentPatient, state, advanceMedicineOrderStatus, showToast } = useAppStore();
  const { lang, t } = useT();

  const orders = useMemo(() => {
    if (!currentPatient) return [];
    return state.medicineOrders
      .filter((o) => o.patientId === currentPatient.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [currentPatient, state.medicineOrders]);

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{t("patient.ordersTitle")}</h1>
        <Link to="/patient/medicines">
          <Button variant="teal" size="sm">{t("patient.browseMedicines")}</Button>
        </Link>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="w-5 h-5" />}
          title={t("patient.noOrdersYet")}
          action={
            <Link to="/patient/medicines">
              <Button variant="teal" size="sm">{t("patient.browseMedicines")}</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const clinic = state.clinics.find((c) => c.id === order.clinicId);
            const vis = getStatusVisual(order.status);
            const total = order.items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
            const canCancel = order.status === "placed" || order.status === "accepted";

            const steps =
              order.fulfilment === "pickup"
                ? [
                    { key: "placed", label: t("statuses.placed") },
                    { key: "accepted", label: t("statuses.accepted") },
                    { key: "packed", label: t("statuses.packed") },
                    { key: "ready_for_pickup", label: t("statuses.ready_for_pickup") },
                    { key: "delivered", label: t("statuses.delivered") },
                  ]
                : [
                    { key: "placed", label: t("statuses.placed") },
                    { key: "accepted", label: t("statuses.accepted") },
                    { key: "packed", label: t("statuses.packed") },
                    { key: "out_for_delivery", label: t("statuses.out_for_delivery") },
                    { key: "delivered", label: t("statuses.delivered") },
                  ];

            return (
              <Card key={order.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {clinic ? (lang === "bn" ? clinic.nameBn : clinic.name) : order.clinicId}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatDateTime(order.createdAt, lang)} · {order.fulfilment}
                      {order.trxId ? ` · TrxID: ${order.trxId}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">{formatCurrency(total, lang)}</span>
                    <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${order.status}`)}</Badge>
                  </div>
                </div>

                <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
                  {order.items.map((item) => {
                    const med = state.medicines.find((m) => m.id === item.medicineId);
                    return (
                      <li key={item.stockId} className="flex justify-between">
                        <span>
                          {med ? (lang === "bn" ? med.brandBn : med.brand) : item.medicineId} ×{" "}
                          <span className="tabular-nums">{formatNumber(item.qty, lang)}</span>
                        </span>
                        <span className="tabular-nums font-medium">{formatCurrency(item.unitPrice * item.qty, lang)}</span>
                      </li>
                    );
                  })}
                </ul>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                  <StatusTimeline
                    steps={steps}
                    currentKey={order.status}
                    cancelledLabel={t("statuses.cancelled")}
                    accent="teal"
                  />
                  {canCancel && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        advanceMedicineOrderStatus(order.id, "cancelled");
                        showToast(t("patient.orderCancelledRestored"), "info");
                      }}
                    >
                      {t("patient.cancelOrder")}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
