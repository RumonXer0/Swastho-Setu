import React, { useMemo, useState } from "react";
import { FileSpreadsheet, Pill, Plus, QrCode, Search, Snowflake, Trash2 } from "lucide-react";
import { Badge } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { Modal } from "../../shared/components/Modal";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { daysUntil, formatCurrency, formatDate, formatNumber, formatRelativeTime } from "../../shared/utils/format";

interface CsvPreviewRow {
  medicineId: string;
  brand: string;
  qty: number;
  price: number;
  expiryDate: string;
  coldChain: boolean;
}

const SAMPLE_CSV_TEXT = `brand,qty,price,expiryDate,coldChain
Azithrocin 500mg,35,210,2027-06-30,false
Lantus SoloStar,8,890,2027-03-15,true
Fexo 120mg,40,90,2027-09-20,false`;

export const ClinicInventoryPage: React.FC = () => {
  const { currentClinic, state, updateStockItem, addStockItem, removeStockItem, importStockItems, showToast } =
    useAppStore();
  const { lang, t } = useT();

  const [query, setQuery] = useState("");
  const [filterLow, setFilterLow] = useState(false);
  const [filterExpiring, setFilterExpiring] = useState(false);
  const [filterCold, setFilterCold] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [newMedId, setNewMedId] = useState(state.medicines[0]?.id ?? "med-1");
  const [newQty, setNewQty] = useState("25");
  const [newPrice, setNewPrice] = useState("12");
  const [newExpiry, setNewExpiry] = useState("2027-08-15");
  const [newCold, setNewCold] = useState(false);

  const [csvOpen, setCsvOpen] = useState(false);
  const [csvRows, setCsvRows] = useState<CsvPreviewRow[]>([]);
  const [barcodeOpen, setBarcodeOpen] = useState(false);

  const myStock = useMemo(() => {
    if (!currentClinic) return [];
    const q = query.trim().toLowerCase();
    return state.stock
      .filter((s) => s.clinicId === currentClinic.id)
      .map((s) => ({
        stock: s,
        med: state.medicines.find((m) => m.id === s.medicineId),
      }))
      .filter(({ stock, med }) => {
        if (!med) return false;
        if (q) {
          const hay = `${med.brand} ${med.brandBn} ${med.generic} ${med.genericBn}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (filterLow && stock.qty >= 10) return false;
        if (filterExpiring && daysUntil(stock.expiryDate) > 30) return false;
        if (filterCold && !stock.coldChain) return false;
        return true;
      });
  }, [currentClinic, state.stock, state.medicines, query, filterLow, filterExpiring, filterCold]);

  if (!currentClinic) return null;

  const parseCsvText = (text: string) => {
    const lines = text.trim().split(/\r?\n/).slice(1);
    const parsed: CsvPreviewRow[] = [];
    for (const line of lines) {
      const [brandRaw, qtyRaw, priceRaw, expiryRaw, coldRaw] = line.split(",").map((v) => v.trim());
      if (!brandRaw) continue;
      const med =
        state.medicines.find((m) => brandRaw.toLowerCase().includes(m.brand.toLowerCase())) ?? state.medicines[0];
      parsed.push({
        medicineId: med.id,
        brand: `${med.brand} ${med.strength}`,
        qty: Math.max(1, Number(qtyRaw) || 10),
        price: Math.max(1, Number(priceRaw) || med.price),
        expiryDate: expiryRaw || "2027-06-30",
        coldChain: coldRaw === "true",
      });
    }
    setCsvRows(parsed);
  };

  const handleFileCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") parseCsvText(reader.result);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addStockItem({
      clinicId: currentClinic.id,
      medicineId: newMedId,
      qty: Number(newQty) || 10,
      price: Number(newPrice) || 20,
      expiryDate: newExpiry,
      coldChain: newCold,
    });
    setAddOpen(false);
    showToast(t("clinic.stockAdded"), "success");
  };

  return (
    <div className="max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          {t("clinic.inventoryTitle")}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" icon={<QrCode className="w-4 h-4" />} onClick={() => setBarcodeOpen(true)}>
            {t("clinic.barcodeBtn")}
          </Button>
          <Button variant="secondary" size="sm" icon={<FileSpreadsheet className="w-4 h-4" />} onClick={() => setCsvOpen(true)}>
            {t("clinic.csvImportBtn")}
          </Button>
          <Button variant="amber" size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setAddOpen(true)}>
            {t("clinic.addStockBtn")}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("clinic.searchStock")}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterLow((v) => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
              filterLow
                ? "bg-amber-600 text-white border-amber-600"
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700"
            }`}
          >
            {t("clinic.filterLow")}
          </button>
          <button
            type="button"
            onClick={() => setFilterExpiring((v) => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
              filterExpiring
                ? "bg-amber-600 text-white border-amber-600"
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700"
            }`}
          >
            {t("clinic.filterExpiring")}
          </button>
          <button
            type="button"
            onClick={() => setFilterCold((v) => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer inline-flex items-center gap-1 ${
              filterCold
                ? "bg-amber-600 text-white border-amber-600"
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700"
            }`}
          >
            <Snowflake className="w-3.5 h-3.5" />
            <span>{t("clinic.filterCold")}</span>
          </button>
        </div>
      </Card>

      {/* Stock Table */}
      {myStock.length === 0 ? (
        <EmptyState icon={<Pill className="w-5 h-5" />} title={t("app.noData")} />
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <th className="px-4 py-3">{t("doctor.medicineName")}</th>
                  <th className="px-4 py-3">{t("clinic.qtyLabel")}</th>
                  <th className="px-4 py-3">{t("clinic.priceLabel")}</th>
                  <th className="px-4 py-3">{t("clinic.expiryLabel")}</th>
                  <th className="px-4 py-3">{t("app.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {myStock.map(({ stock, med }) => {
                  if (!med) return null;
                  const expDays = daysUntil(stock.expiryDate);
                  return (
                    <tr key={stock.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {lang === "bn" ? med.brandBn : med.brand} ({med.strength})
                          </span>
                          {stock.coldChain && <Badge tone="info">{t("clinic.filterCold")}</Badge>}
                          {stock.qty < 10 && <Badge tone="danger">{t("clinic.filterLow")}</Badge>}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {lang === "bn" ? med.genericBn : med.generic} · {formatRelativeTime(stock.updatedAt, lang)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          aria-label={`${med.brand} quantity`}
                          value={stock.qty}
                          onChange={(e) => {
                            updateStockItem(stock.id, Math.max(0, Number(e.target.value)), stock.price);
                          }}
                          className="w-20 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 tabular-nums"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-slate-500 dark:text-slate-400">৳</span>
                          <input
                            type="number"
                            min={1}
                            aria-label={`${med.brand} price`}
                            value={stock.price}
                            onChange={(e) => {
                              updateStockItem(stock.id, stock.qty, Math.max(1, Number(e.target.value)));
                            }}
                            className="w-20 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 tabular-nums"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs tabular-nums">
                        <span className={expDays <= 30 ? "text-red-700 dark:text-red-400 font-semibold" : "text-slate-700 dark:text-slate-300"}>
                          {formatDate(stock.expiryDate, lang)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          aria-label={t("app.remove")}
                          onClick={() => {
                            removeStockItem(stock.id);
                            showToast(t("clinic.stockRemoved"), "info");
                          }}
                          className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Stock Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title={t("clinic.addStockBtn")} maxWidth="sm">
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div>
            <label htmlFor="add-med" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t("doctor.medicineName")}
            </label>
            <select
              id="add-med"
              value={newMedId}
              onChange={(e) => {
                const med = state.medicines.find((m) => m.id === e.target.value);
                setNewMedId(e.target.value);
                if (med) {
                  setNewPrice(String(med.price));
                  setNewCold(Boolean(med.coldChain));
                }
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {state.medicines.map((m) => (
                <option key={m.id} value={m.id}>
                  {lang === "bn" ? m.brandBn : m.brand} {m.strength} ({m.generic})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="add-qty" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t("clinic.qtyLabel")}
              </label>
              <input
                id="add-qty"
                type="number"
                min={0}
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="add-price" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t("clinic.priceLabel")}
              </label>
              <input
                id="add-price"
                type="number"
                min={1}
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
          </div>
          <div>
            <label htmlFor="add-exp" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t("clinic.expiryLabel")}
            </label>
            <input
              id="add-exp"
              type="date"
              value={newExpiry}
              onChange={(e) => setNewExpiry(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={newCold}
              onChange={(e) => setNewCold(e.target.checked)}
              className="accent-amber-600"
            />
            <span>{t("clinic.filterCold")}</span>
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>{t("app.cancel")}</Button>
            <Button type="submit" variant="amber">{t("app.add")}</Button>
          </div>
        </form>
      </Modal>

      {/* CSV Import Mock Modal */}
      <Modal open={csvOpen} onClose={() => setCsvOpen(false)} title={t("clinic.csvModalTitle")}>
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">{t("clinic.csvModalDesc")}</p>
          <div className="flex flex-wrap items-center gap-2">
            <label className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
              <span>Choose .csv file</span>
              <input type="file" accept=".csv,text/csv" onChange={handleFileCsv} className="sr-only" />
            </label>
            <Button variant="secondary" size="sm" onClick={() => parseCsvText(SAMPLE_CSV_TEXT)}>
              {t("clinic.loadSampleCsv")}
            </Button>
          </div>

          {csvRows.length > 0 && (
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                  <tr>
                    <th className="px-3 py-2">{t("doctor.medicineName")}</th>
                    <th className="px-3 py-2">{t("clinic.qtyLabel")}</th>
                    <th className="px-3 py-2">{t("clinic.priceLabel")}</th>
                    <th className="px-3 py-2">{t("clinic.expiryLabel")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                  {csvRows.map((r, i) => (
                    <tr key={i}>
                      <td className="px-3 py-2 font-medium">{r.brand}</td>
                      <td className="px-3 py-2 tabular-nums">{formatNumber(r.qty, lang)}</td>
                      <td className="px-3 py-2 tabular-nums">{formatCurrency(r.price, lang)}</td>
                      <td className="px-3 py-2 tabular-nums">{r.expiryDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCsvOpen(false)}>{t("app.cancel")}</Button>
            <Button
              variant="amber"
              disabled={csvRows.length === 0}
              onClick={() => {
                importStockItems(currentClinic.id, csvRows);
                showToast(t("clinic.csvImported", { count: csvRows.length }), "success");
                setCsvRows([]);
                setCsvOpen(false);
              }}
            >
              {t("clinic.importRowsBtn", { count: csvRows.length })}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Barcode Scan Mock Modal */}
      <Modal open={barcodeOpen} onClose={() => setBarcodeOpen(false)} title={t("clinic.barcodeModalTitle")} maxWidth="sm">
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">{t("clinic.barcodeModalDesc")}</p>
          <div className="p-6 rounded-xl bg-slate-900 dark:bg-slate-950 text-center text-white font-mono text-xs space-y-2 border border-slate-800">
            <QrCode className="w-10 h-10 mx-auto text-amber-400" />
            <p>EAN-13: 8901234567892</p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setBarcodeOpen(false)}>{t("app.cancel")}</Button>
            <Button
              variant="amber"
              onClick={() => {
                const sampleMed = state.medicines.find((m) => m.id === "med-16") ?? state.medicines[0];
                setNewMedId(sampleMed.id);
                setNewPrice(String(sampleMed.price));
                setNewQty("30");
                setNewCold(Boolean(sampleMed.coldChain));
                setBarcodeOpen(false);
                setAddOpen(true);
              }}
            >
              {t("clinic.simulateScan")}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
