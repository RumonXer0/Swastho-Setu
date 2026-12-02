import React, { useMemo } from "react";
import { Package } from "lucide-react";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { StatusTimeline } from "../../shared/components/StatusTimeline";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { MedicineOrderStatus } from "../../shared/types";
import { formatCurrency, formatDateTime, formatNumber } from "../../shared/utils/format";

export const ClinicOrdersPage: React.FC = () => {
  const { currentClinic, state, advanceMedicineOrderStatus, showToast } = useAppStore();
  const { lang, t } = useT();

  const orders = useMemo(() => {
    if (!currentClinic) return [];
    return state.medicineOrders
      .filter((o) => o.clinicId === currentClinic.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [currentClinic, state.medicineOrders]);

  if (!currentClinic) return null;

  const getNextStage = (status: MedicineOrderStatus, fulfilment: "pickup" | "delivery"): { next?: MedicineOrderStatus; label?: string } => {
    if (status === "placed") return { next: "accepted", label: t("clinic.acceptOrder") };
    if (status === "accepted") return { next: "packed", label: t("clinic.packOrder") };
    if (status === "packed") {
      return fulfilment === "pickup"
        ? { next: "ready_for_pickup", label: t("clinic.readyPickup") }
        : { next: "out_for_delivery", label: t("clinic.dispatchOrder") };
    }
    if (status === "out_for_delivery" || status === "ready_for_pickup") {
      return { next: "delivered", label: t("clinic.markDelivered") };
    }
    return {};
  };

  return (
    <div className="max-w-5xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
        {t("clinic.ordersTitle")}
      </h1>

      {orders.length === 0 ? (
        <EmptyState icon={<Package className="w-5 h-5" />} title={t("app.noData")} />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const patient = state.patients.find((p) => p.id === order.patientId);
            const vis = getStatusVisual(order.status);
            const total = order.items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
            const { next, label } = getNextStage(order.status, order.fulfilment);
            const canCancel = order.status === "placed" || order.status === "accepted" || order.status === "packed";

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
                      {patient ? (lang === "bn" ? patient.nameBn : patient.name) : order.patientId}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatDateTime(order.createdAt, lang)} · {order.fulfilment}
                      {order.address ? ` · ${order.address}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {formatCurrency(total, lang)}
                    </span>
                    <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${order.status}`)}</Badge>
                  </div>
                </div>

                <ul className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-3 space-y-1">
                  {order.items.map((item) => {
                    const med = state.medicines.find((m) => m.id === item.medicineId);
                    return (
                      <li key={item.stockId} className="flex justify-between">
                        <span>
                          {med ? (lang === "bn" ? med.brandBn : med.brand) : item.medicineId} ×{" "}
                          <span className="tabular-nums">{formatNumber(item.qty, lang)}</span>
                        </span>
                        <span className="tabular-nums">{formatCurrency(item.unitPrice * item.qty, lang)}</span>
                      </li>
                    );
                  })}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <StatusTimeline
                    steps={steps}
                    currentKey={order.status}
                    cancelledLabel={t("statuses.cancelled")}
                    accent="amber"
                  />
                  <div className="flex items-center gap-2">
                    {next && label && (
                      <Button
                        variant="amber"
                        size="sm"
                        onClick={() => {
                          advanceMedicineOrderStatus(order.id, next);
                          showToast(t("clinic.orderUpdated"), "success");
                        }}
                      >
                        {label}
                      </Button>
                    )}
                    {canCancel && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          advanceMedicineOrderStatus(order.id, "cancelled");
                          showToast(t("patient.orderCancelledRestored"), "info");
                        }}
                      >
                        {t("app.cancel")}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
