import { useState } from 'react';
import { Eye, EyeOff, Flame, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import ZoneSearchInput from '@/components/ZoneSearchInput';

export default function AuthScreen({ onDone }: { onDone?: () => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [localidad, setLocalidad] = useState('San Sebastián');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit =
    !!email &&
    password.length >= 6 &&
    (mode === 'login' || (!!nombre.trim() && password === confirmPassword));

  async function submit() {
    setError(null);
    setBusy(true);
    try {
      if (mode === 'signup') {
        if (password !== confirmPassword) {
          setError('Las contraseñas no coinciden.');
          return;
        }
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { nombre, telefono, localidad } },
        });
        if (err) {
          setError(
            err.message.includes('already registered')
              ? 'Ese correo ya tiene una cuenta. Inicia sesión.'
              : 'No se pudo crear la cuenta. Revisa los datos e intenta de nuevo.',
          );
          return;
        }
        onDone?.();
        return;
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) {
          setError('Correo o contraseña incorrectos.');
          return;
        }
        onDone?.();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-100 px-6">
      <div className="mx-auto w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-lg shadow-brand-500/30">
            <Flame size={28} />
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900">TuZona</h1>
          <p className="text-sm text-slate-500">Compra, vende y entrega en tu zona</p>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-card">
          <div className="mb-4 flex rounded-full bg-slate-100 p-1">
            {(['login', 'signup'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 rounded-full py-2 text-xs font-bold transition-colors ${
                  mode === m ? 'bg-brand-500 text-white' : 'text-slate-500'
                }`}
              >
                {m === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
              </button>
            ))}
          </div>

          {mode === 'signup' && (
            <>
              <input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Tu nombre"
                className="mt-3 w-full rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm outline-none"
              />
              <input
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="Teléfono / WhatsApp"
                inputMode="tel"
                className="mt-2 w-full rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm outline-none"
              />
              <div className="mt-2">
                <ZoneSearchInput
                  value={localidad}
                  onChange={setLocalidad}
                  placeholder="Tu zona (ej. San Sebastián, Aragua)"
                />
              </div>
            </>
          )}
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Correo electrónico"
            type="email"
            autoComplete="email"
            className="mt-2 w-full rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm outline-none"
          />
          <div className="relative mt-2">
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña (mínimo 6 caracteres)"
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="w-full rounded-xl bg-slate-100 px-3.5 py-2.5 pr-11 text-sm outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 active:scale-90"
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {mode === 'signup' && (
            <div className="relative mt-2">
              <input
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirmar contraseña"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                className="w-full rounded-xl bg-slate-100 px-3.5 py-2.5 pr-11 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 active:scale-90"
                aria-label={showConfirm ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
              {confirmPassword.length > 0 && confirmPassword !== password && (
                <p className="mt-1 px-1 text-[11px] font-semibold text-red-500">Las contraseñas no coinciden</p>
              )}
            </div>
          )}

          {error && <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-600">{error}</p>}

          <button
            onClick={submit}
            disabled={busy || !canSubmit}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 py-3.5 text-sm font-bold text-white active:scale-[0.99] disabled:opacity-50"
          >
            {busy && <Loader2 size={16} className="animate-spin" />}
            {mode === 'login' ? 'Entrar' : 'Crear mi cuenta'}
          </button>
        </div>

        <p className="mt-4 text-center text-[11px] text-slate-400">
          Cualquiera puede explorar productos. Con cuenta puedes publicar, tomar carreras y afiliarte.
        </p>
      </div>
    </div>
  );
}
