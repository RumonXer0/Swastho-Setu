import React from "react";
import { Link } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { Button } from "../shared/components/Button";
import { PublicLayout } from "../shared/components/PublicLayout";
import { useT } from "../shared/i18n/useT";

export const NotFoundPage: React.FC = () => {
  const { t } = useT();
  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{t("app.notFoundTitle")}</h1>
        <p className="text-sm text-slate-600">{t("app.notFoundDesc")}</p>
        <Link to="/" className="inline-block">
          <Button variant="teal">{t("app.goHome")}</Button>
        </Link>
      </div>
    </PublicLayout>
  );
};
