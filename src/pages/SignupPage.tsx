import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CITIES } from "../data/seed";
import { Button } from "../shared/components/Button";
import { Card } from "../shared/components/Card";
import { PublicLayout } from "../shared/components/PublicLayout";
import { useT } from "../shared/i18n/useT";
import { useAppStore } from "../shared/store/AppStore";
import { ClinicKind, Role } from "../shared/types";
import { isValidBdPhone } from "../shared/utils/format";

export const SignupPage: React.FC = () => {
  const [role, setRole] = useState<Role>("patient");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState(CITIES[0].en);

  // Patient
  const [age, setAge] = useState("28");
  const [bloodGroup, setBloodGroup] = useState("O+");

  // Doctor
  const [specialty, setSpecialty] = useState("Medicine & Diabetes");
  const [degrees, setDegrees] = useState("MBBS, FCPS");
  const [fee, setFee] = useState("500");

  // Clinic
  const [kind, setKind] = useState<ClinicKind>("both");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});

  const { signupPatient, signupDoctor, signupClinic, showToast } = useAppStore();
  const { lang, t } = useT();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (!name.trim()) err.name = t("auth.errRequired");
    if (!isValidBdPhone(phone)) err.phone = t("auth.errPhone");

    if (role === "patient") {
      const nAge = Number(age);
      if (!nAge || nAge <= 0 || nAge > 120) err.age = t("auth.errPositiveNumber");
    } else if (role === "doctor") {
      const nFee = Number(fee);
      if (!nFee || nFee <= 0) err.fee = t("auth.errPositiveNumber");
    } else {
      if (!area.trim()) err.area = t("auth.errRequired");
      if (!address.trim()) err.address = t("auth.errRequired");
    }

    setErrors(err);
    if (Object.keys(err).length > 0) return;

    if (role === "patient") {
      signupPatient({ name, phone, city, age: Number(age), bloodGroup });
    } else if (role === "doctor") {
      signupDoctor({ name, phone, city, specialty, degrees, fee: Number(fee) });
    } else {
      signupClinic({ name, phone, city, kind, address, area });
    }

    showToast(t("auth.accountCreated"), "success");
    navigate(`/${role}`);
  };

  return (
    <PublicLayout>
      <div className="max-w-lg mx-auto px-4 py-10 sm:py-14">
        <Card padding="lg" className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{t("auth.signupTitle")}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t("auth.signupSubtitle")}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">{t("auth.selectRole")}</label>
              <div className="grid grid-cols-3 gap-2">
                {(["patient", "doctor", "clinic"] as Role[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`py-2.5 px-2 rounded-lg border text-xs font-medium cursor-pointer ${
                      role === r
                        ? "bg-slate-900 dark:bg-teal-600 text-white border-slate-900 dark:border-teal-600"
                        : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {r === "patient" ? t("app.rolePatient") : r === "doctor" ? t("app.roleDoctor") : t("app.roleClinic")}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="su-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t("auth.fullName")}
              </label>
              <input
                id="su-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
              {errors.name && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.name}</p>}
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="su-phone" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("app.phone")}
                </label>
                <input
                  id="su-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700 tabular-nums"
                />
                {errors.phone && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="su-city" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("app.city")}
                </label>
                <select
                  id="su-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-700"
                >
                  {CITIES.map((c) => (
                    <option key={c.en} value={c.en}>
                      {lang === "bn" ? c.bn : c.en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {role === "patient" && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="su-age" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t("auth.age")}
                  </label>
                  <input
                    id="su-age"
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
                  />
                  {errors.age && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.age}</p>}
                </div>
                <div>
                  <label htmlFor="su-bg" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t("auth.bloodGroup")}
                  </label>
                  <select
                    id="su-bg"
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {role === "doctor" && (
              <>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="su-spec" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t("auth.specialty")}
                    </label>
                    <input
                      id="su-spec"
                      type="text"
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="su-fee" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t("auth.fee")}
                    </label>
                    <input
                      id="su-fee"
                      type="number"
                      value={fee}
                      onChange={(e) => setFee(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
                    />
                    {errors.fee && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.fee}</p>}
                  </div>
                </div>
                <div>
                  <label htmlFor="su-deg" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t("auth.degrees")}
                  </label>
                  <input
                    id="su-deg"
                    type="text"
                    value={degrees}
                    onChange={(e) => setDegrees(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                  />
                </div>
              </>
            )}

            {role === "clinic" && (
              <>
                <div>
                  <label htmlFor="su-kind" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t("auth.clinicKind")}
                  </label>
                  <select
                    id="su-kind"
                    value={kind}
                    onChange={(e) => setKind(e.target.value as ClinicKind)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="both">{t("auth.kindBoth")}</option>
                    <option value="pharmacy">{t("auth.kindPharmacy")}</option>
                    <option value="lab">{t("auth.kindLab")}</option>
                  </select>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="su-area" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t("auth.area")}
                    </label>
                    <input
                      id="su-area"
                      type="text"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                    />
                    {errors.area && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.area}</p>}
                  </div>
                  <div>
                    <label htmlFor="su-addr" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t("auth.address")}
                    </label>
                    <input
                      id="su-addr"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                    />
                    {errors.address && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.address}</p>}
                  </div>
                </div>
              </>
            )}

            <Button type="submit" variant="teal" className="w-full">
              {t("auth.createAccountBtn")}
            </Button>
          </form>

          <p className="text-xs text-center text-slate-600 dark:text-slate-400">
            {t("auth.hasAccount")}{" "}
            <Link to="/login" className="font-semibold text-teal-700 dark:text-teal-400 hover:underline">
              {t("nav.login")}
            </Link>
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
};
