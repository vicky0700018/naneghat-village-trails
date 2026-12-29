import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, DemoNote, Field, Icon, Input, btn, toast, type Errors } from "@/components/kit";
import { LangSwitch, Logo } from "@/components/site/SiteLayout";
import { DEMO, checkLogin } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { setSession, useHydrated, useSession } from "@/lib/store";
import type { Role } from "@/lib/types";

export function LoginPage({ role, title }: { role: Role; title: string }) {
  const { t } = useT();
  const navigate = useNavigate();
  const demo = DEMO[role];
  const hydrated = useHydrated();
  const session = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const signedIn = hydrated && session?.role === role;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Errors = {};
    if (!email.trim()) err["email"] = t("Enter your email.");
    if (!password) err["password"] = t("Enter your password.");
    const s = Object.keys(err).length ? null : checkLogin(role, email, password);
    if (!Object.keys(err).length && !s) err["password"] = t("Incorrect email or password. Use the demo credentials shown below.");
    setErrors(err);
    if (!s) return;
    setSession(s);
    toast.success(t("Signed in"));
    navigate({ to: demo.home });
  };

  return (
    <div className="topo grid min-h-dvh place-items-center bg-deep px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link to="/"><Logo light /></Link>
          <LangSwitch dark />
        </div>
        <div className="rounded-3xl bg-card p-6 shadow-lift md:p-8">
          <h1 className="text-2xl font-semibold text-deep">{t(title)}</h1>
          {signedIn ? (
            <div className="mt-4 space-y-4">
              <p className="flex items-start gap-2 rounded-xl bg-success/12 px-3 py-2 text-sm font-medium text-success">
                <Icon name="check" size={16} className="mt-0.5" /> {t("You are signed in as")} {session?.email}
              </p>
              <div className="flex flex-wrap gap-2">
                <Link to={demo.home} className={btn("primary")}>
                  {t("Open Dashboard")} <Icon name="arrow" size={16} />
                </Link>
                <Btn variant="outline" onClick={() => { setSession(null); toast.info(t("Signed out")); }}>
                  <Icon name="logout" size={16} /> {t("Log out")}
                </Btn>
              </div>
              <DemoNote>{t("Demo sign-in only. This is not real production security.")}</DemoNote>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-5 grid gap-4">
              <Field label={t("Email")} required error={errors["email"]}>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
              </Field>
              <Field label={t("Password")} required error={errors["password"]}>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
              </Field>
              <Btn type="submit">{t("Log in")}</Btn>
              <div className="rounded-2xl border border-dashed bg-secondary/60 p-4 text-sm">
                <p className="font-semibold text-deep">{t("Demo credentials")}</p>
                <p className="mt-1">{t("Email")}: <strong>{demo.email}</strong></p>
                <p>{t("Password")}: <strong>{demo.password}</strong></p>
                <Btn variant="gold" size="sm" className="mt-3" onClick={() => { setEmail(demo.email); setPassword(demo.password); setErrors({}); }}>
                  {t("Auto Fill Credentials")}
                </Btn>
              </div>
              <DemoNote>{t("Demo sign-in only. This is not real production security.")}</DemoNote>
            </form>
          )}
          <Link to="/" className={btn("ghost", "sm", "mt-4")}><Icon name="left" size={15} /> {t("Back to website")}</Link>
        </div>
      </div>
    </div>
  );
}
