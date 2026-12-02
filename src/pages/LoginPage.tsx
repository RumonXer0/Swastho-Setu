import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Building2, KeyRound, Stethoscope, UserRound } from "lucide-react";
import { Button } from "../shared/components/Button";
import { Card } from "../shared/components/Card";
import { PublicLayout } from "../shared/components/PublicLayout";
import { useT } from "../shared/i18n/useT";
import { useAppStore } from "../shared/store/AppStore";
import { Role } from "../shared/types";
import { isValidBdPhone } from "../shared/utils/format";

export const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialRole = (searchParams.get("role") as Role) || "patient";
  const validRole: Role = ["patient", "doctor", "clinic"].includes(initialRole) ? initialRole : "patient";

  const [role, setRole] = useState<Role>(validRole);
  const [phone, setPhone] = useState("01711223344");
  const [otp, setOtp] = useState("1234");
  const [errors, setErrors] = useState<{ phone?: string; otp?: string }>({});

  const { loginWithRole, loginDemoAccount, showToast } = useAppStore();
  const { t } = useT();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErr: { phone?: string; otp?: string } = {};
    if (!isValidBdPhone(phone)) nextErr.phone = t("auth.errPhone");
    if (!/^\d{4}$/.test(otp.trim())) nextErr.otp = t("auth.errOtp");

    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    loginWithRole(role, phone);
    showToast(t("auth.welcomeBack"), "success");
    navigate(`/${role}`);
  };

  const handleDemo = (targetRole: Role) => {
    loginDemoAccount(targetRole);
    showToast(t("auth.welcomeBack"), "success");
    navigate(`/${targetRole}`);
  };

  const roles: { value: Role; label: string; icon: React.ReactNode; defaultPhone: string }[] = [
    { value: "patient", label: t("app.rolePatient"), icon: <UserRound className="w-4 h-4" />, defaultPhone: "01711223344" },
    { value: "doctor", label: t("app.roleDoctor"), icon: <Stethoscope className="w-4 h-4" />, defaultPhone: "01811334455" },
    { value: "clinic", label: t("app.roleClinic"), icon: <Building2 className="w-4 h-4" />, defaultPhone: "01911445566" },
  ];

  return (
    <PublicLayout>
      <div className="max-w-lg mx-auto px-4 py-10 sm:py-14 space-y-5">
        <Card padding="lg" className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{t("auth.loginTitle")}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t("auth.loginSubtitle")}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">{t("auth.selectRole")}</label>
              <div className="grid grid-cols-3 gap-2">
                {roles.map((r) => {
                  const active = role === r.value;
                  return (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => {
                        setRole(r.value);
                        setPhone(r.defaultPhone);
                      }}
                      className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-slate-900 dark:bg-teal-600 text-white border-slate-900 dark:border-teal-600"
                          : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                      }`}
                    >
                      {r.icon}
                      <span className="text-center leading-tight">{r.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="login-phone" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t("app.phone")}
              </label>
              <input
                id="login-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01711223344"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-700 tabular-nums"
              />
              {errors.phone && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.phone}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-otp" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t("auth.otpLabel")}
                </label>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{t("auth.otpHint")}</span>
              </div>
              <input
                id="login-otp"
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="1234"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-teal-700 tabular-nums"
              />
              {errors.otp && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.otp}</p>}
            </div>

            <Button type="submit" variant="teal" className="w-full" icon={<KeyRound className="w-4 h-4" />}>
              {t("auth.loginButton")}
            </Button>
          </form>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t("auth.demoSectionTitle")}</p>
            <div className="grid gap-2">
              <Button variant="secondary" className="w-full justify-start" onClick={() => handleDemo("patient")} icon={<UserRound className="w-4 h-4 text-teal-700 dark:text-teal-400" />}>
                {t("auth.useDemoPatient")}
              </Button>
              <Button variant="secondary" className="w-full justify-start" onClick={() => handleDemo("doctor")} icon={<Stethoscope className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />}>
                {t("auth.useDemoDoctor")}
              </Button>
              <Button variant="secondary" className="w-full justify-start" onClick={() => handleDemo("clinic")} icon={<Building2 className="w-4 h-4 text-amber-700 dark:text-amber-400" />}>
                {t("auth.useDemoClinic")}
              </Button>
            </div>
          </div>

          <p className="text-xs text-center text-slate-600 dark:text-slate-400">
            {t("auth.noAccount")}{" "}
            <Link to="/signup" className="font-semibold text-teal-700 dark:text-teal-400 hover:underline">
              {t("nav.signup")}
            </Link>
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
};
