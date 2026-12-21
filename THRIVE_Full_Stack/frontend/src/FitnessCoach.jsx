import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Volume2,
  VolumeX,
  Zap,
  Check,
  Target,
  Flame,
  Sparkles,
} from 'lucide-react';
import './FitnessCoach.css';

const EXERCISES = [
  {
    id: 'sprint-start',
    name: 'Sprint Start Drive',
    category: 'Warm-Up',
    difficulty: 'Explosive',
    image: '/fitness-coach/sprint-start.webp',
    motionClass: 'tc-motion-sprint',
    durationSec: 30,
    baseRepMs: 1400,
    targetReps: 12,
    caloriesPerMin: 11,
    bpm: 138,
    muscles: ['Quads', 'Glutes', 'Calves', 'Core'],
    cue: 'Load your front knee, keep your spine neutral, and stay coiled like a spring ready to explode forward.',
    phases: ['LOAD', 'DRIVE'],
    tips: [
      'Fingertips lightly pressed on the floor, shoulders stacked over hands.',
      'Eyes focused just ahead of your lead sneaker.',
      'Keep your back heel high and hips slightly elevated.',
    ],
  },
  {
    id: 'high-knees',
    name: 'High Knees Sprint',
    category: 'Cardio',
    difficulty: 'High Intensity',
    image: '/fitness-coach/high-knees-a.jpg',
    frames: ['/fitness-coach/high-knees-a.jpg', '/fitness-coach/high-knees-b.jpg'],
    motionClass: 'tc-motion-high-knees',
    durationSec: 30,
    baseRepMs: 900,
    targetReps: 30,
    caloriesPerMin: 13.5,
    bpm: 162,
    muscles: ['Hip Flexors', 'Calves', 'Core', 'Cardio'],
    cue: 'Drive each knee past hip height at sprint speed while pumping bent arms fast to keep your heart rate soaring.',
    phases: ['LEFT DRIVE', 'RIGHT DRIVE'],
    tips: [
      'Stay tall through your torso — never lean backward.',
      'Use quick forefoot rebounds off the floor.',
      'Pump elbows from cheek to hip for maximum momentum.',
    ],
  },
  {
    id: 'jumping-jacks',
    name: 'Jumping Jacks',
    category: 'Cardio',
    difficulty: 'All Levels',
    image: '/fitness-coach/jumping-jack.jpg',
    motionClass: 'tc-motion-jack',
    durationSec: 35,
    baseRepMs: 1100,
    targetReps: 25,
    caloriesPerMin: 12,
    bpm: 152,
    muscles: ['Full Body', 'Shoulders', 'Calves'],
    cue: 'Stay light on the balls of your feet, snap arms overhead in full extension, and keep a crisp athletic rhythm.',
    phases: ['JUMP OUT', 'SNAP IN'],
    tips: [
      'Land softly with a slight bend in your knees.',
      'Reach arms high above your head without shrugging shoulders.',
      'Maintain steady rhythmic breathing throughout.',
    ],
  },
  {
    id: 'shoulder-press',
    name: 'Overhead Press',
    category: 'Strength',
    difficulty: 'Intermediate',
    image: '/fitness-coach/shoulder-press.jpg',
    motionClass: 'tc-motion-press',
    durationSec: 40,
    baseRepMs: 2200,
    targetReps: 12,
    caloriesPerMin: 8,
    bpm: 124,
    muscles: ['Deltoids', 'Triceps', 'Upper Core'],
    cue: 'Brace your ribs down and press both dumbbells cleanly overhead to full lockout without arching your lower back.',
    phases: ['RACK', 'PRESS HIGH'],
    tips: [
      'Keep wrists stacked straight above forearms.',
      'Lower under steady 2-second control to ear level.',
      'Plant feet hip-width apart for a rock-solid base.',
    ],
  },
  {
    id: 'plank',
    name: 'Forearm Plank Hold',
    category: 'Core',
    difficulty: 'Core Focus',
    image: '/fitness-coach/plank.jpg',
    motionClass: 'tc-motion-plank',
    durationSec: 45,
    baseRepMs: 2800,
    targetReps: 1,
    caloriesPerMin: 5.5,
    bpm: 112,
    muscles: ['Abs', 'Obliques', 'Lower Back', 'Shoulders'],
    cue: 'Lock your shoulders directly over elbows, pull your belly button inward, and breathe steadily through the hold.',
    phases: ['BRACE', 'BREATHE'],
    tips: [
      'Gaze softly at the floor just in front of your hands.',
      'Push forearms firmly into the ground to broaden upper back.',
      'Hold hips perfectly level with shoulders and ankles.',
    ],
    isHold: true,
  },
  {
    id: 'warrior-stretch',
    name: 'Warrior II Stretch',
    category: 'Flexibility',
    difficulty: 'Cooldown',
    image: '/fitness-coach/warrior-stretch.jpg',
    motionClass: 'tc-motion-stretch',
    durationSec: 40,
    baseRepMs: 3600,
    targetReps: 4,
    caloriesPerMin: 4,
    bpm: 94,
    muscles: ['Hips', 'Inner Thighs', 'Shoulders', 'Spine'],
    cue: 'Lengthen out across your fingertips, deepen into your front knee, and take slow restoring breaths to cool down.',
    phases: ['INHALE', 'DEEPEN'],
    tips: [
      'Stack your shoulders directly over your hips.',
      'Keep the outer edge of your back foot firmly grounded.',
      'Relax your jaw and soften your gaze over the front hand.',
    ],
    isHold: true,
  },
];

const CATEGORIES = ['All', 'Warm-Up', 'Cardio', 'Strength', 'Core', 'Flexibility'];

const PACE_OPTIONS = [
  { id: 'slow', label: 'Slow', multiplier: 1.35 },
  { id: 'normal', label: 'Normal', multiplier: 1.0 },
  { id: 'fast', label: 'HIIT', multiplier: 0.72 },
];

export default function FitnessCoach({ user, onCompleteWorkout }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeId, setActiveId] = useState(EXERCISES[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGuidedMode, setIsGuidedMode] = useState(false);
  const [isResting, setIsResting] = useState(false);
  const [restRemaining, setRestRemaining] = useState(0);
  const [paceId, setPaceId] = useState('normal');
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  const [elapsedSec, setElapsedSec] = useState(0);
  const [sessionSec, setSessionSec] = useState(0);
  const [repCount, setRepCount] = useState(0);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [totalReps, setTotalReps] = useState(0);
  const [totalCalories, setTotalCalories] = useState(0);
  const [completedIds, setCompletedIds] = useState([]);
  const [saving, setSaving] = useState(false);

  const speechRef = useRef(null);

  const goal = user?.fitness_goal || 'General fitness';
  const level = user?.activity_level || 'All levels';

  const filteredExercises = useMemo(() => {
    if (selectedCategory === 'All') return EXERCISES;
    return EXERCISES.filter((ex) => ex.category === selectedCategory);
  }, [selectedCategory]);

  const activeIndex = useMemo(() => {
    const idx = EXERCISES.findIndex((ex) => ex.id === activeId);
    return idx >= 0 ? idx : 0;
  }, [activeId]);

  const activeExercise = EXERCISES[activeIndex];
  const pace = PACE_OPTIONS.find((p) => p.id === paceId) || PACE_OPTIONS[1];
  const repDurationMs = Math.round(activeExercise.baseRepMs * pace.multiplier);

  const speakCue = useCallback(
    (text) => {
      if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 1.02;
        utter.pitch = 1.05;
        speechRef.current = utter;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore restricted speech synthesis errors
      }
    },
    [voiceEnabled]
  );

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const selectExercise = useCallback(
    (id, autoPlay = isPlaying) => {
      setActiveId(id);
      setElapsedSec(0);
      setRepCount(0);
      setPhaseIdx(0);
      setIsResting(false);
      setRestRemaining(0);
      if (autoPlay) {
        setIsPlaying(true);
        const ex = EXERCISES.find((item) => item.id === id);
        if (ex) speakCue(`Next exercise: ${ex.name}. ${ex.cue}`);
      }
    },
    [isPlaying, speakCue]
  );

  const handleNext = useCallback(
    (autoPlay = isPlaying) => {
      const nextIdx = (activeIndex + 1) % EXERCISES.length;
      selectExercise(EXERCISES[nextIdx].id, autoPlay);
    },
    [activeIndex, isPlaying, selectExercise]
  );

  const handlePrev = useCallback(() => {
    const prevIdx = (activeIndex - 1 + EXERCISES.length) % EXERCISES.length;
    selectExercise(EXERCISES[prevIdx].id, isPlaying);
  }, [activeIndex, isPlaying, selectExercise]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        speakCue(`${activeExercise.name}. Let's go! ${activeExercise.cue}`);
      } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  }, [activeExercise, speakCue]);

  const handleStartCircuit = useCallback(() => {
    setIsGuidedMode(true);
    setIsResting(false);
    setRestRemaining(0);
    setElapsedSec(0);
    setRepCount(0);
    setPhaseIdx(0);
    setIsPlaying(true);
    speakCue(`Starting full THRIVE circuit with ${activeExercise.name}. ${activeExercise.cue}`);
  }, [activeExercise, speakCue]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setIsGuidedMode(false);
    setIsResting(false);
    setRestRemaining(0);
    setElapsedSec(0);
    setSessionSec(0);
    setRepCount(0);
    setPhaseIdx(0);
    setTotalReps(0);
    setTotalCalories(0);
    setCompletedIds([]);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const handleSaveSession = useCallback(async () => {
    if (!onCompleteWorkout || saving) return;
    setSaving(true);
    try {
      const minutes = Math.max(1, Math.round(sessionSec / 60));
      await onCompleteWorkout({
        minutes,
        completedCount: completedIds.length,
        calories: Math.round(totalCalories),
      });
      handleReset();
    } finally {
      setSaving(false);
    }
  }, [onCompleteWorkout, saving, sessionSec, completedIds.length, totalCalories, handleReset]);

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setInterval(() => {
      setSessionSec((s) => s + 1);

      if (isResting) {
        setRestRemaining((prev) => {
          if (prev <= 1) {
            setIsResting(false);
            const nextIdx = (activeIndex + 1) % EXERCISES.length;
            setActiveId(EXERCISES[nextIdx].id);
            setElapsedSec(0);
            setRepCount(0);
            setPhaseIdx(0);
            speakCue(`Start ${EXERCISES[nextIdx].name}! ${EXERCISES[nextIdx].cue}`);
            return 0;
          }
          return prev - 1;
        });
        return;
      }

      setTotalCalories((c) => c + activeExercise.caloriesPerMin / 60);
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (next >= activeExercise.durationSec) {
          setCompletedIds((ids) =>
            ids.includes(activeExercise.id) ? ids : [...ids, activeExercise.id]
          );
          if (isGuidedMode) {
            const nextIdx = (activeIndex + 1) % EXERCISES.length;
            setIsResting(true);
            setRestRemaining(10);
            speakCue(`Great set! Rest for 10 seconds. Next up: ${EXERCISES[nextIdx].name}.`);
          } else {
            setIsPlaying(false);
            speakCue(`Set complete! Awesome work on ${activeExercise.name}.`);
          }
          return activeExercise.durationSec;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying, isResting, activeIndex, activeExercise, isGuidedMode, speakCue]);

  useEffect(() => {
    if (!isPlaying || isResting) return;

    const halfCycle = Math.max(300, Math.round(repDurationMs / 2));
    let toggle = false;

    const phaseTimer = setInterval(() => {
      toggle = !toggle;
      setPhaseIdx(toggle ? 1 : 0);
      if (!toggle && !activeExercise.isHold) {
        setRepCount((r) => r + 1);
        setTotalReps((tr) => tr + 1);
      }
    }, halfCycle);

    return () => clearInterval(phaseTimer);
  }, [isPlaying, isResting, repDurationMs, activeExercise.isHold]);

  const progressPct = Math.min(100, (elapsedSec / activeExercise.durationSec) * 100);
  const remainingSec = Math.max(0, activeExercise.durationSec - elapsedSec);
  const nextExercise = EXERCISES[(activeIndex + 1) % EXERCISES.length];

  return (
    <div className="thrive-coach-page">
      {/* Intro Header */}
      <section className="tc-intro">
        <div>
          <span className="eyebrow">YOUR AI FITNESS COACH</span>
          <h1>
            Move with your <em>THRIVE Coach.</em>
          </h1>
          <p className="muted">
            Pick any exercise or launch a guided circuit shaped around your goal: <b>{goal}</b>.
          </p>
        </div>
        <div className="tc-goal-pill">
          <Target size={15} /> {level} · {goal}
        </div>
      </section>

      {/* Filter Bar + Session Stats */}
      <div className="tc-toolbar">
        <div className="tc-filters" role="tablist" aria-label="Filter exercises">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              className={`tc-filter-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="tc-stats-strip">
          <div className="tc-stat-chip">
            <span>Done</span>
            <strong>
              {completedIds.length}/{EXERCISES.length}
            </strong>
          </div>
          <div className="tc-stat-chip">
            <span>Reps</span>
            <strong>{totalReps}</strong>
          </div>
          <div className="tc-stat-chip">
            <Flame size={13} color="#c38c70" />
            <strong>{Math.round(totalCalories)} kcal</strong>
          </div>
          <button type="button" className="tc-btn-ghost" onClick={handleReset}>
            <RotateCcw size={13} /> Reset
          </button>
        </div>
      </div>

      {/* Main Stage + Coach Telemetry */}
      <div className="tc-main-grid">
        <div className="tc-stage-card">
          <div
            className={`tc-viewport ${isPlaying && !isResting ? 'is-playing' : ''}`}
            style={{ '--rep-duration': `${repDurationMs}ms` }}
          >
            <div className={`tc-img-wrap ${activeExercise.motionClass}`}>
              {activeExercise.frames ? (
                activeExercise.frames.map((frameSrc, idx) => (
                  <img
                    key={frameSrc}
                    src={frameSrc}
                    alt={`THRIVE Coach performing ${activeExercise.name} — stride ${idx + 1}`}
                    className={`tc-coach-img tc-coach-frame ${
                      phaseIdx === idx ? 'is-visible' : 'is-hidden'
                    }`}
                  />
                ))
              ) : (
                <img
                  key={activeExercise.id}
                  src={activeExercise.image}
                  alt={`THRIVE Coach performing ${activeExercise.name}`}
                  className="tc-coach-img"
                />
              )}
            </div>

            <div className="tc-energy-ring" aria-hidden="true" />
            <div className="tc-vignette" aria-hidden="true" />

            <div className="tc-corner tl" aria-hidden="true" />
            <div className="tc-corner tr" aria-hidden="true" />
            <div className="tc-corner bl" aria-hidden="true" />
            <div className="tc-corner br" aria-hidden="true" />

            <div className="tc-stage-top">
              <div className="tc-live-badge">
                <span className="tc-live-dot" />
                <span>
                  {isResting
                    ? 'RECOVERY'
                    : isPlaying
                      ? isGuidedMode
                        ? 'GUIDED LIVE'
                        : 'LIVE DEMO'
                      : 'READY'}
                </span>
              </div>

              <div className={`tc-phase-badge ${isResting ? 'is-rest' : ''}`}>
                {isResting
                  ? 'REST'
                  : isPlaying
                    ? activeExercise.phases[phaseIdx]
                    : activeExercise.category}
              </div>
            </div>

            <div className="tc-stage-bottom">
              <div>
                <h2 className="tc-stage-title">{activeExercise.name}</h2>
                <p className="tc-stage-meta">
                  <span>{activeExercise.difficulty}</span>
                  <span>·</span>
                  <span>{remainingSec}s left</span>
                  <span>·</span>
                  <span>
                    {String(activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(EXERCISES.length).padStart(2, '0')}
                  </span>
                </p>
              </div>

              <div className="tc-rep-pill">
                <strong>{activeExercise.isHold ? `${elapsedSec}s` : repCount}</strong>
                <span>
                  {activeExercise.isHold ? 'HOLD TIME' : `TARGET ${activeExercise.targetReps}`}
                </span>
              </div>
            </div>

            {isResting && (
              <div className="tc-rest-overlay">
                <span>REST & BREATHE</span>
                <strong>{restRemaining}</strong>
                <p>Next up: {nextExercise.name}</p>
              </div>
            )}
          </div>

          <div className="tc-progress-track" aria-label="Exercise progress">
            <div className="tc-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="tc-controls-bar">
            <div className="tc-controls-group">
              <button
                type="button"
                className="tc-btn-ghost"
                onClick={handlePrev}
                aria-label="Previous exercise"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <button type="button" className="tc-btn-primary" onClick={handleTogglePlay}>
                {isPlaying ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}
                {isPlaying ? 'Pause Coach' : 'Make Her Do It'}
              </button>
              <button
                type="button"
                className="tc-btn-ghost"
                onClick={() => handleNext(isPlaying)}
                aria-label="Next exercise"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>

            <div className="tc-controls-group">
              <div className="tc-pace-group" role="group" aria-label="Workout pace">
                {PACE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`tc-pace-btn ${paceId === opt.id ? 'active' : ''}`}
                    onClick={() => setPaceId(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className={`tc-btn-ghost ${isGuidedMode && isPlaying ? 'active' : ''}`}
                onClick={handleStartCircuit}
              >
                <Zap size={13} /> Full Circuit
              </button>

              <button
                type="button"
                className={`tc-btn-ghost ${voiceEnabled ? 'active' : ''}`}
                onClick={() => setVoiceEnabled((v) => !v)}
                aria-pressed={voiceEnabled}
                title="Toggle voice coaching cues"
              >
                {voiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                {voiceEnabled ? 'Voice On' : 'Voice'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Telemetry Panel */}
        <aside className="tc-panel">
          <div className="tc-panel-top">
            <span className="tc-cat-badge">{activeExercise.category}</span>
            <span className="tc-diff-badge">✦ {activeExercise.difficulty}</span>
          </div>

          <h2>{activeExercise.name}</h2>

          <div className="tc-cue-box">
            <small>
              <Sparkles size={11} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              COACH CUE
            </small>
            <p>{activeExercise.cue}</p>
          </div>

          <ul className="tc-tips">
            {activeExercise.tips.map((tip) => (
              <li key={tip}>
                <span className="tc-tip-dot" aria-hidden="true">
                  <Check size={10} />
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>

          <div className="tc-metrics">
            <div className="tc-metric-box">
              <strong>{activeExercise.durationSec}s</strong>
              <span>Duration</span>
            </div>
            <div className="tc-metric-box">
              <strong>{activeExercise.isHold ? 'HOLD' : activeExercise.targetReps}</strong>
              <span>{activeExercise.isHold ? 'Isometric' : 'Target Reps'}</span>
            </div>
            <div className="tc-metric-box">
              <strong>~{activeExercise.caloriesPerMin}</strong>
              <span>kcal / min</span>
            </div>
          </div>

          <div className="tc-muscles" aria-label="Target muscle groups">
            {activeExercise.muscles.map((muscle) => (
              <span className="tc-muscle-chip" key={muscle}>
                {muscle}
              </span>
            ))}
          </div>

          <div className="tc-ecg-box">
            <svg className="tc-ecg-svg" viewBox="0 0 220 32" aria-hidden="true">
              <path
                className={`tc-ecg-path ${isPlaying && !isResting ? 'is-active' : ''}`}
                d="M0 16 L36 16 L46 10 L56 22 L66 4 L78 28 L88 16 L124 16 L134 10 L144 22 L154 4 L166 28 L176 16 L220 16"
              />
            </svg>
            <div className="tc-ecg-bpm">
              <strong>
                {isPlaying && !isResting
                  ? activeExercise.bpm
                  : Math.max(68, activeExercise.bpm - 38)}{' '}
                BPM
              </strong>
              <span>EST. HEART RATE</span>
            </div>
          </div>

          <button
            type="button"
            className="tc-save-btn"
            onClick={handleSaveSession}
            disabled={saving || (sessionSec === 0 && completedIds.length === 0)}
          >
            <Check size={14} />
            {saving
              ? 'Saving workout…'
              : `Log Workout (${Math.max(1, Math.round(sessionSec / 60))} min)`}
          </button>
        </aside>
      </div>

      {/* Exercise Selector Deck */}
      <div className="tc-deck-head">
        <h3>Choose an Exercise</h3>
        <span>{filteredExercises.length} moves available · Click any card to switch instantly</span>
      </div>

      <div className="tc-deck">
        {filteredExercises.map((exercise) => {
          const idx = EXERCISES.findIndex((item) => item.id === exercise.id);
          const isActive = exercise.id === activeExercise.id;
          const isDone = completedIds.includes(exercise.id);

          return (
            <button
              key={exercise.id}
              type="button"
              className={`tc-thumb-card ${isActive ? 'active' : ''}`}
              onClick={() => selectExercise(exercise.id, true)}
            >
              <div className="tc-thumb-media">
                <img src={exercise.image} alt={exercise.name} loading="lazy" />
                <span className="tc-thumb-num">{String(idx + 1).padStart(2, '0')}</span>
                {isDone && (
                  <span className="tc-thumb-done" aria-label="Completed">
                    <Check size={11} />
                  </span>
                )}
              </div>
              <div className="tc-thumb-body">
                <strong>{exercise.name}</strong>
                <span>
                  {exercise.category} · {exercise.durationSec}s
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
