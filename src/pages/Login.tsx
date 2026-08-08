import { personas } from "../data/personas";
import { IconCheck, IconArrowRight } from "../components/icons";

/* Sign-in screen (Challenge 05 entry point).
   Instead of an in-app role dropdown, you pick who you are here and the
   whole product adapts to that role. Three demo logins, no real auth. */
export function Login({ onLogin }: { onLogin: (id: string) => void }) {
  return (
    <div className="login">
      <div className="login-panel">
        <div className="login-brand">
          <span className="brand-mark">
            <IconCheck size={18} />
          </span>
          Green<em>Growth</em> CPA
        </div>
        <h1 className="login-title">Sign in to your tax workspace</h1>
        <p className="login-sub">
          Pick a role to sign in as. The product adapts its navigation, permissions and starting screen to whoever you are —
          one platform, seen through five different doors.
        </p>

        <div className="login-roles">
          {personas.map((p) => (
            <button key={p.id} className="login-role" onClick={() => onLogin(p.id)}>
              <span className="avatar login-avatar" data-side={p.caps.side}>
                {p.initials}
              </span>
              <span className="login-role-main">
                <span className="login-role-name">{p.name}</span>
                <span className="login-role-tag" data-side={p.caps.side}>
                  {p.caps.side === "client" ? "Client" : "Firm"} · {p.roleLabel}
                </span>
                <span className="login-role-blurb">{p.blurb}</span>
              </span>
              <span className="login-role-go">
                Sign in <IconArrowRight size={15} />
              </span>
            </button>
          ))}
        </div>

        <p className="login-foot">Demo prototype · no password required · your choice only changes which experience you see.</p>
      </div>
    </div>
  );
}
