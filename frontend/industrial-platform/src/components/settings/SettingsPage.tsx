import { useState } from 'react';
import {
  Palette, Bell, LayoutGrid, Building2, Info, Check, RotateCcw,
  Save, ChevronRight, RefreshCw,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { updateSettings, resetDefaults } from '../../store/settingsSlice';
import type { ThemeId, AccentId, FontSize, Settings } from '../../store/settingsSlice';
import { defaultSettings } from '../../store/settingsSlice';

// ── Data ─────────────────────────────────────────────────────────────────────

type ThemeMeta = { id: ThemeId; name: string; desc: string; colors: string[]; light?: boolean };
const THEMES: ThemeMeta[] = [
  // Dark
  { id: 'dark-industrial', name: 'Dark Industrial', desc: 'Default navy-blue',  colors: ['#0f1117', '#161b27', '#1e2535', '#2a3347'] },
  { id: 'dark-carbon',     name: 'Dark Carbon',     desc: 'Pure black',         colors: ['#050505', '#0d0d0d', '#161616', '#252525'] },
  { id: 'night-blue',      name: 'Night Blue',      desc: 'Deep ocean',         colors: ['#03071c', '#0a1428', '#0f1c38', '#1c3055'] },
  { id: 'dark-emerald',    name: 'Dark Emerald',    desc: 'Industrial green',   colors: ['#030d08', '#07180f', '#0c2316', '#143d23'] },
  { id: 'slate-pro',       name: 'Slate Pro',       desc: 'Neutral dark',       colors: ['#08080f', '#0e1119', '#151a26', '#222a3a'] },
  { id: 'dark-violet',     name: 'Dark Violet',     desc: 'Deep purple',        colors: ['#080512', '#0e0a20', '#150f2e', '#261b48'] },
  { id: 'dark-amber',      name: 'Dark Amber',      desc: 'Warm industrial',    colors: ['#0f0a03', '#1a1205', '#261a08', '#41320f'] },
  // Light
  { id: 'light-clean',     name: 'Light Clean',     desc: 'Professional white', colors: ['#f8fafc', '#ffffff', '#f1f5f9', '#e2e8f0'], light: true },
  { id: 'light-warm',      name: 'Light Warm',      desc: 'Warm cream',         colors: ['#faf7f2', '#fffdf9', '#f4efe8', '#d7cfc4'], light: true },
];

type AccentMeta = { id: AccentId; name: string; hex: string };
const ACCENTS: AccentMeta[] = [
  { id: 'blue',    name: 'Blue',    hex: '#3b82f6' },
  { id: 'indigo',  name: 'Indigo',  hex: '#6366f1' },
  { id: 'purple',  name: 'Purple',  hex: '#a855f7' },
  { id: 'emerald', name: 'Emerald', hex: '#10b981' },
  { id: 'orange',  name: 'Orange',  hex: '#f97316' },
  { id: 'rose',    name: 'Rose',    hex: '#f43f5e' },
  { id: 'cyan',    name: 'Cyan',    hex: '#06b6d4' },
];

const FONT_SIZES: { id: FontSize; label: string; px: string }[] = [
  { id: 'sm', label: 'Small',  px: '13px' },
  { id: 'md', label: 'Normal', px: '14px' },
  { id: 'lg', label: 'Large',  px: '16px' },
];

const REFRESH_OPTIONS = [
  { value: 0,   label: 'Disabled' },
  { value: 15,  label: '15 seconds' },
  { value: 30,  label: '30 seconds' },
  { value: 60,  label: '1 minute' },
  { value: 120, label: '2 minutes' },
  { value: 300, label: '5 minutes' },
];

const SECTIONS = [
  { id: 'appearance',  label: 'Appearance',        icon: Palette },
  { id: 'thresholds',  label: 'Alert Thresholds',   icon: Bell },
  { id: 'dashboard',   label: 'Dashboard',          icon: LayoutGrid },
  { id: 'factory',     label: 'Factory Profile',    icon: Building2 },
  { id: 'system',      label: 'System',             icon: Info },
];

// ── Primitives ────────────────────────────────────────────────────────────────

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${value ? 'bg-accent' : 'bg-factory-border'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${value ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  );
}

function Field({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-factory-border/40 last:border-0">
      <div>
        <div className="text-sm font-medium text-white">{label}</div>
        {description && <div className="text-xs text-slate-500 mt-0.5">{description}</div>}
      </div>
      <div className="shrink-0 ml-4">{children}</div>
    </div>
  );
}

function Slider({
  value, min, max, step = 1, unit = '', onChange,
}: {
  value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-36"
      />
      <span className="w-16 text-right text-sm font-mono text-white">
        {value}{unit}
      </span>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 mt-6 first:mt-0">{children}</h3>;
}

// ── Theme Card ────────────────────────────────────────────────────────────────

function ThemeCard({ t, selected, onSelect }: { t: ThemeMeta; selected: boolean; onSelect: () => void }) {
  const textColor = t.light ? '#0f172a' : '#e2e8f0';
  const subColor  = t.light ? '#64748b' : '#94a3b8';

  return (
    <button
      onClick={onSelect}
      className={`rounded-xl overflow-hidden border-2 transition-all hover:scale-[1.02] text-left ${
        selected ? 'border-accent shadow-lg scale-[1.01]' : 'border-factory-border hover:border-slate-400'
      }`}
    >
      <div className="p-2.5" style={{ background: t.colors[0] }}>
        <div className="rounded-md overflow-hidden" style={{ background: t.colors[1] }}>
          <div className="h-2.5" style={{ background: t.colors[1] }} />
          <div className="flex gap-1 p-1.5">
            <div className="rounded h-5 flex-1" style={{ background: t.colors[2] }} />
            <div className="rounded h-5 w-7" style={{ background: t.colors[3] }} />
          </div>
        </div>
      </div>
      <div
        className="px-2.5 py-2 flex items-center justify-between gap-1"
        style={{ background: t.colors[1], borderTop: `1px solid ${t.colors[3]}` }}
      >
        <div className="min-w-0">
          <div className="text-xs font-semibold leading-tight truncate" style={{ color: textColor }}>{t.name}</div>
          <div className="text-[10px] leading-tight" style={{ color: subColor }}>{t.desc}</div>
        </div>
        {selected && (
          <div className="w-4 h-4 rounded-full bg-accent flex items-center justify-center shrink-0">
            <Check size={9} className="text-white" />
          </div>
        )}
      </div>
    </button>
  );
}

// ── Sections ──────────────────────────────────────────────────────────────────

function AppearanceSection({ local, set }: { local: Settings; set: (p: Partial<Settings>) => void }) {
  return (
    <div>
      <SectionTitle>Theme — Dark</SectionTitle>
      <div className="grid grid-cols-4 gap-3 mb-5">
        {THEMES.filter(t => !t.light).map(t => <ThemeCard key={t.id} t={t} selected={local.theme === t.id} onSelect={() => set({ theme: t.id })} />)}
      </div>

      <SectionTitle>Theme — Light</SectionTitle>
      <div className="grid grid-cols-4 gap-3 mb-6">
        {THEMES.filter(t => t.light).map(t => <ThemeCard key={t.id} t={t} selected={local.theme === t.id} onSelect={() => set({ theme: t.id })} />)}
      </div>

      <SectionTitle>Accent Color</SectionTitle>
      <div className="flex gap-3 mb-6">
        {ACCENTS.map(a => (
          <button
            key={a.id}
            title={a.name}
            onClick={() => set({ accent: a.id })}
            className="relative w-9 h-9 rounded-full transition-all hover:scale-110"
            style={{ background: a.hex, boxShadow: local.accent === a.id ? `0 0 0 3px rgb(var(--c-dark)), 0 0 0 5px ${a.hex}` : 'none' }}
          >
            {local.accent === a.id && (
              <Check size={14} className="absolute inset-0 m-auto text-white" />
            )}
          </button>
        ))}
      </div>

      <SectionTitle>Display</SectionTitle>
      <div className="bg-factory-card rounded-xl px-4 divide-y divide-factory-border/40">
        <Field label="Font Size">
          <div className="flex gap-1">
            {FONT_SIZES.map(f => (
              <button
                key={f.id}
                onClick={() => set({ fontSize: f.id })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  local.fontSize === f.id
                    ? 'bg-accent text-white'
                    : 'bg-factory-dark text-slate-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Compact Mode" description="Reduce padding and spacing throughout">
          <Toggle value={local.compactMode} onChange={v => set({ compactMode: v })} />
        </Field>

        <Field label="Animations" description="Enable transitions and pulse effects">
          <Toggle value={local.animationsEnabled} onChange={v => set({ animationsEnabled: v })} />
        </Field>
      </div>
    </div>
  );
}

function ThresholdsSection({ local, set }: { local: Settings; set: (p: Partial<Settings>) => void }) {
  return (
    <div>
      <SectionTitle>OEE Thresholds</SectionTitle>
      <div className="bg-factory-card rounded-xl px-4 divide-y divide-factory-border/40">
        <Field label="Warning Threshold" description="Trigger a warning alert below this OEE%">
          <Slider value={local.oeeWarningThreshold} min={30} max={95} unit="%" onChange={v => set({ oeeWarningThreshold: v })} />
        </Field>
        <Field label="Critical Threshold" description="Trigger a critical alert below this OEE%">
          <Slider value={local.oeeCriticalThreshold} min={10} max={80} unit="%" onChange={v => set({ oeeCriticalThreshold: v })} />
        </Field>
      </div>
      <div className="mt-2 text-xs text-slate-600 px-1">
        Current: Warning ≤{local.oeeWarningThreshold}% · Critical ≤{local.oeeCriticalThreshold}%
      </div>

      <SectionTitle>Temperature Thresholds (°C)</SectionTitle>
      <div className="bg-factory-card rounded-xl px-4 divide-y divide-factory-border/40">
        <Field label="Warning Temperature" description="Highlight in yellow above this value">
          <Slider value={local.tempWarningThreshold} min={40} max={100} unit="°C" onChange={v => set({ tempWarningThreshold: v })} />
        </Field>
        <Field label="Critical Temperature" description="Trigger fault + red highlight">
          <Slider value={local.tempCriticalThreshold} min={50} max={120} unit="°C" onChange={v => set({ tempCriticalThreshold: v })} />
        </Field>
      </div>

      <SectionTitle>Notifications</SectionTitle>
      <div className="bg-factory-card rounded-xl px-4 divide-y divide-factory-border/40">
        <Field label="Toast Duration" description="How long alert toasts stay visible">
          <Slider
            value={Math.round(local.toastDuration / 1000)} min={2} max={20} unit="s"
            onChange={v => set({ toastDuration: v * 1000 })}
          />
        </Field>
        <Field label="Alert Sound" description="Play a beep when a critical alert fires">
          <Toggle value={local.alertSoundEnabled} onChange={v => set({ alertSoundEnabled: v })} />
        </Field>
      </div>
    </div>
  );
}

function DashboardSection({ local, set }: { local: Settings; set: (p: Partial<Settings>) => void }) {
  return (
    <div>
      <SectionTitle>Auto-Refresh</SectionTitle>
      <div className="bg-factory-card rounded-xl px-4 divide-y divide-factory-border/40">
        <Field
          label="Refresh Interval"
          description="Automatically fetch updated data from the server at this interval"
        >
          <select
            value={local.autoRefreshInterval}
            onChange={e => set({ autoRefreshInterval: Number(e.target.value) })}
            className="bg-factory-dark border border-factory-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-accent"
          >
            {REFRESH_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </Field>
      </div>

      {local.autoRefreshInterval > 0 && (
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 bg-factory-card/50 rounded-lg px-3 py-2">
          <RefreshCw size={12} className="text-accent" />
          All data will refresh every {local.autoRefreshInterval >= 60 ? `${local.autoRefreshInterval / 60} min` : `${local.autoRefreshInterval}s`}.
          SignalR still provides real-time machine updates independently.
        </div>
      )}
    </div>
  );
}

function FactorySection({ local, set }: { local: Settings; set: (p: Partial<Settings>) => void }) {
  return (
    <div>
      <SectionTitle>Factory Identity</SectionTitle>
      <div className="bg-factory-card rounded-xl px-4 divide-y divide-factory-border/40">
        <Field label="Factory Name" description="Shown in the sidebar header">
          <input
            value={local.factoryName}
            onChange={e => set({ factoryName: e.target.value })}
            maxLength={40}
            placeholder="My Factory"
            className="bg-factory-dark border border-factory-border rounded-lg px-3 py-2 text-sm text-white w-52 focus:outline-none focus:border-accent placeholder-slate-600"
          />
        </Field>
        <Field label="Location" description="Optional — shown in system info">
          <input
            value={local.factoryLocation}
            onChange={e => set({ factoryLocation: e.target.value })}
            maxLength={60}
            placeholder="City, Country"
            className="bg-factory-dark border border-factory-border rounded-lg px-3 py-2 text-sm text-white w-52 focus:outline-none focus:border-accent placeholder-slate-600"
          />
        </Field>
      </div>
    </div>
  );
}

function SystemSection() {
  const settings = useAppSelector(s => s.settings);
  return (
    <div>
      <SectionTitle>About</SectionTitle>
      <div className="bg-factory-card rounded-xl px-4 divide-y divide-factory-border/40">
        {[
          ['Platform', 'Industrial MES v2.0'],
          ['Backend', '.NET 8 / ASP.NET Core'],
          ['Database', 'SQLite (EF Core 8)'],
          ['Frontend', 'React 18 + Vite + TypeScript'],
          ['Real-time', 'SignalR (WebSockets)'],
          ['State', 'Redux Toolkit'],
          ['Factory', settings.factoryName || '—'],
          ['Location', settings.factoryLocation || '—'],
        ].map(([k, v]) => (
          <div key={k} className="flex items-center justify-between py-3">
            <span className="text-sm text-slate-400">{k}</span>
            <span className="text-sm text-white font-mono">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const current = useAppSelector(s => s.settings);

  const [local, setLocal] = useState<Settings>({ ...current });
  const [activeSection, setActiveSection] = useState('appearance');
  const [savedAt, setSavedAt] = useState(0);

  const set = (partial: Partial<Settings>) => setLocal(prev => ({ ...prev, ...partial }));

  const isDirty = JSON.stringify(local) !== JSON.stringify(current);

  const save = () => {
    dispatch(updateSettings(local));
    setSavedAt(Date.now());
  };

  const discard = () => setLocal({ ...current });

  const handleReset = () => {
    dispatch(resetDefaults());
    setLocal({ ...defaultSettings });
  };

  const justSaved = Date.now() - savedAt < 2000;

  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-factory-border bg-factory-panel shrink-0">
        <div className="text-sm font-semibold text-white">Platform Settings</div>
        <div className="flex items-center gap-2">
          {isDirty && (
            <span className="text-xs text-yellow-500 mr-2">Unsaved changes</span>
          )}
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white border border-factory-border hover:border-slate-500 transition-colors"
          >
            <RotateCcw size={12} /> Reset Defaults
          </button>
          {isDirty && (
            <button
              onClick={discard}
              className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white border border-factory-border hover:border-slate-500 transition-colors"
            >
              Discard
            </button>
          )}
          <button
            onClick={save}
            disabled={!isDirty && !justSaved}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              justSaved && !isDirty
                ? 'bg-green-600/20 text-green-400 border border-green-600/30'
                : isDirty
                ? 'bg-accent text-white hover:opacity-90'
                : 'bg-factory-card text-slate-600 border border-factory-border cursor-default'
            }`}
          >
            {justSaved && !isDirty ? <><Check size={12} /> Saved!</> : <><Save size={12} /> Save</>}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left nav */}
        <aside className="w-48 bg-factory-panel border-r border-factory-border py-3 px-2 space-y-0.5 shrink-0">
          {SECTIONS.map(s => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all ${
                activeSection === s.id
                  ? 'bg-factory-card text-white font-medium'
                  : 'text-slate-400 hover:bg-factory-card/50 hover:text-slate-200'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <s.icon size={14} className={activeSection === s.id ? 'text-accent' : ''} />
                {s.label}
              </span>
              {activeSection === s.id && <ChevronRight size={13} className="text-slate-500" />}
            </button>
          ))}
        </aside>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeSection === 'appearance'  && <AppearanceSection local={local} set={set} />}
          {activeSection === 'thresholds'  && <ThresholdsSection local={local} set={set} />}
          {activeSection === 'dashboard'   && <DashboardSection  local={local} set={set} />}
          {activeSection === 'factory'     && <FactorySection    local={local} set={set} />}
          {activeSection === 'system'      && <SystemSection />}
        </div>
      </div>
    </div>
  );
}
