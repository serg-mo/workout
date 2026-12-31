import React from 'react';
import ReactDOM from 'react-dom/client';
import Setup from './components/Setup';
import Workout from './components/Workout';
import Workouts from './components/Workouts';
import Muscles from './components/Muscles';
import { HashRouter, Routes, Route } from 'react-router-dom';

import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root')!);

root.render(
  <React.StrictMode>
    <div className="h-screen sm:h-full sm:w-full sm:max-w-sm  flex flex-col justify-start items-center gap-2 m-auto p-2">
      <HashRouter>
        <Routes>
          <Route path="/" element={<Workouts />} />
          <Route path="/:workoutName" element={<Workout />} />
          <Route path="/setup" element={<Setup />} />
          <Route path="/muscles" element={<Muscles />} />
        </Routes>
      </HashRouter>
    </div>
  </React.StrictMode>
);
