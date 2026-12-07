import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api, ApiError } from "../../api";
import { useAuth } from "../../AuthContext";
import { Alert } from "../../components/ui/Alert/Alert";
import { BrandMark } from "../../components/ui/BrandMark/BrandMark";
import { Button } from "../../components/ui/Button/Button";
import { Card } from "../../components/ui/Card/Card";
import { Checkbox } from "../../components/ui/Checkbox/Checkbox";
import { LoadingIndicator } from "../../components/ui/LoadingIndicator/LoadingIndicator";
import { useText } from "../../i18n/useText";
import type { PasswordReset } from "../../types";
import { resetPasswordPageText } from "./ResetPasswordPage.text";
import styles from "./ResetPasswordPage.module.css";

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { acceptPasswordReset } = useAuth();
  const text = useText(resetPasswordPageText);
  const token = params.get("token") ?? "";
  const [reset, setReset] = useState<PasswordReset | null>(null);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const message = (caught: unknown): string => {
    if (caught instanceof ApiError && caught.code === "invalid_reset") return text.invalidReset;
    return text.genericError;
  };

  useEffect(() => {
    api.inspectPasswordReset(token)
      .then(({ reset: value }) => setReset(value))
      .catch((caught) => setError(message(caught)))
      .finally(() => setLoading(false));
  }, [token, text]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await acceptPasswordReset(token, rememberMe);
      navigate("/espace-membre");
    } catch (caught) {
      setError(message(caught));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingIndicator />;

  return (
    <main className={styles.page}>
      <Card className={styles.card}>
        <BrandMark />
        <div className={styles.eyebrow}>{text.eyebrow}</div>
        <h1>{text.title}</h1>
        {error && <Alert>{error}</Alert>}
        {reset && (
          <form className={styles.fields} onSubmit={submit}>
            <p className={styles.description}>
              {text.resetFor} <strong>{reset.email}</strong>
              {text.resetSeparator}{text.nextStep}
            </p>
            <Checkbox label={text.remember} checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} />
            <Button disabled={submitting}>{submitting ? text.submitting : text.submit}</Button>
          </form>
        )}
      </Card>
    </main>
  );
}
