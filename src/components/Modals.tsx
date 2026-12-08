import { useEffect, useState } from 'react';
import { MISSIONS, type MissionData } from '../data/missions';
import { MissionSimVisualizer } from './MissionSimVisualizer';

export interface StudentIdentity {
  nama: string;
  kelas: string;
  presensi: string;
}

export type ModalKind =
  | 'intro'
  | 'guide'
  | 'map'
  | 'mission'
  | 'final'
  | 'chest'
  | 'eval'
  | null;

interface ModalsProps {
  modalKind: ModalKind;
  started: boolean;
  identity: StudentIdentity;
  score: number;
  completedMissions: number[];
  artefacts: string[];
  answeredCorrect: number;
  totalQuestions: number;
  finalChallengeDone: boolean;
  chestOpened: boolean;
  activeMission: MissionData | null;
  simState: {
    simDistance: number;
    setSimDistance: (d: number) => void;
    simCircuitMode: 'paralel' | 'seri';
    setSimCircuitMode: (m: 'paralel' | 'seri') => void;
    simMagnetType: 'batang' | 'u' | 'solenoid';
    setSimMagnetType: (t: 'batang' | 'u' | 'solenoid') => void;
    simGenSpeed: number;
    setSimGenSpeed: (s: number) => void;
    simEnergySource: 'surya' | 'angin' | 'nuklir';
    setSimEnergySource: (s: 'surya' | 'angin' | 'nuklir') => void;
  };
  onStartAdventure: (identity: StudentIdentity) => void;
  onOpenModal: (kind: ModalKind) => void;
  onCloseModal: () => void;
  onTeleportToMission: (id: number) => void;
  onOpenMission: (id: number) => void;
  onCompleteMissionAttempt: (
    mission: MissionData,
    conceptOk: boolean,
    calcOk: boolean
  ) => { firstTime: boolean; pointsDelta: number };
  onCompleteFinalChallenge: (isCorrect: boolean) => void;
  onReturnToStartAndReset: () => void;
}

function getPredicate(score: number, completedCount: number): string {
  if (completedCount < MISSIONS.length) return 'Dalam Proses';
  if (score >= 700) return 'Sangat Baik (Penyelamat Nusantara)';
  if (score >= 550) return 'Baik';
  return 'Cukup';
}

export function Modals({
  modalKind,
  started,
  identity,
  score,
  completedMissions,
  artefacts,
  answeredCorrect,
  totalQuestions,
  finalChallengeDone,
  chestOpened,
  activeMission,
  simState,
  onStartAdventure,
  onOpenModal,
  onCloseModal,
  onTeleportToMission,
  onOpenMission,
  onCompleteMissionAttempt,
  onCompleteFinalChallenge,
  onReturnToStartAndReset,
}: ModalsProps) {
  const [namaInput, setNamaInput] = useState(identity.nama);
  const [kelasInput, setKelasInput] = useState(identity.kelas);
  const [presensiInput, setPresensiInput] = useState(identity.presensi);
  const [identityError, setIdentityError] = useState<string | null>(null);

  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [calcInput, setCalcInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; html: string } | null>(null);
  const [missionSolvedNow, setMissionSolvedNow] = useState(false);

  const [finalInput, setFinalInput] = useState('');
  const [finalFeedback, setFinalFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setNamaInput(identity.nama);
    setKelasInput(identity.kelas);
    setPresensiInput(identity.presensi);
    setIdentityError(null);
  }, [identity, modalKind]);

  useEffect(() => {
    setSelectedOpt(null);
    setCalcInput('');
    setFeedback(null);
    setMissionSolvedNow(false);
    setFinalInput('');
    setFinalFeedback(null);
  }, [modalKind, activeMission?.id]);

  if (!modalKind) return null;

  const accuracyPct =
    totalQuestions > 0 ? Math.round((answeredCorrect / totalQuestions) * 100) : 0;
  const allDone = completedMissions.length === MISSIONS.length && finalChallengeDone;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#030e1a]/82 p-4">
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-sky-400/25 bg-[#081d33] p-6 text-sky-50 shadow-2xl">
        {modalKind === 'intro' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const nama = namaInput.trim();
              const kelas = kelasInput.trim();
              const presensi = presensiInput.trim();
              if (!nama || !kelas || !presensi) {
                setIdentityError('Harap isi Nama Lengkap, Kelas, dan Nomor Presensi terlebih dahulu.');
                return;
              }
              setIdentityError(null);
              onStartAdventure({ nama, kelas, presensi });
            }}
          >
            <p className="text-xs font-semibold tracking-wide text-sky-300">
              IPA Kelas IX · Bab 5: Listrik, Magnet, dan Energi Alternatif
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white [text-wrap:balance]">
              Petualangan Menyelamatkan Masa Depan Indonesia
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-sky-100/85">
              Jelajahi dunia 3D perairan dan pesisir Nusantara, selesaikan{' '}
              <strong>5 misi sains interaktif</strong>, kumpulkan{' '}
              <strong>5 artefak pengetahuan</strong>, dan buka{' '}
              <strong>Peti Harta Karun</strong> untuk menyelamatkan masa depan Indonesia.
            </p>

            <div className="mt-4 rounded-xl border border-sky-400/20 bg-[#051627] p-4">
              <h2 className="text-sm font-bold text-amber-300">Identitas Peserta Didik</h2>
              <p className="mt-0.5 text-xs text-sky-200/75">
                Lengkapi identitasmu sebelum memulai misi pembelajaran.
              </p>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-3">
                  <label htmlFor="id-nama" className="block text-xs font-semibold text-sky-200">
                    Nama Lengkap
                  </label>
                  <input
                    id="id-nama"
                    type="text"
                    value={namaInput}
                    onChange={(e) => setNamaInput(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="mt-1 w-full rounded-lg border border-sky-400/40 bg-[#082038] px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-sky-300 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="id-kelas" className="block text-xs font-semibold text-sky-200">
                    Kelas
                  </label>
                  <input
                    id="id-kelas"
                    type="text"
                    value={kelasInput}
                    onChange={(e) => setKelasInput(e.target.value)}
                    placeholder="Contoh: IX A"
                    className="mt-1 w-full rounded-lg border border-sky-400/40 bg-[#082038] px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-sky-300 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="id-presensi" className="block text-xs font-semibold text-sky-200">
                    Nomor Presensi
                  </label>
                  <input
                    id="id-presensi"
                    type="number"
                    min={1}
                    value={presensiInput}
                    onChange={(e) => setPresensiInput(e.target.value)}
                    placeholder="Contoh: 12"
                    className="font-mono-tabular mt-1 w-full rounded-lg border border-sky-400/40 bg-[#082038] px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-sky-300 focus:outline-none"
                  />
                </div>
              </div>

              {identityError && (
                <p className="mt-2.5 text-xs font-semibold text-rose-300">{identityError}</p>
              )}
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => onOpenModal('guide')}
                className="rounded-lg border border-sky-400/30 bg-[#0d2a47] px-4 py-2 text-sm font-semibold text-sky-100 hover:bg-[#13385e] transition-colors whitespace-nowrap"
              >
                Petunjuk Kontrol
              </button>
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-500 transition-colors whitespace-nowrap"
              >
                Mulai Petualangan 3D
              </button>
            </div>
          </form>
        )}

        {modalKind === 'guide' && (
          <div>
            <p className="text-xs font-semibold text-sky-300">Panduan Kontrol & Interaksi</p>
            <h2 className="mt-1 text-xl font-bold text-white">
              Cara Bermain di Laptop & Smartphone
            </h2>

            <div className="mt-4 space-y-3 text-sm leading-relaxed text-sky-100/85">
              <div>
                <h3 className="font-bold text-amber-300">Kontrol Laptop (Keyboard & Mouse)</h3>
                <ul className="mt-1 list-disc pl-5 space-y-1">
                  <li>
                    <strong>W A S D / Tombol Panah:</strong> Berjalan atau berenang ke berbagai arah.
                  </li>
                  <li>
                    <strong>Shift:</strong> Berlari atau berenang lebih cepat.
                  </li>
                  <li>
                    <strong>Spasi:</strong> Melompat di darat atau berenang naik di air (
                    <strong>C</strong> untuk menyelam turun).
                  </li>
                  <li>
                    <strong>E atau Klik Objek 3D:</strong> Mengaktifkan misi atau membuka Peti Harta
                    Karun.
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-amber-300">Kontrol Smartphone (Layar Sentuh)</h3>
                <ul className="mt-1 list-disc pl-5 space-y-1">
                  <li>
                    <strong>Joystick Kiri:</strong> Menggerakkan karakter.
                  </li>
                  <li>
                    <strong>Tombol Naik / Lompat:</strong> Melompat atau berenang naik di air.
                  </li>
                  <li>
                    <strong>Tombol Aksi / Tap Objek:</strong> Berinteraksi dengan titik misi atau
                    peti.
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => (started ? onCloseModal() : onOpenModal('intro'))}
                className="rounded-lg bg-sky-600 px-5 py-2 text-sm font-bold text-white hover:bg-sky-500 transition-colors whitespace-nowrap"
              >
                Mengerti, Lanjutkan
              </button>
            </div>
          </div>
        )}

        {modalKind === 'map' && (
          <div>
            <p className="text-xs font-semibold text-sky-300">Peta Perjalanan & Misi</p>
            <h2 className="mt-1 text-xl font-bold text-white">
              Peta Misi Penyelamatan Nusantara
            </h2>
            <p className="mt-1.5 text-sm text-sky-100/80">
              Berjalanlah ke titik misi bercahaya di dunia 3D, atau pilih{' '}
              <strong>Ke Lokasi 3D</strong> untuk mendekati zona misi.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {MISSIONS.map((m) => {
                const done = completedMissions.includes(m.id);
                const unlocked = m.id === 1 || completedMissions.includes(m.id - 1) || done;
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                      done
                        ? 'border-emerald-500/45 bg-emerald-950/25'
                        : unlocked
                          ? 'border-sky-400/25 bg-[#0c2742]'
                          : 'border-slate-700/60 bg-[#091c30] opacity-70'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-sky-300">{m.code}</span>
                        <span
                          className={`font-semibold ${
                            done
                              ? 'text-emerald-300'
                              : unlocked
                                ? 'text-amber-300'
                                : 'text-slate-400'
                          }`}
                        >
                          {done ? 'Selesai' : unlocked ? 'Terbuka' : 'Terkunci'}
                        </span>
                      </div>
                      <h3 className="mt-1 text-sm font-bold text-white">{m.title}</h3>
                      <p className="mt-1 text-xs text-sky-200/75">
                        {m.location} · {m.artefact}
                      </p>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => onTeleportToMission(m.id)}
                        className="rounded-lg border border-sky-400/30 bg-[#092038] px-3 py-1.5 text-xs font-semibold text-sky-100 hover:bg-[#113356] transition-colors whitespace-nowrap"
                      >
                        Ke Lokasi 3D
                      </button>
                      <button
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onOpenMission(m.id)}
                        className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40 transition-colors whitespace-nowrap"
                      >
                        Mulai Misi
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onCloseModal}
                className="rounded-lg border border-sky-400/30 bg-[#0d2a47] px-4 py-2 text-sm font-semibold text-sky-100 hover:bg-[#13385e] transition-colors whitespace-nowrap"
              >
                Kembali ke Dunia 3D
              </button>
            </div>
          </div>
        )}

        {modalKind === 'mission' && activeMission && (
          <div>
            {(() => {
              const unlocked =
                activeMission.id === 1 ||
                completedMissions.includes(activeMission.id - 1) ||
                completedMissions.includes(activeMission.id);
              if (!unlocked) {
                return (
                  <div>
                    <p className="text-xs font-semibold text-amber-300">Misi Terkunci</p>
                    <h2 className="mt-1 text-xl font-bold text-white">
                      Selesaikan Misi Sebelumnya Terlebih Dahulu
                    </h2>
                    <p className="mt-2 text-sm text-sky-100/85">
                      Selesaikan Misi {activeMission.id - 1} terlebih dahulu agar alur pembelajaran
                      dan pengumpulan artefak berjalan runtut.
                    </p>
                    <div className="mt-5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onOpenModal('map')}
                        className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-bold text-white hover:bg-sky-500"
                      >
                        Buka Peta Misi
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div>
                  <p className="text-xs font-semibold text-sky-300">
                    {activeMission.code} · {activeMission.location}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-white">{activeMission.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-sky-100/85">
                    {activeMission.summary}
                  </p>

                  <div className="mt-3">
                    <MissionSimVisualizer
                      simType={activeMission.simType}
                      simDistance={simState.simDistance}
                      onChangeDistance={simState.setSimDistance}
                      simCircuitMode={simState.simCircuitMode}
                      onChangeCircuitMode={simState.setSimCircuitMode}
                      simMagnetType={simState.simMagnetType}
                      onChangeMagnetType={simState.setSimMagnetType}
                      simGenSpeed={simState.simGenSpeed}
                      onChangeGenSpeed={simState.setSimGenSpeed}
                      simEnergySource={simState.simEnergySource}
                      onChangeEnergySource={simState.setSimEnergySource}
                    />
                  </div>

                  <div className="mt-4">
                    <h3 className="text-sm font-bold text-amber-300">Tantangan Konsep</h3>
                    <p className="mt-1 text-sm text-sky-100/90">{activeMission.question.prompt}</p>
                    <div className="mt-2.5 flex flex-col gap-2">
                      {activeMission.question.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedOpt(idx)}
                          className={`rounded-lg border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors ${
                            selectedOpt === idx
                              ? 'border-amber-400 bg-amber-500/20 text-white font-semibold'
                              : 'border-sky-400/25 bg-[#0c2742] text-sky-100 hover:border-sky-400'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}. {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <h3 className="text-sm font-bold text-amber-300">Tantangan Perhitungan</h3>
                    <p className="mt-1 text-sm text-sky-100/90">{activeMission.calc.prompt}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="number"
                        step="any"
                        value={calcInput}
                        onChange={(e) => setCalcInput(e.target.value)}
                        placeholder="Jawaban angka..."
                        className="font-mono-tabular w-44 rounded-lg border border-sky-400/50 bg-[#051627] px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-sky-300 focus:outline-none"
                      />
                      <span className="text-xs font-semibold text-sky-300">
                        ({activeMission.calc.unit})
                      </span>
                    </div>
                  </div>

                  {feedback && (
                    <div
                      className={`mt-4 rounded-xl border p-3.5 text-xs sm:text-sm leading-relaxed ${
                        feedback.ok
                          ? 'border-emerald-400/60 bg-emerald-950/40 text-emerald-100'
                          : 'border-rose-400/60 bg-rose-950/40 text-rose-100'
                      }`}
                    >
                      {feedback.html.split('\n').map((line, i) => (
                        <p key={i} className={i > 0 ? 'mt-1' : 'font-bold'}>
                          {line}
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={onCloseModal}
                      className="rounded-lg border border-sky-400/30 bg-[#0d2a47] px-4 py-2 text-sm font-semibold text-sky-100 hover:bg-[#13385e] whitespace-nowrap"
                    >
                      Tutup
                    </button>
                    {missionSolvedNow ? (
                      <button
                        type="button"
                        onClick={() => {
                          onCloseModal();
                          if (
                            completedMissions.length === MISSIONS.length &&
                            !finalChallengeDone
                          ) {
                            onOpenModal('final');
                          }
                        }}
                        className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-500 whitespace-nowrap"
                      >
                        Lanjutkan Petualangan
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const numVal = parseFloat(calcInput);
                          if (selectedOpt === null || Number.isNaN(numVal)) {
                            setFeedback({
                              ok: false,
                              html: 'Silakan pilih salah satu opsi konsep (A–D) dan masukkan jawaban perhitungan terlebih dahulu.',
                            });
                            return;
                          }
                          const conceptOk = selectedOpt === activeMission.question.correct;
                          const calcOk =
                            Math.abs(numVal - activeMission.calc.answer) <=
                            activeMission.calc.tolerance;
                          const res = onCompleteMissionAttempt(activeMission, conceptOk, calcOk);
                          if (conceptOk && calcOk) {
                            setMissionSolvedNow(true);
                            setFeedback({
                              ok: true,
                              html: `Hebat! Misi Selesai (+${res.pointsDelta} poin) · Artefak diperoleh: ${activeMission.artefact}\n• Konsep: ${activeMission.question.explainOk}\n• Perhitungan: ${activeMission.calc.explainOk}`,
                            });
                          } else {
                            setFeedback({
                              ok: false,
                              html: `Belum tepat, coba periksa kembali:\n• Konsep: ${
                                conceptOk ? 'Sudah tepat!' : activeMission.question.explainErr
                              }\n• Perhitungan: ${
                                calcOk ? 'Sudah tepat!' : activeMission.calc.explainErr
                              }`,
                            });
                          }
                        }}
                        className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-500 whitespace-nowrap"
                      >
                        Periksa Jawaban & Selesaikan Misi
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {modalKind === 'final' && (
          <div>
            <p className="text-xs font-semibold text-amber-300">
              Tantangan Akhir Penyelamat Nusantara
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              Uji Integrasi Listrik, Magnet & Energi Bersih
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-sky-100/85">
              Seluruh 5 misi telah tuntas! Jawab tantangan integratif berikut untuk membuka{' '}
              <strong>Peti Harta Karun Masa Depan Indonesia</strong>.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-sky-100">
              <strong>Situasi:</strong> Sebuah desa pesisir yang juga memiliki area pengelolaan
              sampah ingin membangun sistem lampu hemat energi dan memilah limbah besi. Jika tegangan
              baterai 12 V dan hambatan total beban 6 Ω, berapakah kuat arus listrik (I) dalam Ampere?
              (Tulis angka saja)
            </p>
            <div className="mt-3 flex items-center gap-2">
              <input
                type="number"
                step="any"
                value={finalInput}
                onChange={(e) => setFinalInput(e.target.value)}
                placeholder="Angka (A)..."
                className="font-mono-tabular w-44 rounded-lg border border-sky-400/50 bg-[#051627] px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-sky-300 focus:outline-none"
              />
              <span className="text-xs font-semibold text-sky-300">(Ampere)</span>
            </div>

            {finalFeedback && (
              <div
                className={`mt-4 rounded-xl border p-3.5 text-sm ${
                  finalFeedback.ok
                    ? 'border-emerald-400/60 bg-emerald-950/40 text-emerald-100'
                    : 'border-rose-400/60 bg-rose-950/40 text-rose-100'
                }`}
              >
                {finalFeedback.text}
              </div>
            )}

            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={onCloseModal}
                className="rounded-lg border border-sky-400/30 bg-[#0d2a47] px-4 py-2 text-sm font-semibold text-sky-100 hover:bg-[#13385e]"
              >
                Nanti Saja
              </button>
              {finalChallengeDone ? (
                <button
                  type="button"
                  onClick={() => onOpenModal('chest')}
                  className="rounded-lg bg-amber-500 px-5 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400"
                >
                  Buka Peti Harta Karun
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const val = parseFloat(finalInput);
                    const ok = !Number.isNaN(val) && Math.abs(val - 2) <= 0.01;
                    onCompleteFinalChallenge(ok);
                    if (ok) {
                      setFinalFeedback({
                        ok: true,
                        text: 'Tantangan Akhir Tuntas (+150 poin)! Menurut Hukum Ohm (I = V / R), 12 V / 6 Ω = 2 Ampere. Peti Harta Karun kini dapat dibuka!',
                      });
                    } else {
                      setFinalFeedback({
                        ok: false,
                        text: 'Gunakan Hukum Ohm: I = V / R dengan V = 12 V dan R = 6 Ω.',
                      });
                    }
                  }}
                  className="rounded-lg bg-amber-500 px-5 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400"
                >
                  Selesaikan Tantangan Akhir
                </button>
              )}
            </div>
          </div>
        )}

        {modalKind === 'chest' && (
          <div>
            {completedMissions.length < MISSIONS.length ? (
              <div>
                <p className="text-xs font-semibold text-amber-300">Peti Harta Karun Terkunci</p>
                <h2 className="mt-1 text-xl font-bold text-white">
                  Selesaikan Seluruh Misi Terlebih Dahulu
                </h2>
                <p className="mt-2 text-sm text-sky-100/85">
                  Kamu baru menyelesaikan{' '}
                  <strong>
                    {completedMissions.length} dari {MISSIONS.length}
                  </strong>{' '}
                  misi. Kumpulkan semua artefak terlebih dahulu agar Peti Harta Karun dapat terbuka.
                </p>
                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onOpenModal('map')}
                    className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-bold text-white hover:bg-sky-500"
                  >
                    Lihat Peta Misi
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-xs font-semibold text-emerald-300">
                  Harta Karun Masa Depan Indonesia Terbuka
                </p>
                <h2 className="mt-1 text-xl font-bold text-white">
                  Warisan Sains & Energi Bersih Nusantara
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-sky-100/85">
                  Selamat, <strong>{identity.nama || 'Penjelamat Lingkungan'}</strong>! Kamu telah
                  menyelesaikan seluruh misi dan menyatukan pemahaman listrik, kemagnetan, serta
                  energi alternatif untuk masa depan Indonesia yang bersih.
                </p>

                <div className="mt-4 rounded-xl border border-emerald-400/30 bg-[#051627] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sky-200/80">
                    <span>
                      Nama: <strong className="text-white">{identity.nama || '-'}</strong> · Kelas:{' '}
                      <strong className="text-white">{identity.kelas || '-'}</strong> · No. Presensi:{' '}
                      <strong className="font-mono-tabular text-white">
                        {identity.presensi || '-'}
                      </strong>
                    </span>
                    <span className="font-bold text-emerald-300">
                      {getPredicate(score, completedMissions.length)}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div>
                      <div className="text-xs text-sky-300/80">Skor Total</div>
                      <div className="font-mono-tabular text-lg font-bold text-amber-300">
                        {score} poin
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-sky-300/80">Misi Tuntas</div>
                      <div className="font-mono-tabular text-lg font-bold text-white">
                        {completedMissions.length}/{MISSIONS.length}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-sky-300/80">Ketepatan Soal</div>
                      <div className="font-mono-tabular text-lg font-bold text-emerald-300">
                        {accuracyPct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-sky-300/80">Artefak</div>
                      <div className="font-mono-tabular text-lg font-bold text-sky-200">
                        {artefacts.length}/{MISSIONS.length}
                      </div>
                    </div>
                  </div>
                </div>

                <h3 className="mt-4 text-sm font-bold text-amber-300">
                  Artefak Pengetahuan Terkumpul
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-sky-100">
                  {MISSIONS.map((m) => {
                    const has = artefacts.includes(m.artefact);
                    return (
                      <li key={m.id} className={has ? 'text-amber-200 font-medium' : 'text-slate-400'}>
                        {has ? '★ ' : '○ '}
                        {m.code}: {m.artefact}
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-6 flex flex-wrap justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={onCloseModal}
                    className="rounded-lg border border-sky-400/30 bg-[#0d2a47] px-4 py-2 text-sm font-semibold text-sky-100 hover:bg-[#13385e]"
                  >
                    Kembali ke Dunia 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenModal('eval')}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-500"
                  >
                    Lihat Pencapaian Hasil Keseluruhan
                  </button>
                  <button
                    type="button"
                    onClick={onReturnToStartAndReset}
                    className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400"
                  >
                    Kembali ke Awal (Reset Hasil)
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {modalKind === 'eval' && (
          <div>
            <p className="text-xs font-semibold text-sky-300">
              {allDone ? 'Pencapaian Hasil Keseluruhan Misi' : 'Evaluasi & Progres Petualangan'}
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              {allDone
                ? 'Laporan Akhir Penyelamatan Masa Depan Indonesia'
                : 'Rekapitulasi Hasil Petualangan'}
            </h2>

            {/* Identitas Peserta Didik */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-400/20 bg-[#051627] px-4 py-3 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sky-100">
                <span>
                  Nama: <strong className="text-white">{identity.nama || '-'}</strong>
                </span>
                <span aria-hidden="true" className="text-sky-400/40">
                  ·
                </span>
                <span>
                  Kelas: <strong className="text-white">{identity.kelas || '-'}</strong>
                </span>
                <span aria-hidden="true" className="text-sky-400/40">
                  ·
                </span>
                <span>
                  No. Presensi:{' '}
                  <strong className="font-mono-tabular text-white">
                    {identity.presensi || '-'}
                  </strong>
                </span>
              </div>
              <span className="font-bold text-emerald-300">
                Predikat: {getPredicate(score, completedMissions.length)}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-sky-400/20 bg-[#051627] p-4 sm:grid-cols-4">
              <div>
                <div className="text-xs text-sky-300/80">Skor Pengetahuan</div>
                <div className="font-mono-tabular mt-0.5 text-lg font-bold text-amber-300">
                  {score} poin
                </div>
              </div>
              <div>
                <div className="text-xs text-sky-300/80">Misi Selesai</div>
                <div className="font-mono-tabular mt-0.5 text-lg font-bold text-white">
                  {completedMissions.length}/{MISSIONS.length}
                </div>
              </div>
              <div>
                <div className="text-xs text-sky-300/80">Jawaban Benar</div>
                <div className="font-mono-tabular mt-0.5 text-lg font-bold text-emerald-300">
                  {answeredCorrect}/{totalQuestions} ({accuracyPct}%)
                </div>
              </div>
              <div>
                <div className="text-xs text-sky-300/80">Artefak</div>
                <div className="font-mono-tabular mt-0.5 text-lg font-bold text-sky-200">
                  {artefacts.length}/{MISSIONS.length}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <h3 className="text-sm font-bold text-amber-300">
                Rincian Pencapaian Tiap Misi & Tantangan
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs sm:text-sm">
                {MISSIONS.map((m) => {
                  const done = completedMissions.includes(m.id);
                  return (
                    <li
                      key={m.id}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
                        done
                          ? 'border-emerald-500/35 bg-emerald-950/25 text-emerald-100'
                          : 'border-slate-700/60 bg-[#091c30] text-slate-400'
                      }`}
                    >
                      <span>
                        {done ? '✓ ' : '○ '}
                        <strong>{m.code}:</strong> {m.title}
                      </span>
                      <span className="font-semibold whitespace-nowrap ml-2">
                        {done ? 'Tuntas' : 'Belum'}
                      </span>
                    </li>
                  );
                })}
                <li
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
                    finalChallengeDone
                      ? 'border-emerald-500/35 bg-emerald-950/25 text-emerald-100'
                      : 'border-slate-700/60 bg-[#091c30] text-slate-400'
                  }`}
                >
                  <span>
                    {finalChallengeDone ? '✓ ' : '○ '}
                    <strong>Tantangan Akhir & Peti Harta Karun:</strong>{' '}
                    {chestOpened ? 'Terbuka & Selesai' : finalChallengeDone ? 'Siap Dibuka' : 'Belum'}
                  </span>
                  <span className="font-semibold whitespace-nowrap ml-2">
                    {finalChallengeDone ? 'Tuntas' : 'Belum'}
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-4">
              <h3 className="text-sm font-bold text-amber-300">
                Refleksi Pembelajaran & Aksi Nyata
              </h3>
              <ol className="mt-1.5 list-decimal pl-5 space-y-1 text-sm text-sky-100/85">
                <li>
                  Bagaimana kamu membedakan arah arus listrik konvensional, rangkaian seri/paralel,
                  serta peran generator dan energi terbarukan di sekitarmu?
                </li>
                <li>
                  Langkah hemat energi apa yang akan kamu lakukan hari ini (misalnya mematikan
                  lampu/kipas saat keluar ruangan, mencabut pengisi daya setelah penuh, dan memilah
                  sampah)?
                </li>
              </ol>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={onCloseModal}
                className="rounded-lg border border-sky-400/30 bg-[#0d2a47] px-4 py-2 text-sm font-semibold text-sky-100 hover:bg-[#13385e]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={onReturnToStartAndReset}
                className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400"
              >
                Kembali ke Awal (Reset Hasil)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
