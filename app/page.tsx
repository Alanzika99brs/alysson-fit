"use client";

import {
  Activity,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Flame,
  Play,
  Plus,
  RotateCcw,
  TimerReset,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Exercise = {
  name: string;
  sets: number;
  reps: string;
  load: string;
};

type Workout = {
  day: string;
  focus: string;
  minutes: number;
  accent: string;
  exercises: Exercise[];
};

type CompletedMap = Record<string, boolean>;

const workouts: Workout[] = [
  {
    day: "Seg",
    focus: "Peito e triceps",
    minutes: 54,
    accent: "coral",
    exercises: [
      { name: "Supino reto", sets: 4, reps: "8-10", load: "Ajustar" },
      { name: "Supino inclinado", sets: 3, reps: "10", load: "Moderada" },
      { name: "Crucifixo", sets: 3, reps: "12", load: "Leve" },
      { name: "Triceps corda", sets: 4, reps: "12", load: "Controlada" },
    ],
  },
  {
    day: "Ter",
    focus: "Costas e biceps",
    minutes: 58,
    accent: "blue",
    exercises: [
      { name: "Puxada frontal", sets: 4, reps: "10", load: "Moderada" },
      { name: "Remada curvada", sets: 4, reps: "8-10", load: "Pesada" },
      { name: "Remada baixa", sets: 3, reps: "12", load: "Controlada" },
      { name: "Rosca direta", sets: 3, reps: "10-12", load: "Ajustar" },
    ],
  },
  {
    day: "Qua",
    focus: "Pernas",
    minutes: 62,
    accent: "green",
    exercises: [
      { name: "Agachamento", sets: 4, reps: "8", load: "Pesada" },
      { name: "Leg press", sets: 4, reps: "10", load: "Pesada" },
      { name: "Cadeira extensora", sets: 3, reps: "12", load: "Moderada" },
      { name: "Mesa flexora", sets: 3, reps: "12", load: "Moderada" },
    ],
  },
  {
    day: "Qui",
    focus: "Ombros e core",
    minutes: 46,
    accent: "amber",
    exercises: [
      { name: "Desenvolvimento", sets: 4, reps: "8-10", load: "Moderada" },
      { name: "Elevacao lateral", sets: 4, reps: "12", load: "Leve" },
      { name: "Face pull", sets: 3, reps: "15", load: "Leve" },
      { name: "Prancha", sets: 3, reps: "45s", load: "Corpo" },
    ],
  },
  {
    day: "Sex",
    focus: "Full body",
    minutes: 50,
    accent: "violet",
    exercises: [
      { name: "Terra romeno", sets: 3, reps: "10", load: "Moderada" },
      { name: "Flexao", sets: 3, reps: "Max", load: "Corpo" },
      { name: "Barra fixa", sets: 4, reps: "Max", load: "Corpo" },
      { name: "Farmer walk", sets: 4, reps: "30m", load: "Pesada" },
    ],
  },
];

const storageKey = "alysson-fit-v1";

function makeKey(day: string, exercise: string) {
  return `${day}:${exercise}`;
}

export default function Home() {
  const [selected, setSelected] = useState(0);
  const [completed, setCompleted] = useState<CompletedMap>({});
  const [notes, setNotes] = useState("");
  const [restSeconds, setRestSeconds] = useState(90);
  const [isResting, setIsResting] = useState(false);
  const [customExercise, setCustomExercise] = useState("");
  const [extras, setExtras] = useState<Exercise[]>([]);

  const workout = workouts[selected];
  const allExercises = [...workout.exercises, ...extras];
  const totalSets = allExercises.reduce((sum, item) => sum + item.sets, 0);
  const doneCount = allExercises.filter(
    (item) => completed[makeKey(workout.day, item.name)],
  ).length;
  const progress = allExercises.length
    ? Math.round((doneCount / allExercises.length) * 100)
    : 0;
  const weekDone = useMemo(
    () =>
      workouts.reduce((sum, item) => {
        const finished = item.exercises.every(
          (exercise) => completed[makeKey(item.day, exercise.name)],
        );
        return sum + (finished ? 1 : 0);
      }, 0),
    [completed],
  );

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return;

    try {
      const parsed = JSON.parse(saved) as {
        completed?: CompletedMap;
        notes?: string;
        selected?: number;
      };
      setCompleted(parsed.completed ?? {});
      setNotes(parsed.notes ?? "");
      setSelected(parsed.selected ?? 0);
    } catch {
      window.localStorage.removeItem(storageKey);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ completed, notes, selected }),
    );
  }, [completed, notes, selected]);

  useEffect(() => {
    if (!isResting || restSeconds <= 0) {
      setIsResting(false);
      return;
    }

    const interval = window.setInterval(() => {
      setRestSeconds((value) => Math.max(0, value - 1));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isResting, restSeconds]);

  function selectDay(index: number) {
    setSelected(index);
    setExtras([]);
  }

  function toggleExercise(name: string) {
    const key = makeKey(workout.day, name);
    setCompleted((current) => ({ ...current, [key]: !current[key] }));
  }

  function addExercise() {
    const name = customExercise.trim();
    if (!name) return;
    setExtras((current) => [
      ...current,
      { name, sets: 3, reps: "10", load: "Livre" },
    ]);
    setCustomExercise("");
  }

  function resetDay() {
    setCompleted((current) => {
      const next = { ...current };
      allExercises.forEach((exercise) => {
        delete next[makeKey(workout.day, exercise.name)];
      });
      return next;
    });
  }

  return (
    <main className="min-h-screen bg-[#f4f6f1] text-[#20251f]">
      <section className="hero">
        <div className="hero__content">
          <div className="brand">
            <span className="brand__mark">
              <Dumbbell size={20} aria-hidden="true" />
            </span>
            <span>Alysson Fit</span>
          </div>

          <div className="hero__grid">
            <div className="hero__copy">
              <p className="eyebrow">Treino semanal</p>
              <h1>Seu plano de treino, pronto para executar.</h1>
              <p className="lead">
                Organize a semana, marque exercicios feitos, acompanhe volume e
                controle o descanso entre series.
              </p>
            </div>

            <div
              className="today-panel"
              aria-label="Resumo do treino selecionado"
            >
              <div>
                <span className={`pulse pulse--${workout.accent}`} />
                <p>{workout.day}</p>
                <h2>{workout.focus}</h2>
              </div>
              <strong>{progress}%</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="app-shell" aria-label="Planejador de treino">
        <div className="stats-row">
          <article>
            <CalendarDays size={20} aria-hidden="true" />
            <span>{weekDone}/5</span>
            <p>dias completos</p>
          </article>
          <article>
            <Activity size={20} aria-hidden="true" />
            <span>{totalSets}</span>
            <p>series hoje</p>
          </article>
          <article>
            <Flame size={20} aria-hidden="true" />
            <span>{workout.minutes}</span>
            <p>minutos</p>
          </article>
          <article>
            <TrendingUp size={20} aria-hidden="true" />
            <span>{progress}%</span>
            <p>concluido</p>
          </article>
        </div>

        <div className="planner">
          <aside className="week-nav" aria-label="Dias da semana">
            {workouts.map((item, index) => {
              const complete = item.exercises.every(
                (exercise) => completed[makeKey(item.day, exercise.name)],
              );
              return (
                <button
                  className={`day-button ${
                    selected === index ? "day-button--active" : ""
                  }`}
                  key={item.day}
                  onClick={() => selectDay(index)}
                  type="button"
                >
                  <span>{item.day}</span>
                  <strong>{item.focus}</strong>
                  {complete ? <Check size={18} aria-label="Completo" /> : null}
                </button>
              );
            })}
          </aside>

          <section
            className="workout-card"
            aria-label={`Treino de ${workout.focus}`}
          >
            <div className="card-head">
              <button
                aria-label="Dia anterior"
                className="icon-button"
                onClick={() =>
                  selectDay(selected === 0 ? workouts.length - 1 : selected - 1)
                }
                type="button"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <div>
                <p>{workout.day}</p>
                <h2>{workout.focus}</h2>
              </div>
              <button
                aria-label="Proximo dia"
                className="icon-button"
                onClick={() =>
                  selectDay(selected === workouts.length - 1 ? 0 : selected + 1)
                }
                type="button"
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="progress-track" aria-label={`${progress}% concluido`}>
              <span style={{ width: `${progress}%` }} />
            </div>

            <div className="exercise-list">
              {allExercises.map((exercise) => {
                const key = makeKey(workout.day, exercise.name);
                const checked = Boolean(completed[key]);
                return (
                  <article
                    className={`exercise ${checked ? "exercise--done" : ""}`}
                    key={key}
                  >
                    <button
                      aria-label={
                        checked ? "Desmarcar exercicio" : "Marcar exercicio"
                      }
                      className="check-button"
                      onClick={() => toggleExercise(exercise.name)}
                      type="button"
                    >
                      {checked ? <Check size={17} aria-hidden="true" /> : null}
                    </button>
                    <div>
                      <h3>{exercise.name}</h3>
                      <p>
                        {exercise.sets} series - {exercise.reps} reps -{" "}
                        {exercise.load}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="add-row">
              <input
                aria-label="Novo exercicio"
                onChange={(event) => setCustomExercise(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") addExercise();
                }}
                placeholder="Adicionar exercicio"
                value={customExercise}
              />
              <button
                aria-label="Adicionar"
                className="icon-button icon-button--dark"
                onClick={addExercise}
                type="button"
              >
                <Plus size={20} aria-hidden="true" />
              </button>
            </div>
          </section>

          <aside className="side-panel">
            <section className="timer-box" aria-label="Timer de descanso">
              <div className="timer-head">
                <TimerReset size={20} aria-hidden="true" />
                <span>Descanso</span>
              </div>
              <strong>
                {String(Math.floor(restSeconds / 60)).padStart(2, "0")}:
                {String(restSeconds % 60).padStart(2, "0")}
              </strong>
              <div className="timer-actions">
                <button
                  aria-label="Iniciar descanso"
                  className="icon-button icon-button--dark"
                  onClick={() => setIsResting(true)}
                  type="button"
                >
                  <Play size={18} aria-hidden="true" />
                </button>
                <button
                  aria-label="Resetar descanso"
                  className="icon-button"
                  onClick={() => {
                    setIsResting(false);
                    setRestSeconds(90);
                  }}
                  type="button"
                >
                  <RotateCcw size={18} aria-hidden="true" />
                </button>
              </div>
            </section>

            <section className="notes-box" aria-label="Notas do treino">
              <div className="notes-head">
                <span>Notas</span>
                <button
                  aria-label="Limpar notas"
                  onClick={() => setNotes("")}
                  type="button"
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </div>
              <textarea
                aria-label="Notas"
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Carga, dor, energia, ajuste para o proximo treino..."
                value={notes}
              />
            </section>

            <button className="reset-button" onClick={resetDay} type="button">
              Resetar dia
            </button>
          </aside>
        </div>
      </section>
    </main>
  );
}
