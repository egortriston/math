import React, { useState } from 'react';
import { solveSimplex, generateSimplexProblem } from '../utils/simplexSolver';
import './SolverComponent.css';

function SimplexMethod() {
  const [numVars, setNumVars] = useState(2);
  const [numConstraints, setNumConstraints] = useState(2);
  const [c, setC] = useState([1, 1]);
  const [A, setA] = useState([[1, 1], [1, 2]]);
  const [b, setB] = useState([10, 15]);
  const [maximize, setMaximize] = useState(true);
  const [result, setResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);

  const handleVarChange = (index, value) => {
    const newC = [...c];
    newC[index] = parseFloat(value) || 0;
    setC(newC);
  };

  const handleMatrixChange = (i, j, value) => {
    const newA = A.map(row => [...row]);
    newA[i][j] = parseFloat(value) || 0;
    setA(newA);
  };

  const handleBChange = (index, value) => {
    const newB = [...b];
    newB[index] = parseFloat(value) || 0;
    setB(newB);
  };

  const handleResize = () => {
    const newC = Array(numVars).fill(0).map((_, i) => c[i] || 0);
    const newA = Array(numConstraints).fill(0).map((_, i) => 
      Array(numVars).fill(0).map((_, j) => (A[i] && A[i][j]) || 0)
    );
    const newB = Array(numConstraints).fill(0).map((_, i) => b[i] || 0);
    
    setC(newC);
    setA(newA);
    setB(newB);
  };

  const handleSolve = () => {
    const solution = solveSimplex(c, A, b, maximize);
    setResult(solution);
    setCurrentStep(0);
  };

  const handleGenerate = () => {
    const problem = generateSimplexProblem();
    setNumVars(problem.c.length);
    setNumConstraints(problem.A.length);
    setC(problem.c);
    setA(problem.A);
    setB(problem.b);
    setMaximize(problem.maximize);
    setResult(null);
  };

  return (
    <div className="solver-container">
      <h2>Симплекс-метод</h2>
      
      <div className="input-section">
        <h3>Ввод данных</h3>
        
        <div className="input-group">
          <label>Количество переменных:</label>
          <input
            type="number"
            min="2"
            max="5"
            value={numVars}
            onChange={(e) => {
              setNumVars(parseInt(e.target.value) || 2);
              handleResize();
            }}
          />
        </div>

        <div className="input-group">
          <label>Количество ограничений:</label>
          <input
            type="number"
            min="2"
            max="5"
            value={numConstraints}
            onChange={(e) => {
              setNumConstraints(parseInt(e.target.value) || 2);
              handleResize();
            }}
          />
        </div>

        <div className="input-group">
          <label>Тип задачи:</label>
          <select value={maximize} onChange={(e) => setMaximize(e.target.value === 'true')}>
            <option value={true}>Максимизация</option>
            <option value={false}>Минимизация</option>
          </select>
        </div>

        <div className="input-group">
          <label>Коэффициенты целевой функции Z:</label>
          <div className="matrix-input">
            {c.map((val, i) => (
              <input
                key={i}
                type="number"
                value={val}
                onChange={(e) => handleVarChange(i, e.target.value)}
                placeholder={`x${i+1}`}
              />
            ))}
          </div>
        </div>

        <div className="input-group">
          <label>Матрица ограничений A:</label>
          <div className="matrix-input">
            {A.map((row, i) => (
              <div key={i} className="matrix-row">
                {row.map((val, j) => (
                  <input
                    key={j}
                    type="number"
                    value={val}
                    onChange={(e) => handleMatrixChange(i, j, e.target.value)}
                  />
                ))}
                <span>≤</span>
                <input
                  type="number"
                  value={b[i]}
                  onChange={(e) => handleBChange(i, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="button-group">
          <button className="btn btn-primary" onClick={handleSolve}>
            Решить
          </button>
          <button className="btn btn-secondary" onClick={handleGenerate}>
            Сгенерировать задачу
          </button>
        </div>
      </div>

      {result && (
        <div className="result-section">
          {result.error ? (
            <div className="error-message">{result.error}</div>
          ) : (
            <>
              <h3>Результат</h3>
              <p><strong>Оптимальное значение:</strong> {result.optimalValue.toFixed(4)}</p>
              <p><strong>Оптимальное решение:</strong></p>
              <ul>
                {result.result.map((val, i) => (
                  <li key={i}>x{i+1} = {val.toFixed(4)}</li>
                ))}
              </ul>

              {result.steps.length > 0 && (
                <>
                  <h4>Итерации симплекс-метода:</h4>
                  <div className="step-navigation">
                    <button
                      className="btn btn-secondary"
                      onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                      disabled={currentStep === 0}
                    >
                      Предыдущая
                    </button>
                    <span>Итерация {currentStep + 1} из {result.steps.length}</span>
                    <button
                      className="btn btn-secondary"
                      onClick={() => setCurrentStep(Math.min(result.steps.length - 1, currentStep + 1))}
                      disabled={currentStep === result.steps.length - 1}
                    >
                      Следующая
                    </button>
                  </div>

                  {result.steps[currentStep] && (
                    <div className="table-container">
                      <table className="simplex-table">
                        <thead>
                          <tr>
                            <th>Базис</th>
                            {Array(numVars + numConstraints).fill(0).map((_, i) => (
                              <th key={i}>x{i+1}</th>
                            ))}
                            <th>Решение</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.steps[currentStep].table.map((row, i) => (
                            <tr key={i}>
                              <td>x{result.steps[currentStep].basis[i] + 1}</td>
                              {row.map((val, j) => (
                                <td key={j}>{val.toFixed(4)}</td>
                              ))}
                            </tr>
                          ))}
                          <tr>
                            <td>Z</td>
                            {result.steps[currentStep].zRow.map((val, j) => (
                              <td key={j}><strong>{val.toFixed(4)}</strong></td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}

              <div className="explanation">
                <h4>Объяснение решения:</h4>
                {result.explanations.map((exp, i) => (
                  <p key={i}>{exp}</p>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default SimplexMethod;



