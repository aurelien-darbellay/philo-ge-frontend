import { useState, type FormEvent } from "react";
import { api, ApiError } from "../../api";
import { useAuth } from "../../AuthContext";
import { Link } from "react-router-dom";
import { Alert } from "../../components/ui/Alert/Alert";
import { Button } from "../../components/ui/Button/Button";
import { PageHeader } from "../../components/ui/PageHeader/PageHeader";
import { TextField } from "../../components/ui/TextField/TextField";
import { useText } from "../../i18n/useText";
import { AppShell } from "../../layouts/AppShell/AppShell";
import { dashboardPageText } from "./DashboardPage.text";
import styles from "./DashboardPage.module.css";
export function DashboardPage() {
  const { user, csrfToken } = useAuth();
  const text = useText(dashboardPageText);
  const isAdmin = user?.role === "admin";
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const features: Array<{ number: string; title: string; body: string; to?: string }> = isAdmin ? [{ number: text.featureOneNumber, title: text.events, body: text.adminEventsBody, to: "/admin/events" }, { number: text.featureTwoNumber, title: text.cycles, body: text.adminCyclesBody, to: "/admin/cycles" }, { number: text.featureThreeNumber, title: text.podcasts, body: text.adminPodcastsBody, to: "/admin/podcasts" }, { number: text.featureFourNumber, title: text.committee, body: text.adminCommitteeBody, to: "/admin/committee" }, { number: text.featureFiveNumber, title: text.webStableContent, body: text.adminWebStableContentBody, to: "/admin/web-stable-content" }, { number: text.featureSixNumber, title: text.newsletter, body: text.adminNewsletterBody, to: "/admin/newsletter" }] : [{ number: text.featureOneNumber, title: text.conversations, body: text.guestConversationsBody }];
  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    if (!csrfToken) return;
    setPasswordError("");
    setPasswordSaved(false);
    setSavingPassword(true);
    try {
      await api.changePassword(password, confirmation, csrfToken);
      setPassword("");
      setConfirmation("");
      setPasswordSaved(true);
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === "password_mismatch") setPasswordError(text.passwordMismatch);
      else if (caught instanceof ApiError && caught.code === "invalid_password") setPasswordError(text.invalidPassword);
      else setPasswordError(text.passwordError);
    } finally {
      setSavingPassword(false);
    }
  };
  return <AppShell compact><main className={styles.page}><PageHeader eyebrow={text.eyebrow} title={text.title} /><p className={styles.signedIn}>{text.signedIn} <strong>{user?.email}</strong>{text.signedInSuffix}</p><div className={`${styles.grid} ${isAdmin ? "" : styles.guestGrid}`}>{features.map((feature) => feature.to ? <Link className={`${styles.feature} ${styles.featureLink}`} to={feature.to} key={feature.number}><span className={styles.number}>{feature.number}</span><h2>{feature.title}</h2><p>{feature.body}</p></Link> : <article className={styles.feature} key={feature.number}><span className={styles.number}>{feature.number}</span><h2>{feature.title}</h2><p>{feature.body}</p></article>)}</div><section className={styles.account} aria-labelledby="dashboard-change-password"><h2 id="dashboard-change-password">{text.changePassword}</h2><p className={styles.accountLead}>{text.changePasswordLead}</p>{passwordSaved && <Alert>{text.passwordSaved}</Alert>}{passwordError && <Alert>{passwordError}</Alert>}<form className={styles.accountForm} onSubmit={changePassword}><TextField label={text.newPassword} hint={text.passwordHint} type="password" minLength={12} maxLength={1024} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required /><TextField label={text.confirmPassword} type="password" minLength={12} maxLength={1024} autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required /><Button variant="secondary" disabled={savingPassword}>{savingPassword ? text.savingPassword : text.savePassword}</Button></form></section></main></AppShell>;
}
