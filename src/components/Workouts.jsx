import React, { useEffect } from 'react';
import { IoInformationCircleOutline } from 'react-icons/io5';
import Footer from './Footer';
import { Link } from 'react-router-dom';
import { getLocalStorage } from '../lib';
import { useNavigate } from 'react-router-dom';

// TODO: this would be a good place to explore workout calendar by exerice
export default function Workouts() {
  const { workouts } = getLocalStorage();
  const navigate = useNavigate();

  // NOTE: setup on first visit
  useEffect(() => {
    if (Object.keys(workouts).length === 0) {
      navigate('/setup', { replace: true });
    }
  }, [workouts]);

  return (
    <div className="w-full min-h-full flex flex-col justify-between">
      <div className="w-full text-gray-600 flex flex-col gap-2 items-center justify-center">
        {Object.entries(workouts).map(([name, workout]) => (
          <div
            key={name}
            className="p-2 rounded bg-gray-200 cursor-pointer w-full"
            onClick={() => navigate(name, { replace: true })}
          >
            <div className="text-xl text-gray-500 font-bold">{name}</div>
            {Object.keys(workout).map((exercise) => (
              <div key={exercise} className="flex items-center gap-2">
                {exercise}
                <a
                  href={`https://liftmanual.com/?s=${exercise.toLowerCase()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IoInformationCircleOutline />
                </a>
              </div>
            ))}
          </div>
        ))}
      </div>
      <Footer />
    </div>
  );
}
