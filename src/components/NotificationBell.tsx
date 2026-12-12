import { useEffect, useRef, useState } from 'react';
import { Bell, Bike, MessageCircle, QuestionCircle, ShoppingBag, TrendingUp, PackageCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useNotificaciones } from '@/lib/hooks';
import { timeAgo } from '@/lib/format';
import type { Notificacion } from '@/lib/types';

const ICONOS: Record<string, typeof Bell> = {
  nueva_compra: ShoppingBag,
  pregunta: QuestionCircle,
  mensaje: MessageCircle,
  pedido_listo: PackageCheck,
  mototaxi_en_camino: Bike,
  venta_afiliada: TrendingUp,
};

export default function NotificationBell() {
  const { session } = useAuth();
  const { notificaciones, unread, markAllRead } = useNotificaciones(session?.user.id ?? null);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  if (!session) return null;

  return (
    <div className="relative" ref={wrapRef}>
      <button
        onClick={() => {
          setOpen((v) => !v);
          if (!open && unread > 0) markAllRead();
        }}
        className="relative flex items-center justify-center rounded-full bg-white p-2 text-slate-600 shadow-card active:scale-95"
        aria-label="Notificaciones"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-extrabold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-80 max-w-[85vw] overflow-hidden rounded-2xl bg-white shadow-float">
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-extrabold text-slate-900">Notificaciones</p>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notificaciones.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-slate-400">No tienes notificaciones aún.</p>
            ) : (
              notificaciones.map((n: Notificacion) => {
                const Icon = ICONOS[n.tipo] ?? Bell;
                return (
                  <div
                    key={n.id}
                    className={`flex items-start gap-2.5 border-b border-slate-50 px-4 py-3 ${n.leida ? '' : 'bg-brand-50/50'}`}
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                      <Icon size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-800">{n.titulo}</p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-slate-500">{n.cuerpo}</p>
                      <p className="mt-0.5 text-[10px] text-slate-400">{timeAgo(n.creado_en)}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
