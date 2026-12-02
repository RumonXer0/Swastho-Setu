import React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { EmptyState } from "../../shared/components/EmptyState";
import { PrescriptionDocument } from "../../shared/components/PrescriptionDocument";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";

export const DoctorPrescriptionPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { currentDoctor, state } = useAppStore();
  const { t } = useT();

  if (!currentDoctor) return null;

  const prescription = state.prescriptions.find(
    (p) => p.id === id && p.doctorId === currentDoctor.id
  );

  if (!prescription) {
    return (
      <div className="max-w-4xl">
        <EmptyState
          icon={<FileText className="w-5 h-5" />}
          title={t("app.notFoundTitle")}
          description={t("app.notFoundDesc")}
          action={
            <Link to="/doctor/patients">
              <Button variant="indigo">{t("app.back")}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-4">
      <div className="no-print">
        <Link to="/doctor/patients">
          <Button variant="secondary" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
            {t("app.back")}
          </Button>
        </Link>
      </div>
      <PrescriptionDocument prescription={prescription} />
    </div>
  );
};
