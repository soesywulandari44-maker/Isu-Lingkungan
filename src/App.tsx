import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Lock,
  Map as MapIcon,
  Pause,
  Play,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Modals, type ModalKind, type StudentIdentity } from './components/Modals';
import { NusantaraWorld, type NearestTarget } from './components/NusantaraWorld';
import { MISSIONS, type MissionData } from './data/missions';
import { useBacksound } from './hooks/useBacksound';

const STORAGE_KEY = 'mpi_ipa9_bab5_progress_v1';

interface SavedProgress {
  identity: StudentIdentity;
  score: number;
  completedMissions: number[];
  artefacts: string[];
  answeredCorrect: number;
  totalQuestions: number;
  finalChallengeDone: boolean;
  chestOpened: boolean;
}

function loadSavedProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedProgress>;
      return {
        identity: {
          nama: typeof parsed.identity?.nama === 'string' ? parsed.identity.nama : '',
          kelas: typeof parsed.identity?.kelas === 'string' ? parsed.identity.kelas : '',
          presensi: typeof parsed.identity?.presensi === 'string' ? parsed.identity.presensi : '',
        },
        score: typeof parsed.score === 'number' ? parsed.score : 0,
        completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
        artefacts: Array.isArray(parsed.artefacts) ? parsed.artefacts : [],
        answeredCorrect: typeof parsed.answeredCorrect === 'number' ? parsed.answeredCorrect : 0,
        totalQuestions: typeof parsed.totalQuestions === 'number' ? parsed.totalQuestions : 0,
        finalChallengeDone: Boolean(parsed.finalChallengeDone),
        chestOpened: Boolean(parsed.chestOpened),
      };
    }
  } catch {
    // Ignore storage errors
  }
  return {
    identity: { nama: '', kelas: '', presensi: '' },
    score: 0,
    completedMissions: [],
    artefacts: [],
    answeredCorrect: 0,
    totalQuestions: 0,
    finalChallengeDone: false,
    chestOpened: false,
  };
}

export default function App() {
  const initial = useRef<SavedProgress>(loadSavedProgress());

  const [started, setStarted] = useState(false);
  const [modalKind, setModalKind] = useState<ModalKind>('intro');
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const [identity, setIdentity] = useState<StudentIdentity>(initial.current.identity);
  const [score, setScore] = useState(initial.current.score);
  const [completedMissions, setCompletedMissions] = useState<number[]>(
    initial.current.completedMissions
  );
  const [artefacts, setArtefacts] = useState<string[]>(initial.current.artefacts);
  const [answeredCorrect, setAnsweredCorrect] = useState(initial.current.answeredCorrect);
  const [totalQuestions, setTotalQuestions] = useState(initial.current.totalQuestions);
  const [finalChallengeDone, setFinalChallengeDone] = useState(
    initial.current.finalChallengeDone
  );
  const [chestOpened, setChestOpened] = useState(initial.current.chestOpened);

  const [zoneName, setZoneName] = useState('Pesisir Nusantara');
  const [nearestTarget, setNearestTarget] = useState<NearestTarget | null>(null);
  const [activeMission, setActiveMission] = useState<MissionData | null>(null);
  const [teleportTarget, setTeleportTarget] = useState<{
    x: number;
    z: number;
    nonce: number;
  } | null>(null);

  // Physics simulator persistent UI parameters
  const [simDistance, setSimDistance] = useState(2);
  const [simCircuitMode, setSimCircuitMode] = useState<'paralel' | 'seri'>('paralel');
  const [simMagnetType, setSimMagnetType] = useState<'batang' | 'u' | 'solenoid'>('solenoid');
  const [simGenSpeed, setSimGenSpeed] = useState(2);
  const [simEnergySource, setSimEnergySource] = useState<'surya' | 'angin' | 'nuklir'>('surya');

  // Touch joystick & jump refs
  const joyVecRef = useRef<{ x: number; z: number }>({ x: 0, z: 0 });
  const touchJumpRef = useRef<boolean>(false);
  const joyZoneRef = useRef<HTMLDivElement | null>(null);
  const joyKnobRef = useRef<HTMLDivElement | null>(null);
  const joyActiveRef = useRef(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const backsound = useBacksound();

  // Persist progress to localStorage
  useEffect(() => {
    try {
      const payload: SavedProgress = {
        identity,
        score,
        completedMissions,
        artefacts,
        answeredCorrect,
        totalQuestions,
        finalChallengeDone,
        chestOpened,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    identity,
    score,
    completedMissions,
    artefacts,
    answeredCorrect,
    totalQuestions,
    finalChallengeDone,
    chestOpened,
  ]);

  useEffect(() => {
    const checkTouch = () => {
      setIsTouchDevice(window.innerWidth <= 768 || 'ontouchstart' in window);
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  // Keyboard shortcut 'H' to toggle dock visibility
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyH' && started && modalKind === null) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, modalKind]);

  const handleOpenMission = useCallback((id: number) => {
    const found = MISSIONS.find((m) => m.id === id);
    if (!found) return;
    setActiveMission(found);
    setModalKind('mission');
  }, []);

  const handleOpenChest = useCallback(() => {
    if (completedMissions.length < MISSIONS.length) {
      setModalKind('chest');
      return;
    }
    if (!finalChallengeDone) {
      setModalKind('final');
      return;
    }
    if (!chestOpened) {
      setChestOpened(true);
      setScore((s) => s + 100);
    }
    setModalKind('chest');
  }, [completedMissions.length, finalChallengeDone, chestOpened]);

  const handleTriggerNearest = useCallback(() => {
    if (!nearestTarget) {
      setModalKind('map');
      return;
    }
    if (nearestTarget.type === 'mission' && typeof nearestTarget.id === 'number') {
      handleOpenMission(nearestTarget.id);
    } else if (nearestTarget.type === 'chest') {
      handleOpenChest();
    }
  }, [nearestTarget, handleOpenMission, handleOpenChest]);

  const handleStartAdventure = useCallback(
    (studentIdentity: StudentIdentity) => {
      setIdentity(studentIdentity);
      setStarted(true);
      setModalKind('map');
      void backsound.startBacksound();
    },
    [backsound]
  );

  const handleTeleportToMission = useCallback((id: number) => {
    const found = MISSIONS.find((m) => m.id === id);
    if (!found) return;
    setTeleportTarget({ x: found.pos.x, z: found.pos.z + 2.8, nonce: Date.now() });
    setModalKind(null);
  }, []);

  const handleCompleteMissionAttempt = useCallback(
    (mission: MissionData, conceptOk: boolean, calcOk: boolean) => {
      setTotalQuestions((t) => t + 2);
      setAnsweredCorrect((a) => a + (conceptOk ? 1 : 0) + (calcOk ? 1 : 0));

      if (conceptOk && calcOk) {
        const firstTime = !completedMissions.includes(mission.id);
        const pointsDelta = firstTime ? 100 : 20;
        if (firstTime) {
          setCompletedMissions((prev) => [...prev, mission.id]);
        }
        setArtefacts((prev) =>
          prev.includes(mission.artefact) ? prev : [...prev, mission.artefact]
        );
        setScore((s) => s + pointsDelta);
        return { firstTime, pointsDelta };
      } else {
        setScore((s) => Math.max(0, s - 5));
        return { firstTime: false, pointsDelta: -5 };
      }
    },
    [completedMissions]
  );

  const handleCompleteFinalChallenge = useCallback(
    (isCorrect: boolean) => {
      setTotalQuestions((t) => t + 1);
      if (isCorrect) {
        setAnsweredCorrect((a) => a + 1);
        if (!finalChallengeDone) {
          setFinalChallengeDone(true);
          setScore((s) => s + 150);
        }
      }
    },
    [finalChallengeDone]
  );

  const handleReturnToStartAndReset = useCallback(() => {
    setIdentity({ nama: '', kelas: '', presensi: '' });
    setScore(0);
    setCompletedMissions([]);
    setArtefacts([]);
    setAnsweredCorrect(0);
    setTotalQuestions(0);
    setFinalChallengeDone(false);
    setChestOpened(false);
    setSimDistance(2);
    setSimCircuitMode('paralel');
    setSimMagnetType('solenoid');
    setSimGenSpeed(2);
    setSimEnergySource('surya');
    setActiveMission(null);
    setTeleportTarget({ x: 0, z: 18, nonce: Date.now() });
    setStarted(false);
    setModalKind('intro');
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Touch joystick handlers
  const updateJoystick = (clientX: number, clientY: number) => {
    const zone = joyZoneRef.current;
    const knob = joyKnobRef.current;
    if (!zone || !knob) return;
    const rect = zone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const maxR = 38;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    joyVecRef.current = { x: dx / maxR, z: dy / maxR };
  };

  const allMissionsDone = completedMissions.length === MISSIONS.length;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#061829]">
      {/* Isolated 3D WebGL Canvas */}
      <NusantaraWorld
        started={started}
        isModalOpen={modalKind !== null}
        completedMissions={completedMissions}
        chestOpened={chestOpened}
        teleportTarget={teleportTarget}
        joyVecRef={joyVecRef}
        touchJumpRef={touchJumpRef}
        onZoneChange={setZoneName}
        onNearestChange={setNearestTarget}
        onOpenMission={handleOpenMission}
        onOpenChest={handleOpenChest}
        onTriggerNearest={handleTriggerNearest}
      />

      {/* Top Compact Status Strip (clean unboxed typography with · separators, no pill clutter) */}
      {started && (
        <header className="pointer-events-none fixed top-3 left-3 right-3 z-10 flex justify-center">
          <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-x-5 gap-y-1 rounded-xl border border-sky-400/25 bg-[#071c30]/92 px-4 py-2 text-xs sm:text-sm shadow-lg max-w-5xl w-full">
            <div className="flex flex-wrap items-center gap-2 truncate max-w-[340px] sm:max-w-none">
              <span className="font-bold text-white">{zoneName}</span>
              {identity.nama && (
                <>
                  <span aria-hidden="true" className="text-sky-400/40">
                    ·
                  </span>
                  <span className="text-xs text-sky-200/85 truncate">
                    {identity.nama} ({identity.kelas} · No. {identity.presensi})
                  </span>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono-tabular text-sky-100/90">
              <span>
                Skor <strong className="text-amber-300">{score}</strong>
              </span>
              <span aria-hidden="true" className="text-sky-400/40">
                ·
              </span>
              <span>
                Misi{' '}
                <strong className="text-emerald-300">
                  {completedMissions.length}/{MISSIONS.length}
                </strong>
              </span>
              <span aria-hidden="true" className="text-sky-400/40">
                ·
              </span>
              <span>
                Artefak{' '}
                <strong className="text-sky-300">
                  {artefacts.length}/{MISSIONS.length}
                </strong>
              </span>
            </div>
          </div>
        </header>
      )}

      {/* Proximity Action Prompt */}
      {started && modalKind === null && nearestTarget && (
        <button
          type="button"
          onClick={handleTriggerNearest}
          className="fixed bottom-24 left-1/2 z-15 -translate-x-1/2 rounded-xl border border-sky-300/70 bg-[#071f36]/95 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xl hover:bg-[#0c2d4d] transition-colors whitespace-nowrap"
        >
          {nearestTarget.label}
        </button>
      )}

      {/* Touch Controls for Mobile / Tablet */}
      {started && isTouchDevice && modalKind === null && (
        <div className="pointer-events-none fixed inset-0 z-10">
          <div
            ref={joyZoneRef}
            onPointerDown={(e) => {
              joyActiveRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateJoystick(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (joyActiveRef.current) updateJoystick(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              joyActiveRef.current = false;
              joyVecRef.current = { x: 0, z: 0 };
              if (joyKnobRef.current) {
                joyKnobRef.current.style.transform = 'translate(0px, 0px)';
              }
            }}
            className="pointer-events-auto fixed bottom-24 left-5 h-28 w-28 touch-none rounded-full border-2 border-sky-300/45 bg-[#071c30]/80"
          >
            <div
              ref={joyKnobRef}
              className="pointer-events-none absolute top-1/2 left-1/2 -mt-5 -ml-5 h-10 w-10 rounded-full border-2 border-white bg-sky-400/80"
            />
          </div>

          <div className="pointer-events-auto fixed bottom-24 right-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleTriggerNearest}
              className="h-14 w-14 rounded-full border-2 border-white/60 bg-emerald-600/90 text-xs font-bold text-white shadow-lg"
            >
              Aksi
            </button>
            <button
              type="button"
              onPointerDown={() => {
                touchJumpRef.current = true;
              }}
              onPointerUp={() => {
                touchJumpRef.current = false;
              }}
              onPointerCancel={() => {
                touchJumpRef.current = false;
              }}
              className="h-14 w-14 rounded-full border-2 border-white/60 bg-[#082038]/90 text-xs font-bold text-white shadow-lg"
            >
              Naik
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      {started && (
        <div
          className={`fixed bottom-3 left-1/2 z-20 -translate-x-1/2 transition-transform duration-200 ${
            dockCollapsed ? 'translate-y-[calc(100%-26px)]' : 'translate-y-0'
          }`}
        >
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => setDockCollapsed((c) => !c)}
              className="flex items-center gap-1 rounded-t-lg border border-b-0 border-sky-400/25 bg-[#071c30]/95 px-3 py-1 text-[11px] font-semibold text-sky-200 hover:text-white whitespace-nowrap"
            >
              {dockCollapsed ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              {dockCollapsed ? 'Tampilkan Kontrol' : 'Sembunyikan Kontrol'}
            </button>

            <nav className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-sky-400/25 bg-[#071c30]/95 px-3 py-2 shadow-2xl max-w-[95vw]">
              <button
                type="button"
                onClick={() => setModalKind('map')}
                className="flex items-center gap-1.5 rounded-lg bg-[#0d2b47] px-3 py-1.5 text-xs font-semibold text-sky-100 hover:bg-[#133b61] transition-colors whitespace-nowrap"
              >
                <MapIcon size={14} />
                Peta Misi
              </button>

              <button
                type="button"
                onClick={() => setModalKind('guide')}
                className="flex items-center gap-1.5 rounded-lg bg-[#0d2b47] px-3 py-1.5 text-xs font-semibold text-sky-100 hover:bg-[#133b61] transition-colors whitespace-nowrap"
              >
                <HelpCircle size={14} />
                Kontrol
              </button>

              <button
                type="button"
                disabled={!allMissionsDone}
                onClick={handleOpenChest}
                className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-45 transition-colors whitespace-nowrap"
              >
                {allMissionsDone ? <Unlock size={14} /> : <Lock size={14} />}
                {chestOpened ? 'Harta Terbuka' : allMissionsDone ? 'Buka Peti' : 'Peti Terkunci'}
              </button>

              <button
                type="button"
                onClick={() => setModalKind('eval')}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 transition-colors whitespace-nowrap"
              >
                <Award size={14} />
                Evaluasi
              </button>

              {/* Backsound Audio Controls */}
              <div className="flex items-center gap-1.5 border-l border-sky-400/20 pl-2 ml-0.5">
                <button
                  type="button"
                  onClick={() => void backsound.togglePlay()}
                  title={backsound.isPlaying ? 'Jeda Backsound' : 'Putar Backsound'}
                  className="flex items-center gap-1 rounded-lg bg-[#0d2b47] px-2.5 py-1.5 text-xs font-semibold text-sky-100 hover:bg-[#133b61] whitespace-nowrap"
                >
                  {backsound.isPlaying ? <Pause size={13} /> : <Play size={13} />}
                  <span>Backsound</span>
                </button>
                <button
                  type="button"
                  onClick={backsound.toggleMute}
                  title={backsound.isMuted ? 'Bunyikan Musik' : 'Bisukan Musik'}
                  className="rounded-lg bg-[#0d2b47] p-1.5 text-sky-100 hover:bg-[#133b61]"
                >
                  {backsound.isMuted || backsound.volume === 0 ? (
                    <VolumeX size={14} />
                  ) : (
                    <Volume2 size={14} />
                  )}
                </button>
                <input
                  type="range"
                  aria-label="Volume Backsound"
                  min={0}
                  max={1}
                  step={0.05}
                  value={backsound.isMuted ? 0 : backsound.volume}
                  onChange={(e) => backsound.setVolume(Number(e.target.value))}
                  className="mpi-range hidden w-16 sm:block"
                />
              </div>
            </nav>
          </div>
        </div>
      )}

      {/* Modals */}
      <Modals
        modalKind={modalKind}
        started={started}
        identity={identity}
        score={score}
        completedMissions={completedMissions}
        artefacts={artefacts}
        answeredCorrect={answeredCorrect}
        totalQuestions={totalQuestions}
        finalChallengeDone={finalChallengeDone}
        chestOpened={chestOpened}
        activeMission={activeMission}
        simState={{
          simDistance,
          setSimDistance,
          simCircuitMode,
          setSimCircuitMode,
          simMagnetType,
          setSimMagnetType,
          simGenSpeed,
          setSimGenSpeed,
          simEnergySource,
          setSimEnergySource,
        }}
        onStartAdventure={handleStartAdventure}
        onOpenModal={(kind) => {
          if (kind === 'chest') {
            handleOpenChest();
          } else {
            setModalKind(kind);
          }
        }}
        onCloseModal={() => setModalKind(null)}
        onTeleportToMission={handleTeleportToMission}
        onOpenMission={handleOpenMission}
        onCompleteMissionAttempt={handleCompleteMissionAttempt}
        onCompleteFinalChallenge={handleCompleteFinalChallenge}
        onReturnToStartAndReset={handleReturnToStartAndReset}
      />
    </div>
  );
}
