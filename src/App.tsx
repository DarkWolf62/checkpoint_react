// src/App.tsx
import React from 'react';
import {Routes, Route, Router} from 'react-router-dom';
import './App.css';
import Register from "./app/components/Register/Register";

function App() {
  return (
    <Routes>
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}

export default App;