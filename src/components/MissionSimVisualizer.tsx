import { useState } from 'react';
import type { SimType } from '../data/missions';

interface MissionSimVisualizerProps {
  simType: SimType;
  simDistance: number;
  onChangeDistance: (d: number) => void;
  simCircuitMode: 'paralel' | 'seri';
  onChangeCircuitMode: (mode: 'paralel' | 'seri') => void;
  simMagnetType: 'batang' | 'u' | 'solenoid';
  onChangeMagnetType: (t: 'batang' | 'u' | 'solenoid') => void;
  simGenSpeed: number;
  onChangeGenSpeed: (s: number) => void;
  simEnergySource: 'surya' | 'angin' | 'nuklir';
  onChangeEnergySource: (src: 'surya' | 'angin' | 'nuklir') => void;
}

export function MissionSimVisualizer({
  simType,
  simDistance,
  onChangeDistance,
  simCircuitMode,
  onChangeCircuitMode,
  simMagnetType,
  onChangeMagnetType,
  simGenSpeed,
  onChangeGenSpeed,
  simEnergySource,
  onChangeEnergySource,
}: MissionSimVisualizerProps) {
  const [branchBreak, setBranchBreak] = useState(false);

  if (simType === 'coulomb') {
    const ratio = (1 / (simDistance * simDistance)).toFixed(3);
    const sepPx = 36 + simDistance * 46;
    const arrowLen = Math.max(14, Math.round(54 / (simDistance * simDistance)));
    const q1X = 180 - sepPx / 2;
    const q2X = 180 + sepPx / 2;

    return (
      <div className="rounded-xl border border-sky-400/20 bg-[#051627] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-sky-200">
            Simulasi Interaktif Gaya Coulomb & Medan Listrik
          </span>
          <span className="font-mono-tabular text-xs text-emerald-300">
            Fc / F0 = {ratio}×
          </span>
        </div>

        <svg viewBox="0 0 360 96" className="mt-3 w-full max-w-md rounded-lg bg-[#082038] border border-sky-500/15">
          <line x1={q1X} y1="48" x2={q2X} y2="48" stroke="#38bdf8" strokeDasharray="4 4" strokeWidth="1.5" />
          {/* Force arrows pulling together */}
          <line x1={q1X + 18} y1="48" x2={q1X + 18 + arrowLen} y2="48" stroke="#fbbf24" strokeWidth="3" />
          <line x1={q2X - 18} y1="48" x2={q2X - 18 - arrowLen} y2="48" stroke="#fbbf24" strokeWidth="3" />
          <circle cx={q1X} cy="48" r="15" fill="#ef4444" stroke="#fca5a5" strokeWidth="2" />
          <text x={q1X} y="53" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">+q1</text>
          <circle cx={q2X} cy="48" r="15" fill="#0284c7" stroke="#7dd3fc" strokeWidth="2" />
          <text x={q2X} y="53" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">-q2</text>
          <text x="180" y="84" textAnchor="middle" fill="#bae6fd" fontSize="11">
            r = {simDistance}× · Gaya tarik Fc = {ratio}× F0
          </text>
        </svg>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label htmlFor="sim-r-range" className="text-xs font-medium text-sky-100">
            Jarak antar-muatan (r): <span className="font-mono-tabular font-bold text-amber-300">{simDistance}×</span>
          </label>
          <input
            id="sim-r-range"
            type="range"
            min={1}
            max={4}
            step={1}
            value={simDistance}
            onChange={(e) => onChangeDistance(Number(e.target.value))}
            className="mpi-range w-44"
          />
        </div>
        <p className="mt-2 text-xs text-emerald-300">
          Jika jarak {simDistance}× semula, besar gaya listrik menjadi {ratio}× gaya awal (F ∝ 1/r²).
        </p>
      </div>
    );
  }

  if (simType === 'circuit') {
    const isPar = simCircuitMode === 'paralel';
    const lamp1Lit = !branchBreak;
    const lamp2Lit = isPar ? true : !branchBreak;

    return (
      <div className="rounded-xl border border-sky-400/20 bg-[#051627] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-sky-200">
            Simulasi Rangkaian Lampu (Seri vs Paralel)
          </span>
          <span className="text-xs font-medium text-sky-300">
            Mode: {isPar ? 'Paralel' : 'Seri'}
          </span>
        </div>

        <svg viewBox="0 0 360 112" className="mt-3 w-full max-w-md rounded-lg bg-[#082038] border border-sky-500/15">
          {/* Battery */}
          <rect x="24" y="38" width="22" height="36" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
          <text x="35" y="60" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="700">6V</text>

          {isPar ? (
            <>
              <path d="M46 44 H280 M46 68 H280" stroke="#38bdf8" strokeWidth="2.5" fill="none" />
              <line x1="155" y1="44" x2="155" y2="68" stroke={branchBreak ? '#ef4444' : '#38bdf8'} strokeWidth="2.5" strokeDasharray={branchBreak ? '4 4' : undefined} />
              <line x1="255" y1="44" x2="255" y2="68" stroke="#38bdf8" strokeWidth="2.5" />
              <circle cx="155" cy="56" r="12" fill={lamp1Lit ? '#facc15' : '#334155'} stroke="#fef08a" strokeWidth="1.5" />
              <text x="155" y="92" textAnchor="middle" fill="#bae6fd" fontSize="10">Lampu 1 ({lamp1Lit ? 'Menyala' : 'Putus'})</text>
              <circle cx="255" cy="56" r="12" fill={lamp2Lit ? '#facc15' : '#334155'} stroke="#fef08a" strokeWidth="1.5" />
              <text x="255" y="92" textAnchor="middle" fill="#bae6fd" fontSize="10">Lampu 2 ({lamp2Lit ? 'Tetap Menyala' : 'Padam'})</text>
            </>
          ) : (
            <>
              <path d="M46 44 H270 V68 H46" stroke={branchBreak ? '#ef4444' : '#38bdf8'} strokeWidth="2.5" fill="none" strokeDasharray={branchBreak ? '5 4' : undefined} />
              <circle cx="145" cy="44" r="12" fill={lamp1Lit ? '#facc15' : '#334155'} stroke="#fef08a" strokeWidth="1.5" />
              <text x="145" y="92" textAnchor="middle" fill="#bae6fd" fontSize="10">Lampu 1 ({lamp1Lit ? 'Menyala' : 'Putus'})</text>
              <circle cx="235" cy="44" r="12" fill={lamp2Lit ? '#facc15' : '#334155'} stroke="#fef08a" strokeWidth="1.5" />
              <text x="235" y="92" textAnchor="middle" fill="#bae6fd" fontSize="10">Lampu 2 ({lamp2Lit ? 'Menyala' : 'Ikut Padam'})</text>
            </>
          )}
        </svg>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeCircuitMode('paralel')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              isPar ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-sky-200 hover:bg-slate-700'
            }`}
          >
            Rangkaian Paralel
          </button>
          <button
            type="button"
            onClick={() => onChangeCircuitMode('seri')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              !isPar ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-sky-200 hover:bg-slate-700'
            }`}
          >
            Rangkaian Seri
          </button>
          <button
            type="button"
            onClick={() => setBranchBreak((b) => !b)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              branchBreak ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-amber-200 hover:bg-slate-700'
            }`}
          >
            {branchBreak ? 'Sambungkan Lampu 1' : 'Putuskan Lampu 1'}
          </button>
        </div>
        <p className="mt-2 text-xs text-emerald-300">
          {isPar
            ? 'Mode Paralel aktif: Jika Lampu 1 diputus, Lampu 2 pada cabang lain tetap mendapat tegangan & menyala.'
            : 'Mode Seri aktif: Semua lampu pada 1 jalur; jika 1 lampu terputus, seluruh jalur ikut padam.'}
        </p>
      </div>
    );
  }

  if (simType === 'magnet') {
    const mapInfo: Record<'batang' | 'u' | 'solenoid', string> = {
      batang: 'Magnet batang: kutub U & S di ujung, garis gaya terapat di kedua kutub.',
      u: 'Magnet U (tapal kuda): kutub berdekatan menghasilkan medan kuat di celah kutub.',
      solenoid:
        'Kumparan / Elektromagnet (Oersted): arus listrik pada lilitan memperkuat medan magnet untuk memilah sampah logam (SDG 11 & 12).',
    };
    const pullLabel =
      simMagnetType === 'solenoid' ? 'Daya Tarik Sangat Kuat (Dapat Diatur Arus)' : simMagnetType === 'u' ? 'Daya Tarik Celah Kuat' : 'Medan Magnet Permanen Standar';

    return (
      <div className="rounded-xl border border-sky-400/20 bg-[#051627] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-sky-200">
            Simulasi Pemilah Sampah Logam & Medan Magnet
          </span>
          <span className="text-xs font-medium text-amber-300">{pullLabel}</span>
        </div>

        <svg viewBox="0 0 360 96" className="mt-3 w-full max-w-md rounded-lg bg-[#082038] border border-sky-500/15">
          {simMagnetType === 'batang' && (
            <>
              <rect x="90" y="34" width="90" height="28" fill="#ef4444" rx="3" />
              <rect x="180" y="34" width="90" height="28" fill="#2563eb" rx="3" />
              <text x="135" y="53" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">U</text>
              <text x="225" y="53" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">S</text>
              <path d="M90 34 C120 10, 240 10, 270 34" stroke="#38bdf8" strokeDasharray="3 3" fill="none" />
              <path d="M90 62 C120 86, 240 86, 270 62" stroke="#38bdf8" strokeDasharray="3 3" fill="none" />
            </>
          )}
          {simMagnetType === 'u' && (
            <>
              <path d="M120 22 H210 A26 26 0 0 1 210 74 H120" stroke="#94a3b8" strokeWidth="18" fill="none" strokeLinecap="butt" />
              <rect x="108" y="13" width="32" height="18" fill="#ef4444" />
              <rect x="108" y="65" width="32" height="18" fill="#2563eb" />
              <text x="124" y="26" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">U</text>
              <text x="124" y="78" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">S</text>
              <line x1="124" y1="33" x2="124" y2="63" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3 2" />
            </>
          )}
          {simMagnetType === 'solenoid' && (
            <>
              <rect x="105" y="36" width="150" height="24" rx="4" fill="#64748b" />
              {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                <ellipse
                  key={idx}
                  cx={120 + idx * 20}
                  cy="48"
                  rx="6"
                  ry="18"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="3"
                />
              ))}
              <text x="180" y="84" textAnchor="middle" fill="#fde047" fontSize="10">
                Arus listrik (I) pada lilitan memperkuat medan magnet
              </text>
            </>
          )}
        </svg>

        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              ['batang', 'Magnet Batang'],
              ['u', 'Magnet U'],
              ['solenoid', 'Elektromagnet (Solenoid)'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => onChangeMagnetType(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                simMagnetType === key
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 text-sky-200 hover:bg-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-emerald-300">{mapInfo[simMagnetType]}</p>
      </div>
    );
  }

  if (simType === 'generator') {
    const emf = (50 * simGenSpeed * 0.1).toFixed(1);
    return (
      <div className="rounded-xl border border-sky-400/20 bg-[#051627] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-sky-200">
            Simulasi Rotor & Induksi Elektromagnetik (Generator)
          </span>
          <span className="font-mono-tabular text-xs text-emerald-300">
            GGL Induksi ≈ {emf} V (relatif)
          </span>
        </div>

        <svg viewBox="0 0 360 96" className="mt-3 w-full max-w-md rounded-lg bg-[#082038] border border-sky-500/15">
          <rect x="50" y="24" width="38" height="48" fill="#ef4444" rx="4" />
          <text x="69" y="53" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">U</text>
          <rect x="272" y="24" width="38" height="48" fill="#2563eb" rx="4" />
          <text x="291" y="53" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">S</text>
          <rect x="135" y="31" width="90" height="34" fill="none" stroke="#f59e0b" strokeWidth="3.5" rx="4" />
          <line x1="95" y1="48" x2="265" y2="48" stroke="#38bdf8" strokeDasharray="4 4" strokeWidth="1.5" />
          <text x="180" y="84" textAnchor="middle" fill="#bae6fd" fontSize="10.5">
            Kecepatan rotor {simGenSpeed}× → Laju perubahan fluks ΔΦ/Δt meningkat
          </text>
        </svg>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label htmlFor="sim-gen-range" className="text-xs font-medium text-sky-100">
            Kecepatan putar rotor:{' '}
            <span className="font-mono-tabular font-bold text-amber-300">{simGenSpeed}×</span>
          </label>
          <input
            id="sim-gen-range"
            type="range"
            min={1}
            max={5}
            step={1}
            value={simGenSpeed}
            onChange={(e) => onChangeGenSpeed(Number(e.target.value))}
            className="mpi-range w-44"
          />
        </div>
        <p className="mt-2 text-xs text-emerald-300">
          Putaran rotor {simGenSpeed}× mengubah energi gerak menjadi energi listrik dengan GGL induksi relatif ~{emf} satuan.
        </p>
      </div>
    );
  }

  const eInfo: Record<'surya' | 'angin' | 'nuklir', string> = {
    surya:
      'Sel Surya (Photovoltaic): foton cahaya matahari membebaskan elektron pada semikonduktor tipe-N dan tipe-P.',
    angin:
      'PLTB (Tenaga Angin): energi gerak angin memutar bilah turbin & generator tanpa emisi karbon.',
    nuklir:
      'PLTN: reaksi fisi inti uranium menghasilkan panas/uap bertekanan tinggi untuk memutar turbin & generator.',
  };

  return (
    <div className="rounded-xl border border-sky-400/20 bg-[#051627] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-sky-200">Eksplorasi Sumber Energi Alternatif</span>
        <span className="text-xs font-medium text-emerald-300">
          {simEnergySource === 'surya'
            ? 'Efek Photovoltaic'
            : simEnergySource === 'angin'
              ? 'Turbin Angin (PLTB)'
              : 'Reaksi Fisi (PLTN)'}
        </span>
      </div>

      <svg viewBox="0 0 360 96" className="mt-3 w-full max-w-md rounded-lg bg-[#082038] border border-sky-500/15">
        {simEnergySource === 'surya' && (
          <>
            <circle cx="70" cy="30" r="14" fill="#facc15" />
            <line x1="90" y1="36" x2="155" y2="54" stroke="#fde047" strokeWidth="2" strokeDasharray="4 3" />
            <polygon points="145,62 245,42 265,68 165,82" fill="#0369a1" stroke="#38bdf8" strokeWidth="2" />
            <text x="205" y="25" textAnchor="middle" fill="#bae6fd" fontSize="10.5">
              Foton → Semikonduktor Tipe-N & Tipe-P → Arus DC
            </text>
          </>
        )}
        {simEnergySource === 'angin' && (
          <>
            <line x1="120" y1="84" x2="120" y2="36" stroke="#cbd5e1" strokeWidth="5" />
            <line x1="120" y1="36" x2="96" y2="16" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />
            <line x1="120" y1="36" x2="148" y2="24" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />
            <line x1="120" y1="36" x2="118" y2="66" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />
            <circle cx="120" cy="36" r="5" fill="#38bdf8" />
            <text x="235" y="52" textAnchor="middle" fill="#bae6fd" fontSize="10.5">
              Angin → Turbin → Generator Listrik
            </text>
          </>
        )}
        {simEnergySource === 'nuklir' && (
          <>
            <rect x="65" y="24" width="60" height="52" rx="8" fill="#334155" stroke="#fbbf24" strokeWidth="2" />
            <text x="95" y="54" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="700">U-235</text>
            <path d="M125 48 H185" stroke="#f97316" strokeWidth="3" />
            <rect x="185" y="30" width="65" height="36" rx="6" fill="#0f766e" stroke="#34d399" strokeWidth="1.5" />
            <text x="217" y="52" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="600">Turbin Uap</text>
            <text x="295" y="52" textAnchor="middle" fill="#bae6fd" fontSize="10.5">→ Listrik</text>
          </>
        )}
      </svg>

      <div className="mt-3 flex flex-wrap gap-2">
        {(
          [
            ['surya', 'Sel Surya'],
            ['angin', 'Angin (PLTB)'],
            ['nuklir', 'Tenaga Nuklir (PLTN)'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => onChangeEnergySource(key)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              simEnergySource === key
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-sky-200 hover:bg-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-emerald-300">{eInfo[simEnergySource]}</p>
    </div>
  );
}
