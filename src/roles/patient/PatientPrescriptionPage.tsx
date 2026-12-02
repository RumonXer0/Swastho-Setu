import React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { EmptyState } from "../../shared/components/EmptyState";
import { PrescriptionDocument } from "../../shared/components/PrescriptionDocument";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";

export const PatientPrescriptionPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { currentPatient, state } = useAppStore();
  const { t } = useT();

  if (!currentPatient) return null;

  const prescription = state.prescriptions.find(
    (p) => p.id === id && p.patientId === currentPatient.id
  );

  if (!prescription) {
    return (
      <div className="max-w-4xl">
        <EmptyState
          icon={<FileText className="w-5 h-5" />}
          title={t("app.notFoundTitle")}
          description={t("app.notFoundDesc")}
          action={
            <Link to="/patient/records">
              <Button variant="teal">{t("app.back")}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-4">
      <div className="no-print">
        <Link to="/patient/records">
          <Button variant="secondary" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
            {t("app.back")}
          </Button>
        </Link>
      </div>
      <PrescriptionDocument prescription={prescription} />
    </div>
  );
};
