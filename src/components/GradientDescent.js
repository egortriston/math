import React, { useState } from 'react';
import { solveGradientDescent, generateGradientProblem } from '../utils/gradientDescent';
import './SolverComponent.css';

function GradientDescent() {
  const [coefficients, setCoefficients] = useState({
    x1Sq: 1,
    x2Sq: 1,
    x1x2: 0,
    x1: -4,
    x2: -2,
    const: 0
  });
  const [initialPoint, setInitialPoint] = useState([0, 0]);
  const [method, setMethod] = useState('steepest'); // 'constant' or 'steepest'
  const [alpha, setAlpha] = useState(0.5);
  const [tolerance, setTolerance] = useState(0.1);
  const [maxIterations, setMaxIterations] = useState(100);
  const [result, setResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);

  const handleCoefficientChange = (key, value) => {
    setCoefficients({
      ...coefficients,
      [key]: parseFloat(value) || 0
    });
  };

  const handleInitialPointChange = (index, value) => {
    const newPoint = [...initialPoint];
    newPoint[index] = parseFloat(value) || 0;
    setInitialPoint(newPoint);
  };

  const handleSolve = () => {
    const solution = solveGradientDescent(
      coefficients,
      initialPoint,
      method,
      alpha,
      tolerance,
      maxIterations
    );
    setResult(solution);
    setCurrentStep(0);
  };

  const handleGenerate = () => {
    const problem = generateGradientProblem();
    setCoefficients(problem.coefficients);
    setInitialPoint(problem.initialPoint);
    setMethod(problem.method);
    setAlpha(problem.alpha);
    setTolerance(problem.tolerance);
    setMaxIterations(problem.maxIterations);
    setResult(null);
  };

  const formatStep = (step) => {
    // Показываем дробь для простых значений
    if (Math.abs(step - 0.5) < 1e-6) return '1/2';
    if (Math.abs(step - 0.25) < 1e-6) return '1/4';
    if (Math.abs(step - 0.75) < 1e-6) return '3/4';
    if (Math.abs(step - 1) < 1e-6) return '1';
    return step.toFixed(3);
  };

  return (
    <div className="solver-container">
      <h2>Градиентный спуск</h2>
      
      <div className="input-section">
        <h3>Ввод данных</h3>
        
        <div className="input-group">
          <label>Квадратичная функция f(x):</label>
          <p style={{ marginBottom: '1rem', color: '#666' }}>
            f(x₁, x₂) = <input
              type="number"
              value={coefficients.x1Sq}
              onChange={(e) => handleCoefficientChange('x1Sq', e.target.value)}
              style={{ width: '60px', margin: '0 5px' }}
            /> x₁² + 
            <input
              type="number"
              value={coefficients.x1x2}
              onChange={(e) => handleCoefficientChange('x1x2', e.target.value)}
              style={{ width: '60px', margin: '0 5px' }}
            /> x₁x₂ + 
            <input
              type="number"
              value={coefficients.x2Sq}
              onChange={(e) => handleCoefficientChange('x2Sq', e.target.value)}
              style={{ width: '60px', margin: '0 5px' }}
            /> x₂² + 
            <input
              type="number"
              value={coefficients.x1}
              onChange={(e) => handleCoefficientChange('x1', e.target.value)}
              style={{ width: '60px', margin: '0 5px' }}
            /> x₁ + 
            <input
              type="number"
              value={coefficients.x2}
              onChange={(e) => handleCoefficientChange('x2', e.target.value)}
              style={{ width: '60px', margin: '0 5px' }}
            /> x₂ + 
            <input
              type="number"
              value={coefficients.const}
              onChange={(e) => handleCoefficientChange('const', e.target.value)}
              style={{ width: '60px', margin: '0 5px' }}
            />
          </p>
        </div>

        <div className="input-group">
          <label>Коэффициенты (альтернативный ввод):</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginTop: '0.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>x₁²:</label>
              <input
                type="number"
                value={coefficients.x1Sq}
                onChange={(e) => handleCoefficientChange('x1Sq', e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>x₂²:</label>
              <input
                type="number"
                value={coefficients.x2Sq}
                onChange={(e) => handleCoefficientChange('x2Sq', e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>x₁x₂:</label>
              <input
                type="number"
                value={coefficients.x1x2}
                onChange={(e) => handleCoefficientChange('x1x2', e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>x₁:</label>
              <input
                type="number"
                value={coefficients.x1}
                onChange={(e) => handleCoefficientChange('x1', e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>x₂:</label>
              <input
                type="number"
                value={coefficients.x2}
                onChange={(e) => handleCoefficientChange('x2', e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>const:</label>
              <input
                type="number"
                value={coefficients.const}
                onChange={(e) => handleCoefficientChange('const', e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </div>

        <div className="input-group">
          <label>Начальная точка x⁽¹⁾:</label>
          <div className="matrix-input" style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>x₁:</span>
              <input
                type="number"
                value={initialPoint[0]}
                onChange={(e) => handleInitialPointChange(0, e.target.value)}
                style={{ width: '80px' }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>x₂:</span>
              <input
                type="number"
                value={initialPoint[1]}
                onChange={(e) => handleInitialPointChange(1, e.target.value)}
                style={{ width: '80px' }}
              />
            </div>
          </div>
        </div>

        <div className="input-group">
          <label>Метод спуска:</label>
          <select value={method} onChange={(e) => setMethod(e.target.value)} style={{ width: '100%', padding: '0.75rem' }}>
            <option value="constant">α=const (постоянный шаг)</option>
            <option value="steepest">Наискорейший спуск</option>
          </select>
        </div>

        {method === 'constant' && (
          <div className="input-group">
            <label>Постоянный шаг α:</label>
            <input
              type="number"
              step="0.01"
              min="0.001"
              max="1"
              value={alpha}
              onChange={(e) => setAlpha(parseFloat(e.target.value) || 0.5)}
            />
          </div>
        )}

        <div className="input-group">
          <label>Точность ε:</label>
          <input
            type="number"
            step="0.01"
            min="0.00001"
            value={tolerance}
            onChange={(e) => setTolerance(parseFloat(e.target.value) || 0.1)}
          />
        </div>

        <div className="input-group">
          <label>Максимальное число итераций:</label>
          <input
            type="number"
            min="10"
            max="1000"
            value={maxIterations}
            onChange={(e) => setMaxIterations(parseInt(e.target.value) || 100)}
          />
        </div>

        <div className="button-group">
          <button className="btn btn-primary" onClick={handleSolve}>
            Рассчитать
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
              
              {result.steps.length > 0 && (
                <>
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
                    <div className="gradient-step-result">
                      <div className="gradient-info-box">
                        <div className="gradient-info-item">
                          <strong>{result.steps[currentStep].iteration}</strong>
                          <div>
                            <p><strong>x⁽{result.steps[currentStep].iteration}⁾</strong> = ({result.steps[currentStep].point[0]}; {result.steps[currentStep].point[1]})</p>
                            <p><strong>|∇f|</strong> ≈ {result.steps[currentStep].gradientNorm.toFixed(3)}</p>
                          </div>
                        </div>
                        
                        <div className="gradient-info-item">
                          <strong>Градиент ∇f</strong>
                          <p>({result.steps[currentStep].gradient[0].toFixed(3)}; {result.steps[currentStep].gradient[1].toFixed(3)})</p>
                        </div>
                        
                        <div className="gradient-info-item">
                          <strong>Опт. шаг t</strong>
                          <p>{formatStep(result.steps[currentStep].step)}</p>
                        </div>
                      </div>

                      {!result.steps[currentStep].converged && (
                        <div style={{ marginTop: '1rem', padding: '1rem', background: '#e7f3ff', borderRadius: '5px' }}>
                          <p><strong>Итерация {result.steps[currentStep].iteration}. Шаг t={formatStep(result.steps[currentStep].step)}. |∇f| ≈ {result.steps[currentStep].gradientNorm.toFixed(3)}</strong></p>
                          <p>Следующая точка:</p>
                          <p><strong>x⁽{result.steps[currentStep].iteration + 1}⁾</strong> = ({result.steps[currentStep].newPoint[0].toFixed(3)}; {result.steps[currentStep].newPoint[1].toFixed(3)})</p>
                        </div>
                      )}

                      {result.steps[currentStep].converged && (
                        <div className="success-message" style={{ marginTop: '1rem' }}>
                          <p><strong>Критерий выполнен: |∇f| ({result.steps[currentStep].gradientNorm.toFixed(3)}) ≤ ε ({tolerance})</strong></p>
                          <p><strong>Минимум найден</strong></p>
                          <p>({result.result[0].toFixed(3)}; {result.result[1].toFixed(3)})</p>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              <div className="explanation" style={{ marginTop: '2rem' }}>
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

export default GradientDescent;

