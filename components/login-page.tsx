"use client";
import { useState } from "react";
import { Shield, Lock, User, Eye, EyeOff, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/lib/store";

interface LoginPageProps {
  onLogin: () => void;
}

const DEMO_USERS = [
  { label: "Director", email: "r.tapia@ejemplo.cl" },
  { label: "Jurídica", email: "p.morales@ejemplo.cl" },
  { label: "Administrativo", email: "m.gonzalez@ejemplo.cl" },
  { label: "Médico", email: "a.bravo@ejemplo.cl" },
  { label: "TENS", email: "r.campos@ejemplo.cl" },
  { label: "Auxiliar", email: "m.carvajal@ejemplo.cl" },
];

export function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Credenciales incorrectas");
        return;
      }

      setCurrentUser(data.user);
      onLogin();
    } catch (err) {
      setError("Error de conexión. Intente nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sidebar flex flex-col items-center justify-center p-4">
      <div className="absolute top-0 left-0 right-0 h-1 bg-accent" />

      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent mb-4">
            <Shield className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-sidebar-foreground tracking-tight">SumarIA</h1>
          <p className="text-sm text-sidebar-foreground/60 mt-1">
            Sistema de Procesos Disciplinarios
          </p>
          <div className="flex items-center justify-center gap-2 mt-2">
            <Building2 className="w-3 h-3 text-sidebar-foreground/40" />
            <span className="text-xs text-sidebar-foreground/40">Hospital Arica</span>
          </div>
        </div>

        {/* Login card */}
        <div className="bg-card rounded-xl border border-sidebar-border shadow-2xl p-8">
          <h2 className="text-lg font-semibold text-foreground mb-1">Iniciar sesión</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Ingrese sus credenciales institucionales
          </p>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email" className="text-sm font-medium">
                Correo institucional
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="usuario@ejemplo.cl"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password" className="text-sm font-medium">
                Contraseña
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
                {error}
              </p>
            )}

            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90 mt-2"
              disabled={loading}
            >
              {loading ? "Verificando..." : "Ingresar al sistema"}
            </Button>
          </form>

          {/* Demo users */}
          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-xs text-muted-foreground mb-3 text-center">
              Accesos de demostración (contraseña: demo1234)
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {DEMO_USERS.map((u) => (
                <button
                  key={u.email}
                  type="button"
                  onClick={() => setEmail(u.email)}
                  className="text-xs px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground transition-colors border border-border"
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-sidebar-foreground/30 mt-6">
          Información de carácter reservado — Acceso restringido a personal autorizado
        </p>
      </div>
    </div>
  );
}