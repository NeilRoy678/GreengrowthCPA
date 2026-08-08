import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { getPersona, navForPersona, type Persona } from "../data/personas";
import { Login } from "../pages/Login";
import { IconCheck, IconArrowRight, IconInfo } from "./icons";

/* ---------- persona (role) context — Challenge 05 ---------- */
interface PersonaCtx {
  persona: Persona;
  logout: () => void;
}
const PersonaContext = createContext<PersonaCtx>({ persona: getPersona("p-jordan"), logout: () => {} });
export function usePersona() {
  return useContext(PersonaContext);
}

/* ---------- breadcrumbs context — Challenge 04 ---------- */
export interface Crumb {
  label: string;
  to?: string;
}
const CrumbContext = createContext<{ crumbs: Crumb[]; setCrumbs: (c: Crumb[]) => void }>({
  crumbs: [],
  setCrumbs: () => {},
});
export function useCrumbs() {
  return useContext(CrumbContext);
}

/* ---------- onboarding context — Challenge 03 ----------
   Lifted to the shell so the navigation can grow once a client finishes
   onboarding (deferring secondary nav until it's relevant). */
const OnboardingContext = createContext<{ completed: string[]; complete: (id: string) => void }>({
  completed: [],
  complete: () => {},
});
export function useOnboarding() {
  return useContext(OnboardingContext);
}

const AUTH_KEY = "ggcpa_persona";

function onbKey(id: string) {
  return `ggcpa_onb_${id}`;
}

export function AppShell({ children }: { children: ReactNode }) {
  // start signed-out; remember the choice across reloads within the session
  const [personaId, setPersonaId] = useState<string | null>(() => sessionStorage.getItem(AUTH_KEY));
  const [crumbs, setCrumbs] = useState<Crumb[]>([]);
  const [completed, setCompleted] = useState<string[]>([]);

  useEffect(() => {
    if (personaId) sessionStorage.setItem(AUTH_KEY, personaId);
    else sessionStorage.removeItem(AUTH_KEY);
  }, [personaId]);

  // load onboarding progress for whoever is signed in
  useEffect(() => {
    if (!personaId) return;
    const saved = sessionStorage.getItem(onbKey(personaId));
    if (saved) setCompleted(JSON.parse(saved));
    else setCompleted(getPersona(personaId).onboarded ? ["verify", "upload", "questionnaire", "review"] : ["verify"]);
  }, [personaId]);

  const complete = (id: string) => {
    setCompleted((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      if (personaId) sessionStorage.setItem(onbKey(personaId), JSON.stringify(next));
      return next;
    });
  };

  const login = (id: string) => {
    setCrumbs([]);
    setPersonaId(id);
    window.location.hash = "#/";
  };
  const logout = () => {
    setCrumbs([]);
    setPersonaId(null);
    window.location.hash = "#/";
  };

  if (!personaId) return <Login onLogin={login} />;

  const persona = getPersona(personaId);
  const nav = navForPersona(persona, completed.includes("review"));

  return (
    <PersonaContext.Provider value={{ persona, logout }}>
      <OnboardingContext.Provider value={{ completed, complete }}>
      <CrumbContext.Provider value={{ crumbs, setCrumbs }}>
        <div className="app">
          <header className="topbar">
            <NavLink to="/" className="brand" aria-label="GreenGrowth CPA home" onClick={() => setCrumbs([])}>
              <span className="brand-mark">
                <IconCheck size={16} />
              </span>
              Green<em>Growth</em> CPA
            </NavLink>

            <nav className="topnav">
              {nav.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? "active" : "")}>
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="topbar-spacer" />

            <UserMenu persona={persona} onLogout={logout} />
          </header>

          {crumbs.length > 0 && (
            <div className="crumbbar">
              <div className="crumbs">
                {crumbs.map((c, i) => (
                  <span key={i} className="crumb">
                    {c.to && i < crumbs.length - 1 ? (
                      <NavLink to={c.to}>{c.label}</NavLink>
                    ) : (
                      <span className={i === crumbs.length - 1 ? "crumb-current" : ""}>{c.label}</span>
                    )}
                    {i < crumbs.length - 1 && <IconArrowRight size={12} className="crumb-sep" />}
                  </span>
                ))}
              </div>
            </div>
          )}

          {children}
        </div>
      </CrumbContext.Provider>
      </OnboardingContext.Provider>
    </PersonaContext.Provider>
  );
}

function UserMenu({ persona, onLogout }: { persona: Persona; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="usermenu">
      <button className="persona-btn" onClick={() => setOpen((o) => !o)}>
        <span className="avatar" data-side={persona.caps.side}>
          {persona.initials}
        </span>
        <span className="persona-btn-text">
          <span className="persona-name">{persona.name}</span>
          <span className="persona-role">{persona.roleLabel}</span>
        </span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <>
          <div className="persona-scrim" onClick={() => setOpen(false)} />
          <div className="usermenu-pop card">
            <div className="usermenu-id">
              <div className="persona-name" style={{ fontSize: 13 }}>{persona.name}</div>
              <div className="muted" style={{ fontSize: 11.5 }}>
                {persona.roleLabel} · {persona.org}
              </div>
            </div>
            <button className="usermenu-logout" onClick={onLogout}>
              Log out &amp; switch role
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/** Small reusable banner: a firm employee who also has a personal return. */
export function MultiRoleBanner({ persona }: { persona: Persona }) {
  if (!persona.personalReturnId) return null;
  return (
    <div className="multirole">
      <IconInfo size={15} />
      <span>
        You’re viewing the firm workspace. You also have a <b>personal return</b> in the system — it stays separate from
        your staff access.
      </span>
      <NavLink to={`/returns/${persona.personalReturnId}`} className="multirole-link">
        Open my return <IconArrowRight size={13} />
      </NavLink>
    </div>
  );
}
