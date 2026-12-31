import { useEffect, useState } from 'react';
import Dashboard from './Dashboard';
import Form from './Form';
import { formatDate, formatHistory, formatSet, setLocalStorage, getLocalStorage } from '../lib';
import type { Workout } from '../lib';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

export default function Workout() {
  const { workoutName } = useParams();
  const navigate = useNavigate();

  const [workout, setWorkout] = useState<Workout | null>(null);
  const [exercises, setExercises] = useState<Record<string, number>>({});
  const [exercise, setExercise] = useState(''); // must exist outside of form

  const { workouts, history } = getLocalStorage();

  useEffect(() => {
    try {
      // query parameters set in Footer.jsx::onExport
      const workoutsParam = new URLSearchParams(window.location.search).get('workouts');
      if (workoutsParam) {
        const importWorkouts = JSON.parse(decodeURIComponent(workoutsParam));
        // TODO: validate workouts shape here
        if (importWorkouts) {
          setLocalStorage({ workouts: importWorkouts, history });
          window.history.replaceState({}, '', window.location.pathname); // same url without query params
        }
      }
    } catch (e) {
      console.error('Bad import:', e);
    }
  }, []);

  useEffect(() => {
    const today = formatDate();

    if (workout === null && history?.[today]) {
      // load today's saved workout after page refresh, if available
      setWorkout(history[today]);
    } else if (workout) {
      // NOTE: one workout per day
      setLocalStorage({ workouts, history: formatHistory({ ...history, [today]: workout }) });
    }
  }, [workout]);

  // NOTE: setup on first visit
  useEffect(() => {
    if (Object.keys(workouts).length === 0) {
      navigate('/setup', { replace: true });
    }
  }, [workouts]);

  useEffect(() => {
    if (!workoutName || !Object.keys(workouts).includes(workoutName)) {
      navigate('/setup', { replace: true });
      return; // return is important
    }

    setExercises(workouts[workoutName]); // exercise => weight
    setExercise(Object.keys(workouts[workoutName])[0]); // first exercise in a workout
  }, [workoutName]);

  const handleSave = (exercise: string, weight: number | string, reps: number | string) => {
    setWorkout((prev) => {
      const MAX_SETS = 4;
      const sets = (prev?.[exercise] ?? '').split(',').filter(Boolean); // ignore empties
      return sets.length < MAX_SETS
        ? {
          ...prev,
          [exercise]: [...sets, formatSet({ weight, reps })].join(','),
        }
        : prev;
    });
  };

  const undoLast = () => {
    if (!exercise) return;

    setWorkout((prev) => {
      if (!prev) return prev;

      const sets = (prev[exercise] || '').split(',').filter(Boolean);
      if (!sets.length) return prev;

      sets.pop(); // remove the most recent set

      if (sets.length === 0) {
        const { [exercise]: _, ...rest } = prev;
        return rest; // all except the empty exercise
      }

      return { ...prev, [exercise]: sets.join(',') };
    });
  };

  return (
    <>
      <Form
        workout={workout}
        exercises={exercises}
        exercise={exercise}
        setExercise={setExercise}
        handleSave={handleSave}
        undoLast={undoLast}
      />
      {exercise && <Dashboard workout={workout} exercise={exercise} />}
    </>
  );
}
