import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
  type FormEvent,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { Link } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  LoaderCircle,
  LogOut,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import JournalIllustration from "@/components/illustrations/JournalIllustration";

interface AuthState {
  session: Session | null;
  admin: boolean;
  checking: boolean;
  error: string;
}
const AuthContext = createContext<AuthState>({
  session: null,
  admin: false,
  checking: true,
  error: "",
});

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [access, setAccess] = useState({ userId: "", admin: false, error: "" });
  useEffect(() => {
    if (!supabase) {
      setSession(null);
      return;
    }
    let mounted = true;
    void supabase.auth.getSession().then(({ data, error }) => {
      if (mounted) {
        setSession(data.session);
        if (error)
          setAccess({
            userId: "",
            admin: false,
            error: "No pudimos verificar la sesión. Vuelve a ingresar.",
          });
      }
    });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) setSession(nextSession);
    });
    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);
  const userId = session?.user.id;
  useEffect(() => {
    if (!userId || !supabase) return;
    let mounted = true;
    void supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .single()
      .then(({ data, error }) => {
        if (mounted)
          setAccess({
            userId,
            admin: data?.role === "admin" && !error,
            error: error
              ? "No pudimos verificar tus permisos. Vuelve a ingresar."
              : "",
          });
      });
    return () => {
      mounted = false;
    };
  }, [userId]);
  return (
    <AuthContext.Provider
      value={{
        session: session ?? null,
        admin: !!userId && access.userId === userId && access.admin,
        checking:
          session === undefined || (!!userId && access.userId !== userId),
        error: access.error,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AuthContext);
}

export function AdminLogin() {
  const { session, error: accessError } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!supabase) {
      setError("Falta configurar la conexión de Supabase.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError)
        setError(
          "El correo o la contraseña no son correctos. Revisa tus datos e inténtalo de nuevo.",
        );
    } catch {
      setError("No pudimos conectar. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="admin-login">
      <div className="admin-login__story">
        <Link to="/">
          <img src="/assets/logo-ocheto.png" alt="Ocheto" />
        </Link>
        <div>
          <span className="admin-eyebrow">Detrás de cada pequeño detalle</span>
          <h1>
            Todo lo lindo
            <br />
            empieza <em>aquí.</em>
          </h1>
          <p>
            Un espacio para cuidar lo que compartimos,
            <br />
            crear historias y preparar nuevas sorpresas.
          </p>
          <JournalIllustration />
        </div>
        <span className="admin-login__signature">
          Ocheto Coffee · La Paz, Bolivia
        </span>
      </div>
      <div className="admin-login__form">
        <Link to="/" className="admin-back">
          <ArrowLeft size={16} /> Volver a la web
        </Link>
        <div className="admin-login__box">
          <span className="admin-login__lock">
            <LockKeyhole size={22} />
          </span>
          <span className="admin-eyebrow">La casa, por dentro</span>
          <h2>Qué bueno tenerte aquí.</h2>
          <p>Ingresa para cuidar tu rincón Ocheto.</p>
          {session ? (
            <div className="admin-access-denied">
              <p role="alert">
                {accessError || "Esta cuenta no tiene acceso de administrador."}
              </p>
              <button
                className="admin-btn"
                onClick={() => void supabase?.auth.signOut()}
              >
                <LogOut size={16} /> Usar otra cuenta
              </button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <label className="admin-field">
                <span>Correo electrónico</span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="tu@correo.com"
                  autoComplete="username"
                  required
                />
              </label>
              <label className="admin-field">
                <span>Contraseña</span>
                <span className="admin-password">
                  <input
                    type={show ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Tu contraseña"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    aria-label={
                      show ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    onClick={() => setShow(!show)}
                  >
                    {show ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </span>
              </label>
              {error && (
                <p className="admin-error" role="alert">
                  {error}
                </p>
              )}
              <button
                className="admin-btn admin-btn--primary admin-login__submit"
                disabled={pending || !supabase}
              >
                {pending ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <>
                    Entrar al estudio <ArrowRight size={17} />
                  </>
                )}
              </button>
              {!supabase && (
                <p className="admin-error" role="alert">
                  Configura la conexión indicada en .env.example para habilitar
                  el acceso.
                </p>
              )}
            </form>
          )}
          <span className="admin-login__help">
            Acceso exclusivo para el equipo administrador.
          </span>
        </div>
      </div>
    </div>
  );
}
