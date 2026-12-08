// ═══════════════════════════════════════════════════════════════
//  SETTINGS MODAL — Portal de Configuración
//  Popup centrado con sidebar de labels (mismo estilo que el portal:
//  zinc-950/900/800, acento #007bff, animate-smooth-dropdown).
//
//  Secciones:
//   Cuenta        → Perfil · Seguridad · Plan & Uso
//   Organización  → Empresa · Equipo
//   Sistema       → Notificaciones · Auditoría
//
//  Cablea a endpoints reales: updateUser, changePassword, getOrg,
//  updateOrg, listUsers, createInvite, listEvents.
// ═══════════════════════════════════════════════════════════════
import React, { useState, useEffect, useCallback } from 'react';
import {
  X, User, Lock, BarChart3, Building2, Users, Bell, ScrollText,
  Save, Loader2, Check, AlertTriangle, Shield, Mail, Trash2, Send,
  SlidersHorizontal,
} from 'lucide-react';

import { changePassword } from './api/auth.js';
import { updateUser, listUsers, createInvite, deactivateUser } from './api/users.js';
import { getOrg, updateOrg, getPlanInfo } from './api/orgs.js';
import { listEvents } from './api/audit.js';
import { listAllOrgs, setOrgPlan } from './api/admin.js';

// ─── Definición de secciones ─────────────────────────────────
const SECTIONS = [
  { group: 'Cuenta', items: [
    { id: 'perfil',    label: 'Perfil',         icon: User },
    { id: 'seguridad', label: 'Seguridad',      icon: Lock },
    { id: 'plan',      label: 'Plan & Uso',     icon: BarChart3 },
  ]},
  { group: 'Organización', items: [
    { id: 'empresa',   label: 'Empresa',        icon: Building2, adminOnly: true },
    { id: 'equipo',    label: 'Equipo',         icon: Users,     adminOnly: true },
  ]},
  { group: 'Sistema', items: [
    { id: 'notif',     label: 'Notificaciones', icon: Bell },
    { id: 'auditoria', label: 'Auditoría',      icon: ScrollText, adminOnly: true },
  ]},
  { group: 'Plataforma', items: [
    { id: 'activacion', label: 'Activación', icon: SlidersHorizontal, platformOnly: true },
  ]},
];

// ─── Toast inline reutilizable ───────────────────────────────
function Toast({ kind, text }) {
  if (!text) return null;
  const ok = kind === 'ok';
  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs border ${
      ok ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
         : 'bg-red-500/10 border-red-500/30 text-red-300'}`}>
      {ok ? <Check size={14} /> : <AlertTriangle size={14} />}
      <span>{text}</span>
    </div>
  );
}

// ─── Inputs con el estilo del portal ─────────────────────────
const fieldCls =
  'w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200 ' +
  'placeholder-zinc-600 focus:outline-none focus:border-[#007bff]/60 focus:ring-1 ' +
  'focus:ring-[#007bff]/30 transition-all disabled:opacity-50';

function Field({ label, hint, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-zinc-400">{label}</label>
      {children}
      {hint && <p className="text-[11px] text-zinc-600">{hint}</p>}
    </div>
  );
}

function PrimaryBtn({ children, loading, disabled, onClick, type = 'button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className="px-4 py-2 bg-[#007bff] text-white rounded-lg text-sm font-medium flex items-center
                 gap-2 hover:bg-[#0056b3] transition-all shadow-[0_0_15px_rgba(0,123,255,0.25)]
                 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
    >
      {loading ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
      {children}
    </button>
  );
}

function SectionTitle({ title, subtitle }) {
  return (
    <div className="mb-1">
      <h3 className="text-base font-semibold text-white">{title}</h3>
      {subtitle && <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
//  Componente principal
// ═════════════════════════════════════════════════════════════
export default function SettingsModal({ open, onClose, user, org, onUserUpdate, onOrgUpdate }) {
  const [active, setActive] = useState('perfil');
  const isAdmin = user?.role === 'owner' || user?.role === 'admin';

  // Reset a Perfil cada vez que se abre
  useEffect(() => { if (open) setActive('perfil'); }, [open]);

  // Cerrar con Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl h-[640px] max-h-[88vh] bg-zinc-950 border border-zinc-800
                   rounded-2xl shadow-[0_0_60px_rgba(0,123,255,0.15)] overflow-hidden
                   animate-smooth-dropdown flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-900 bg-black/40">
          <div>
            <h2 className="text-lg font-semibold text-white">Configuración del Portal</h2>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              {org?.name || 'Organización'} · Plan {(org?.plan || 'pro').toUpperCase()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400
                       hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body: sidebar + contenido */}
        <div className="flex flex-1 min-h-0">
          {/* Sidebar de labels */}
          <nav className="w-52 shrink-0 border-r border-zinc-900 py-3 px-2 overflow-y-auto bg-black/20">
            {SECTIONS.map((grp) => {
              const items = grp.items.filter(
                (it) => (!it.adminOnly || isAdmin) && (!it.platformOnly || user?.platformAdmin)
              );
              if (items.length === 0) return null;
              return (
                <div key={grp.group} className="mb-2">
                  <div className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-zinc-600">
                    {grp.group}
                  </div>
                  {items.map((it) => {
                    const Icon = it.icon;
                    const isActive = active === it.id;
                    return (
                      <button
                        key={it.id}
                        onClick={() => setActive(it.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px]
                          transition-all duration-200 mb-0.5 ${
                          isActive
                            ? 'bg-[#007bff]/10 text-[#007bff] border border-[#007bff]/20'
                            : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 border border-transparent'
                        }`}
                      >
                        <Icon size={15} className="shrink-0" />
                        <span>{it.label}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </nav>

          {/* Panel de contenido */}
          <div className="flex-1 min-w-0 overflow-y-auto px-7 py-6">
            {active === 'perfil'    && <PerfilSection    user={user} org={org} onUserUpdate={onUserUpdate} />}
            {active === 'seguridad' && <SeguridadSection />}
            {active === 'plan'      && <PlanSection      org={org} />}
            {active === 'empresa'   && <EmpresaSection   org={org} onOrgUpdate={onOrgUpdate} />}
            {active === 'equipo'    && <EquipoSection    user={user} />}
            {active === 'notif'     && <NotifSection     org={org} onOrgUpdate={onOrgUpdate} />}
            {active === 'auditoria' && <AuditoriaSection />}
            {active === 'activacion' && <ActivacionSection currentOrg={org} />}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
//  SECCIÓN: Perfil
// ═════════════════════════════════════════════════════════════
function PerfilSection({ user, org, onUserUpdate }) {
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ kind: '', text: '' });

  const dirty = name.trim() !== (user?.name || '') && name.trim().length >= 2;

  const save = async () => {
    setSaving(true);
    setToast({ kind: '', text: '' });
    try {
      await updateUser(user.id, { name: name.trim() });
      onUserUpdate?.({ ...user, name: name.trim() });
      setToast({ kind: 'ok', text: 'Perfil actualizado correctamente.' });
    } catch (err) {
      setToast({ kind: 'err', text: err?.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  const initials = (user?.name || user?.email || 'U')
    .split(' ').map((s) => s[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();

  return (
    <div className="space-y-5 max-w-xl">
      <SectionTitle title="Mi Perfil" subtitle="Tu información personal dentro del portal." />

      <div className="flex items-center gap-4 pb-1">
        <div className="w-14 h-14 rounded-full bg-zinc-900 border border-zinc-800 flex items-center
                        justify-center text-lg font-medium text-white">
          {initials}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-medium text-white truncate">{user?.name || 'Usuario'}</div>
          <div className="text-xs text-zinc-500 truncate">{user?.email}</div>
        </div>
      </div>

      <Field label="Nombre completo">
        <input className={fieldCls} value={name} onChange={(e) => setName(e.target.value)}
               placeholder="Tu nombre" maxLength={120} />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Email" hint="El email no puede cambiarse.">
          <input className={fieldCls} value={user?.email || ''} disabled />
        </Field>
        <Field label="Rol">
          <input className={fieldCls} value={(user?.role || '').toUpperCase()} disabled />
        </Field>
      </div>

      <Field label="Organización">
        <input className={fieldCls} value={org?.name || ''} disabled />
      </Field>

      <div className="flex items-center justify-between pt-2">
        <Toast kind={toast.kind} text={toast.text} />
        <div className="ml-auto">
          <PrimaryBtn loading={saving} disabled={!dirty} onClick={save}>Guardar cambios</PrimaryBtn>
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
//  SECCIÓN: Seguridad (cambio de contraseña)
// ═════════════════════════════════════════════════════════════
function SeguridadSection() {
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [conf, setConf] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ kind: '', text: '' });

  // Misma política que el backend (strongPassword)
  const checks = {
    len: next.length >= 8,
    lower: /[a-z]/.test(next),
    upper: /[A-Z]/.test(next),
    digit: /[0-9]/.test(next),
  };
  const strong = Object.values(checks).every(Boolean);
  const match = next.length > 0 && next === conf;
  const canSave = cur.length > 0 && strong && match && cur !== next;

  const save = async () => {
    setSaving(true);
    setToast({ kind: '', text: '' });
    try {
      await changePassword(cur, next);
      setToast({ kind: 'ok', text: 'Contraseña actualizada. Las demás sesiones fueron cerradas.' });
      setCur(''); setNext(''); setConf('');
    } catch (err) {
      setToast({ kind: 'err', text: err?.message || 'No se pudo cambiar la contraseña.' });
    } finally {
      setSaving(false);
    }
  };

  const Req = ({ ok, children }) => (
    <li className={`flex items-center gap-1.5 ${ok ? 'text-emerald-400' : 'text-zinc-500'}`}>
      <Check size={12} className={ok ? 'opacity-100' : 'opacity-30'} /> {children}
    </li>
  );

  return (
    <div className="space-y-5 max-w-xl">
      <SectionTitle title="Seguridad" subtitle="Cambia tu contraseña de acceso." />

      <Field label="Contraseña actual">
        <input type="password" className={fieldCls} value={cur}
               onChange={(e) => setCur(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
      </Field>

      <Field label="Nueva contraseña">
        <input type="password" className={fieldCls} value={next}
               onChange={(e) => setNext(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
      </Field>

      <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
        <Req ok={checks.len}>Mínimo 8 caracteres</Req>
        <Req ok={checks.lower}>Una minúscula</Req>
        <Req ok={checks.upper}>Una mayúscula</Req>
        <Req ok={checks.digit}>Un número</Req>
      </ul>

      <Field label="Confirmar nueva contraseña">
        <input type="password" className={fieldCls} value={conf}
               onChange={(e) => setConf(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
        {conf.length > 0 && !match && (
          <p className="text-[11px] text-red-400">Las contraseñas no coinciden.</p>
        )}
      </Field>

      <div className="flex items-center justify-between pt-2">
        <Toast kind={toast.kind} text={toast.text} />
        <div className="ml-auto">
          <PrimaryBtn loading={saving} disabled={!canSave} onClick={save}>Actualizar contraseña</PrimaryBtn>
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
//  SECCIÓN: Plan & Uso
// ═════════════════════════════════════════════════════════════
const ALL_SECTORS = ['ia', 'conta', 'gestion', 'mkt', 'web', 'legal'];

function PlanSection({ org }) {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getPlanInfo()
      .then((data) => { if (!cancelled) setInfo(data); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-10 text-zinc-500 text-sm gap-2">
        <Loader2 size={16} className="animate-spin" /> Cargando plan…
      </div>
    );
  }

  const seats = info?.seats;
  const usedSeats = seats ? seats.activeUsers + seats.pendingInvites : 0;
  const pctUsed = seats?.total ? Math.min(100, Math.round((usedSeats / seats.total) * 100)) : 0;

  return (
    <div className="space-y-5 max-w-xl">
      <SectionTitle title="Plan & Uso" subtitle="Tier contratado, sectores habilitados y seats." />

      <div className="flex items-center justify-between bg-gradient-to-r from-[#007bff]/10 to-transparent
                      border border-[#007bff]/20 rounded-xl p-4">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-[#007bff]">Plan actual</div>
          <div className="text-2xl font-semibold text-white mt-0.5">
            {(info?.label || org?.plan || '—').toUpperCase()}
          </div>
        </div>
        <Shield size={28} className="text-[#007bff]/40" />
      </div>

      {seats && (
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-300 font-medium">Seats del portal</span>
            <span className="text-zinc-500">
              {usedSeats} de {seats.total} usados
              {seats.pendingInvites > 0 && ` (${seats.pendingInvites} invitación${seats.pendingInvites > 1 ? 'es' : ''} pendiente${seats.pendingInvites > 1 ? 's' : ''})`}
            </span>
          </div>
          <div className="h-1.5 bg-black border border-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-[#007bff] rounded-full transition-all" style={{ width: `${pctUsed}%` }} />
          </div>
          <div className="text-[11px] text-zinc-600">
            {seats.base} incluidos en el tier{seats.collaborator > 0 ? ` + ${seats.collaborator} seats de colaborador` : ''} · {seats.available} disponible{seats.available === 1 ? '' : 's'}
          </div>
        </div>
      )}

      <div>
        <div className="text-xs font-medium text-zinc-300 mb-2">Sectores del portal</div>
        <div className="border border-zinc-800 rounded-xl overflow-hidden">
          {ALL_SECTORS.map((s, i) => {
            const enabled = info?.sectors?.includes(s);
            const label = info?.sectorLabels?.[s] || s;
            return (
              <div key={s} className={`flex items-center justify-between px-4 py-2.5 ${i > 0 ? 'border-t border-zinc-900' : ''}`}>
                <span className={`text-sm ${enabled ? 'text-zinc-200' : 'text-zinc-600'}`}>{label}</span>
                {enabled ? (
                  <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-400">
                    <Check size={12} /> Incluido
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[10px] font-medium text-zinc-600">
                    <Lock size={11} /> No incluido
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-zinc-600">
        Para hacer upgrade de plan o ampliar seats, contacta al equipo comercial de BizOS.
      </p>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
//  SECCIÓN: Empresa
// ═════════════════════════════════════════════════════════════
function EmpresaSection({ org, onOrgUpdate }) {
  const [name, setName] = useState(org?.name || '');
  const [rfc, setRfc] = useState(org?.rfc || '');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ kind: '', text: '' });

  // Hidrata RFC desde el backend (currentOrg en local puede no traerlo)
  useEffect(() => {
    let cancelled = false;
    getOrg().then((o) => {
      if (cancelled || !o) return;
      setName(o.name || '');
      setRfc(o.rfc || '');
    }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const rfcValid = rfc.trim() === '' || (rfc.trim().length >= 12 && rfc.trim().length <= 13);
  const dirty = (name.trim() !== (org?.name || '') || rfc.trim() !== (org?.rfc || ''))
    && name.trim().length >= 2 && rfcValid;

  const save = async () => {
    setSaving(true);
    setToast({ kind: '', text: '' });
    try {
      const patch = { name: name.trim() };
      patch.rfc = rfc.trim() === '' ? null : rfc.trim().toUpperCase();
      const updated = await updateOrg(patch);
      onOrgUpdate?.({ ...org, name: updated.name, rfc: updated.rfc });
      setToast({ kind: 'ok', text: 'Datos de la empresa actualizados.' });
    } catch (err) {
      setToast({ kind: 'err', text: err?.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-xl">
      <SectionTitle title="Empresa" subtitle="Datos fiscales y de identidad de la organización." />

      <Field label="Razón social / Nombre">
        <input className={fieldCls} value={name} onChange={(e) => setName(e.target.value)}
               placeholder="Nombre de la empresa" maxLength={200} />
      </Field>

      <Field label="RFC" hint="Opcional. 12 caracteres (moral) o 13 (física).">
        <input className={fieldCls} value={rfc} onChange={(e) => setRfc(e.target.value.toUpperCase())}
               placeholder="XAXX010101000" maxLength={13} />
        {!rfcValid && <p className="text-[11px] text-red-400">El RFC debe tener 12 o 13 caracteres.</p>}
      </Field>

      <Field label="Identificador (slug)" hint="No editable.">
        <input className={fieldCls} value={org?.slug || ''} disabled />
      </Field>

      <div className="flex items-center justify-between pt-2">
        <Toast kind={toast.kind} text={toast.text} />
        <div className="ml-auto">
          <PrimaryBtn loading={saving} disabled={!dirty} onClick={save}>Guardar cambios</PrimaryBtn>
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
//  SECCIÓN: Equipo
// ═════════════════════════════════════════════════════════════
const ROLE_BADGE = {
  owner: 'text-amber-300 bg-amber-500/10 border-amber-500/20',
  admin: 'text-[#007bff] bg-[#007bff]/10 border-[#007bff]/20',
  user:  'text-zinc-300 bg-zinc-700/30 border-zinc-700',
};

function EquipoSection({ user }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ kind: '', text: '' });

  // Invite form
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('user');
  const [inviting, setInviting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await listUsers();
      const list = Array.isArray(rows) ? rows : (rows?.users || []);
      setMembers(list);
    } catch (err) {
      setToast({ kind: 'err', text: err?.message || 'No se pudo cargar el equipo.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const invite = async () => {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inviteEmail)) {
      setToast({ kind: 'err', text: 'Email inválido.' });
      return;
    }
    setInviting(true);
    setToast({ kind: '', text: '' });
    try {
      const res = await createInvite({ email: inviteEmail.trim().toLowerCase(), role: inviteRole });
      const link = res?.inviteUrl || res?.url || (res?.token ? `/invite/accept?token=${res.token}` : null);
      setToast({
        kind: 'ok',
        text: link ? `Invitación creada. Link: ${link}` : 'Invitación creada correctamente.',
      });
      setInviteEmail('');
      load();
    } catch (err) {
      setToast({ kind: 'err', text: err?.message || 'No se pudo crear la invitación.' });
    } finally {
      setInviting(false);
    }
  };

  const changeRole = async (m, role) => {
    try {
      await updateUser(m.id, { role });
      setMembers((prev) => prev.map((x) => (x.id === m.id ? { ...x, role } : x)));
    } catch (err) {
      setToast({ kind: 'err', text: err?.message || 'No se pudo cambiar el rol.' });
    }
  };

  const deactivate = async (m) => {
    try {
      await deactivateUser(m.id);
      setMembers((prev) => prev.filter((x) => x.id !== m.id));
      setToast({ kind: 'ok', text: `${m.name || m.email} fue desactivado.` });
    } catch (err) {
      setToast({ kind: 'err', text: err?.message || 'No se pudo desactivar.' });
    }
  };

  return (
    <div className="space-y-5">
      <SectionTitle title="Equipo" subtitle="Gestiona los usuarios de tu organización." />

      {/* Invitar */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-4 space-y-3">
        <div className="text-xs font-medium text-zinc-300 flex items-center gap-2">
          <Mail size={14} className="text-[#007bff]" /> Invitar a un nuevo miembro
        </div>
        <div className="flex gap-2">
          <input
            className={fieldCls + ' flex-1'}
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="email@empresa.com"
            type="email"
          />
          <select
            className={fieldCls + ' w-32'}
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value)}
          >
            <option value="user">Usuario</option>
            <option value="admin">Admin</option>
          </select>
          <button
            onClick={invite}
            disabled={inviting || !inviteEmail}
            className="px-3 py-2 bg-[#007bff] text-white rounded-lg text-sm font-medium flex items-center
                       gap-1.5 hover:bg-[#0056b3] transition-all disabled:opacity-50 shrink-0"
          >
            {inviting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            Invitar
          </button>
        </div>
      </div>

      <Toast kind={toast.kind} text={toast.text} />

      {/* Lista de miembros */}
      <div className="border border-zinc-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-10 text-zinc-500 text-sm gap-2">
            <Loader2 size={16} className="animate-spin" /> Cargando equipo…
          </div>
        ) : members.length === 0 ? (
          <div className="py-10 text-center text-zinc-600 text-sm">Sin miembros.</div>
        ) : (
          members.map((m, i) => {
            const me = m.id === user?.id;
            const isOwner = m.role === 'owner';
            return (
              <div key={m.id}
                   className={`flex items-center gap-3 px-4 py-3 ${i > 0 ? 'border-t border-zinc-900' : ''}`}>
                <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center
                                justify-center text-[11px] font-medium text-white shrink-0">
                  {(m.name || m.email || 'U').split(' ').map((s) => s[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-white truncate">
                    {m.name || '—'} {me && <span className="text-[10px] text-zinc-500">(tú)</span>}
                  </div>
                  <div className="text-[11px] text-zinc-500 truncate">{m.email}</div>
                </div>

                {isOwner || me ? (
                  <span className={`text-[10px] font-medium px-2 py-1 rounded-full border ${ROLE_BADGE[m.role] || ROLE_BADGE.user}`}>
                    {(m.role || 'member').toUpperCase()}
                  </span>
                ) : (
                  <select
                    value={m.role}
                    onChange={(e) => changeRole(m, e.target.value)}
                    className="bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1 text-[11px] text-zinc-300
                               focus:outline-none focus:border-[#007bff]/60"
                  >
                    <option value="admin">Admin</option>
                    <option value="user">Usuario</option>
                  </select>
                )}

                {!isOwner && !me && (
                  <button
                    onClick={() => deactivate(m)}
                    title="Desactivar usuario"
                    className="p-1.5 rounded-md text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
//  SECCIÓN: Notificaciones
// ═════════════════════════════════════════════════════════════
const NOTIF_OPTS = [
  { key: 'emailAlerts',   label: 'Alertas por email',          sub: 'Eventos críticos y de seguridad' },
  { key: 'weeklyDigest',  label: 'Resumen semanal',            sub: 'Snapshot ejecutivo cada lunes' },
  { key: 'teamActivity',  label: 'Actividad del equipo',       sub: 'Altas, bajas y cambios de rol' },
  { key: 'aiJobs',        label: 'Trabajos de IA',             sub: 'Cuando un análisis IA termina' },
  { key: 'sectorAlerts',  label: 'Alertas por sector',         sub: 'Umbrales automáticos por área' },
];
const NOTIF_DEFAULTS = { emailAlerts: true, weeklyDigest: true, teamActivity: true, aiJobs: true, sectorAlerts: false };

function Toggle({ on, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-9 h-5 rounded-full relative transition-colors shrink-0 ${on ? 'bg-[#007bff]' : 'bg-zinc-700'}`}
    >
      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${on ? 'left-[18px]' : 'left-0.5'}`} />
    </button>
  );
}

function NotifSection({ org, onOrgUpdate }) {
  const [prefs, setPrefs] = useState({ ...NOTIF_DEFAULTS, ...(org?.settings?.notifications || {}) });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ kind: '', text: '' });

  const toggle = (k) => setPrefs((p) => ({ ...p, [k]: !p[k] }));

  const save = async () => {
    setSaving(true);
    setToast({ kind: '', text: '' });
    try {
      const updated = await updateOrg({ settings: { notifications: prefs } });
      onOrgUpdate?.({ ...org, settings: updated.settings });
      setToast({ kind: 'ok', text: 'Preferencias guardadas.' });
    } catch (err) {
      setToast({ kind: 'err', text: err?.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-xl">
      <SectionTitle title="Notificaciones" subtitle="Elige qué alertas quieres recibir." />

      <div className="border border-zinc-800 rounded-xl overflow-hidden">
        {NOTIF_OPTS.map((o, i) => (
          <div key={o.key}
               className={`flex items-center justify-between px-4 py-3.5 ${i > 0 ? 'border-t border-zinc-900' : ''}`}>
            <div className="min-w-0 pr-3">
              <div className="text-sm text-zinc-200">{o.label}</div>
              <div className="text-[11px] text-zinc-600">{o.sub}</div>
            </div>
            <Toggle on={!!prefs[o.key]} onClick={() => toggle(o.key)} />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-1">
        <Toast kind={toast.kind} text={toast.text} />
        <div className="ml-auto">
          <PrimaryBtn loading={saving} onClick={save}>Guardar preferencias</PrimaryBtn>
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
//  SECCIÓN: Auditoría
// ═════════════════════════════════════════════════════════════
const ACTION_LABEL = {
  create: 'Creó', update: 'Actualizó', delete: 'Eliminó',
  login: 'Inició sesión', import: 'Importó', export: 'Exportó',
};
const ACTION_COLOR = {
  create: 'text-emerald-400', update: 'text-[#007bff]', delete: 'text-red-400',
  login: 'text-zinc-400', import: 'text-amber-400', export: 'text-purple-400',
};

// ═════════════════════════════════════════════════════════════
//  SECCIÓN: Activación (SOLO platform admins — vendor BizOS)
//  Lista todas las orgs cliente y permite activar/cambiar su tier.
// ═════════════════════════════════════════════════════════════
const TIER_BADGE = {
  starter:    'text-zinc-400 bg-zinc-800/60 border-zinc-700',
  core:       'text-[#007bff] bg-[#007bff]/10 border-[#007bff]/20',
  elite:      'text-purple-300 bg-purple-500/10 border-purple-500/20',
  enterprise: 'text-amber-300 bg-amber-500/10 border-amber-500/20',
};

function ActivacionSection({ currentOrg }) {
  const [orgs, setOrgs] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [toast, setToast] = useState({ kind: '', text: '' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listAllOrgs();
      setOrgs(data.orgs || []);
      setPlans(data.plans || []);
    } catch (err) {
      setToast({ kind: 'err', text: err?.message || 'No se pudo cargar la lista de organizaciones.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const changePlan = async (org, plan) => {
    if (plan === org.plan) return;
    setSavingId(org.id);
    setToast({ kind: '', text: '' });
    try {
      const updated = await setOrgPlan(org.id, plan);
      setOrgs((prev) => prev.map((o) => (o.id === org.id
        ? { ...o, plan: updated.plan, planLabel: updated.planLabel, maxSeats: updated.maxSeats }
        : o)));
      setToast({
        kind: 'ok',
        text: `${org.name} → plan ${updated.planLabel}.${org.id === currentOrg?.id ? ' (Es tu propia org: recarga para ver el cambio.)' : ''}`,
      });
    } catch (err) {
      setToast({ kind: 'err', text: err?.message || 'No se pudo cambiar el plan.' });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <SectionTitle
        title="Activación de planes"
        subtitle="Panel del vendor: asigna el tier contratado a cada organización cliente. Los sectores y seats se activan al instante."
      />

      <Toast kind={toast.kind} text={toast.text} />

      {loading ? (
        <div className="flex items-center justify-center py-10 text-zinc-500 text-sm gap-2">
          <Loader2 size={16} className="animate-spin" /> Cargando organizaciones…
        </div>
      ) : orgs.length === 0 ? (
        <div className="py-10 text-center text-zinc-600 text-sm">Sin organizaciones.</div>
      ) : (
        <div className="border border-zinc-800 rounded-xl overflow-hidden">
          {orgs.map((o, i) => {
            const isMine = o.id === currentOrg?.id;
            const saving = savingId === o.id;
            return (
              <div key={o.id} className={`flex items-center gap-3 px-4 py-3.5 ${i > 0 ? 'border-t border-zinc-900' : ''}`}>
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-white truncate">
                    {o.name} {isMine && <span className="text-[10px] text-zinc-500">(tu org)</span>}
                  </div>
                  <div className="text-[11px] text-zinc-500 truncate">
                    {o.slug} · {o.owner_email || 'sin owner'} · {o.active_users}/{o.maxSeats} seats
                  </div>
                </div>

                <span className={`shrink-0 text-[10px] font-medium px-2 py-1 rounded-full border ${TIER_BADGE[o.plan] || TIER_BADGE.starter}`}>
                  {(o.planLabel || o.plan).toUpperCase()}
                </span>

                {saving ? (
                  <Loader2 size={15} className="animate-spin text-[#007bff] shrink-0" />
                ) : (
                  <select
                    value={o.plan}
                    onChange={(e) => changePlan(o, e.target.value)}
                    className="shrink-0 bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1.5 text-[11px] text-zinc-300
                               focus:outline-none focus:border-[#007bff]/60 cursor-pointer"
                  >
                    {plans.map((p) => (
                      <option key={p.key} value={p.key}>{p.label}</option>
                    ))}
                  </select>
                )}
              </div>
            );
          })}
        </div>
      )}

      <p className="text-[11px] text-zinc-600">
        Starter no incluye Portal (bloquea el login de esa org). El acceso a este panel se controla
        con la variable PLATFORM_ADMIN_EMAILS del servidor — no es editable desde la interfaz.
      </p>
    </div>
  );
}

function AuditoriaSection() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    let cancelled = false;
    listEvents({ limit: 40 })
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res) ? res : (res?.events || res?.items || []);
        setEvents(list);
      })
      .catch((e) => { if (!cancelled) setErr(e?.message || 'No se pudo cargar la auditoría.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const fmt = (ts) => {
    if (!ts) return '';
    try { return new Date(ts).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }); }
    catch { return String(ts); }
  };

  return (
    <div className="space-y-5">
      <SectionTitle title="Auditoría" subtitle="Registro de acciones recientes en el portal." />

      {loading ? (
        <div className="flex items-center justify-center py-10 text-zinc-500 text-sm gap-2">
          <Loader2 size={16} className="animate-spin" /> Cargando registro…
        </div>
      ) : err ? (
        <Toast kind="err" text={err} />
      ) : events.length === 0 ? (
        <div className="py-10 text-center text-zinc-600 text-sm">Sin eventos registrados.</div>
      ) : (
        <div className="border border-zinc-800 rounded-xl overflow-hidden">
          {events.map((e, i) => {
            const action = e.action || e.type;
            const who = e.userName || e.user_name || e.userEmail || e.user_email || 'Sistema';
            const entity = e.entityType || e.entity_type || '';
            const when = e.createdAt || e.created_at || e.timestamp;
            return (
              <div key={e.id || i}
                   className={`flex items-center gap-3 px-4 py-3 ${i > 0 ? 'border-t border-zinc-900' : ''}`}>
                <span className={`text-xs font-medium w-24 shrink-0 ${ACTION_COLOR[action] || 'text-zinc-400'}`}>
                  {ACTION_LABEL[action] || action}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-zinc-200 truncate">
                    {who} {entity && <span className="text-zinc-500">· {entity}</span>}
                  </div>
                </div>
                <span className="text-[11px] text-zinc-600 shrink-0">{fmt(when)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
