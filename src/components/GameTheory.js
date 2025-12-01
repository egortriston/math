import React, { useState } from 'react';
import { solveGameTheory, generateGameTheoryProblem } from '../utils/gameTheorySolver';
import './SolverComponent.css';

function GameTheory() {
  const [size, setSize] = useState(2);
  const [payoffMatrix, setPayoffMatrix] = useState([[-1, 2], [3, -2]]);
  const [result, setResult] = useState(null);

  const handleMatrixChange = (i, j, value) => {
    const newMatrix = payoffMatrix.map(row => [...row]);
    newMatrix[i][j] = parseFloat(value) || 0;
    setPayoffMatrix(newMatrix);
  };

  const handleResize = () => {
    const newMatrix = Array(size).fill(0).map((_, i) =>
      Array(size).fill(0).map((_, j) => (payoffMatrix[i] && payoffMatrix[i][j]) || 0)
    );
    setPayoffMatrix(newMatrix);
  };

  const handleSolve = () => {
    const solution = solveGameTheory(payoffMatrix);
    setResult(solution);
  };

  const handleGenerate = () => {
    const problem = generateGameTheoryProblem();
    setSize(problem.payoffMatrix.length);
    setPayoffMatrix(problem.payoffMatrix);
    setResult(null);
  };

  return (
    <div className="solver-container">
      <h2>Теория игр</h2>
      
      <div className="input-section">
        <h3>Ввод данных</h3>
        
        <div className="input-group">
          <label>Размер матрицы (n×n):</label>
          <input
            type="number"
            min="2"
            max="5"
            value={size}
            onChange={(e) => {
              setSize(parseInt(e.target.value) || 2);
              handleResize();
            }}
          />
        </div>

        <div className="input-group">
          <label>Матрица выигрышей первого игрока:</label>
          <div className="table-container">
            <table className="simplex-table">
              <thead>
                <tr>
                  <th></th>
                  {Array(size).fill(0).map((_, j) => (
                    <th key={j}>Стратегия 2-го: {j+1}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payoffMatrix.map((row, i) => (
                  <tr key={i}>
                    <th>Стратегия 1-го: {i+1}</th>
                    {row.map((val, j) => (
                      <td key={j}>
                        <input
                          type="number"
                          value={val}
                          onChange={(e) => handleMatrixChange(i, j, e.target.value)}
                          style={{ width: '80px', border: 'none', textAlign: 'center' }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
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
              
              {result.hasSaddlePoint ? (
                <>
                  <div className="success-message">
                    <p><strong>Найдена седловая точка!</strong></p>
                    <p>Оптимальная стратегия первого игрока: {result.saddlePoint.row + 1}</p>
                    <p>Оптимальная стратегия второго игрока: {result.saddlePoint.col + 1}</p>
                    <p><strong>Цена игры:</strong> {result.value.toFixed(4)}</p>
                  </div>
                </>
              ) : (
                <>
                  <p><strong>Цена игры:</strong> {result.value.toFixed(4)}</p>
                  <p><strong>Максимин:</strong> {result.maxmin.toFixed(4)}</p>
                  <p><strong>Минимакс:</strong> {result.minmax.toFixed(4)}</p>
                  
                  <div className="input-group">
                    <label>Оптимальная смешанная стратегия первого игрока:</label>
                    <div className="matrix-input">
                      {result.optimalStrategy1.map((val, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span>p{i+1} =</span>
                          <input
                            type="text"
                            value={val.toFixed(4)}
                            readOnly
                            style={{ width: '100px' }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="input-group">
                    <label>Оптимальная смешанная стратегия второго игрока:</label>
                    <div className="matrix-input">
                      {result.optimalStrategy2.map((val, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span>q{i+1} =</span>
                          <input
                            type="text"
                            value={val.toFixed(4)}
                            readOnly
                            style={{ width: '100px' }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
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

export default GameTheory;



