import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import SimplexMethod from './components/SimplexMethod';
import TransportProblem from './components/TransportProblem';
import GameTheory from './components/GameTheory';
import GradientDescent from './components/GradientDescent';
import LagrangeMultipliers from './components/LagrangeMultipliers';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <h1 className="nav-title">Математический Решатель</h1>
            <div className="nav-links">
              <Link to="/simplex">Симплекс-метод</Link>
              <Link to="/transport">Транспортная задача</Link>
              <Link to="/game-theory">Теория игр</Link>
              <Link to="/gradient">Градиентный спуск</Link>
              <Link to="/lagrange">Лагранж</Link>
            </div>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/simplex" element={<SimplexMethod />} />
            <Route path="/transport" element={<TransportProblem />} />
            <Route path="/game-theory" element={<GameTheory />} />
            <Route path="/gradient" element={<GradientDescent />} />
            <Route path="/lagrange" element={<LagrangeMultipliers />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function Home() {
  return (
    <div className="home-container">
      <h2>Добро пожаловать в Математический Решатель!</h2>
      <p>Выберите раздел для решения задач или подготовки к контрольной работе:</p>
      <div className="topics-grid">
        <Link to="/simplex" className="topic-card">
          <h3>Симплекс-метод</h3>
          <p>Решение задач линейного программирования</p>
        </Link>
        <Link to="/transport" className="topic-card">
          <h3>Транспортная задача</h3>
          <p>Матричный метод решения</p>
        </Link>
        <Link to="/game-theory" className="topic-card">
          <h3>Теория игр</h3>
          <p>Решение матричных игр</p>
        </Link>
        <Link to="/gradient" className="topic-card">
          <h3>Градиентный спуск</h3>
          <p>Оптимизация функций</p>
        </Link>
        <Link to="/lagrange" className="topic-card">
          <h3>Метод Лагранжа</h3>
          <p>Условная оптимизация</p>
        </Link>
      </div>
    </div>
  );
}

export default App;



