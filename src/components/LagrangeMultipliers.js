import React, { useState } from 'react';
import { solveLagrange, generateLagrangeProblem } from '../utils/lagrangeSolver';
import './SolverComponent.css';

function LagrangeMultipliers() {
  const [objectiveCoeffs, setObjectiveCoeffs] = useState({
    x1: -3,
    x2: -4,
    const: 5
  });
  const [constraintCoeffs, setConstraintCoeffs] = useState([{
    x1Sq: 1,
    x2Sq: 1,
    x1x2: 0,
    x1: 0,
    x2: 0,
    const: -25
  }]);
  const [result, setResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);

  const handleObjectiveChange = (key, value) => {
    setObjectiveCoeffs({
      ...objectiveCoeffs,
      [key]: parseFloat(value) || 0
    });
  };

  const handleConstraintChange = (index, key, value) => {
    const newConstraints = [...constraintCoeffs];
    newConstraints[index] = {
      ...newConstraints[index],
      [key]: parseFloat(value) || 0
    };
    setConstraintCoeffs(newConstraints);
  };

  const handleAddConstraint = () => {
    setConstraintCoeffs([...constraintCoeffs, {
      x1Sq: 0, x2Sq: 0, x1x2: 0, x1: 0, x2: 0, const: 0
    }]);
  };

  const handleRemoveConstraint = (index) => {
    if (constraintCoeffs.length > 1) {
      setConstraintCoeffs(constraintCoeffs.filter((_, i) => i !== index));
    }
  };

  const handleSolve = () => {
    const solution = solveLagrange(objectiveCoeffs, constraintCoeffs);
    setResult(solution);
    setCurrentStep(0);
  };

  const handleGenerate = () => {
    const problem = generateLagrangeProblem();
    setObjectiveCoeffs(problem.objectiveCoeffs);
    setConstraintCoeffs(problem.constraintCoeffs);
    setResult(null);
  };

  return (
    <div className="solver-container">
      <h2>Метод множителей Лагранжа</h2>
      
      <div className="input-section">
        <h3>Ввод данных</h3>
        
        <div className="input-group">
          <label>Целевая функция f(x₁, x₂):</label>
          <p style={{ marginBottom: '1rem', color: '#666' }}>
            f(x₁, x₂) = <input
              type="number"
              value={objectiveCoeffs.x1}
              onChange={(e) => handleObjectiveChange('x1', e.target.value)}
              style={{ width: '60px', margin: '0 5px' }}
            /> x₁ + 
            <input
              type="number"
              value={objectiveCoeffs.x2}
              onChange={(e) => handleObjectiveChange('x2', e.target.value)}
              style={{ width: '60px', margin: '0 5px' }}
            /> x₂ + 
            <input
              type="number"
              value={objectiveCoeffs.const}
              onChange={(e) => handleObjectiveChange('const', e.target.value)}
              style={{ width: '60px', margin: '0 5px' }}
            />
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginTop: '0.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>x₁:</label>
              <input
                type="number"
                value={objectiveCoeffs.x1}
                onChange={(e) => handleObjectiveChange('x1', e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>x₂:</label>
              <input
                type="number"
                value={objectiveCoeffs.x2}
                onChange={(e) => handleObjectiveChange('x2', e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>const:</label>
              <input
                type="number"
                value={objectiveCoeffs.const}
                onChange={(e) => handleObjectiveChange('const', e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </div>

        <div className="input-group">
          <label>Ограничение g(x₁, x₂) = 0:</label>
          {constraintCoeffs.map((constraint, i) => (
            <div key={i} style={{ marginBottom: '1rem', padding: '1rem', background: '#f8f9fa', borderRadius: '5px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>x₁²:</label>
                  <input
                    type="number"
                    value={constraint.x1Sq}
                    onChange={(e) => handleConstraintChange(i, 'x1Sq', e.target.value)}
                    style={{ width: '100%' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>x₂²:</label>
                  <input
                    type="number"
                    value={constraint.x2Sq}
                    onChange={(e) => handleConstraintChange(i, 'x2Sq', e.target.value)}
                    style={{ width: '100%' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>x₁x₂:</label>
                  <input
                    type="number"
                    value={constraint.x1x2}
                    onChange={(e) => handleConstraintChange(i, 'x1x2', e.target.value)}
                    style={{ width: '100%' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>x₁:</label>
                  <input
                    type="number"
                    value={constraint.x1}
                    onChange={(e) => handleConstraintChange(i, 'x1', e.target.value)}
                    style={{ width: '100%' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>x₂:</label>
                  <input
                    type="number"
                    value={constraint.x2}
                    onChange={(e) => handleConstraintChange(i, 'x2', e.target.value)}
                    style={{ width: '100%' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>const:</label>
                  <input
                    type="number"
                    value={constraint.const}
                    onChange={(e) => handleConstraintChange(i, 'const', e.target.value)}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
              {constraintCoeffs.length > 1 && (
                <button
                  className="btn btn-secondary"
                  onClick={() => handleRemoveConstraint(i)}
                  style={{ marginTop: '0.5rem', padding: '0.5rem 1rem' }}
                >
                  Удалить ограничение
                </button>
              )}
            </div>
          ))}
          <button className="btn btn-secondary" onClick={handleAddConstraint} style={{ marginTop: '0.5rem' }}>
            Добавить ограничение
          </button>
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
              <div className="step-navigation">
                <button
                  className="btn btn-secondary"
                  onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                  disabled={currentStep === 0}
                >
                  Предыдущий шаг
                </button>
                <span>Шаг {currentStep + 1} из {result.steps.length}</span>
                <button
                  className="btn btn-secondary"
                  onClick={() => setCurrentStep(Math.min(result.steps.length - 1, currentStep + 1))}
                  disabled={currentStep === result.steps.length - 1}
                >
                  Следующий шаг
                </button>
              </div>

              {result.steps[currentStep] && (
                <div className="lagrange-step">
                  {currentStep === 0 && (
                    <div>
                      <h3>Функция Лагранжа</h3>
                      <div className="lagrange-function-box">
                        <p><strong>L(x₁, x₂, λ) = {result.lagrangeFunction}</strong></p>
                      </div>
                    </div>
                  )}

                  {currentStep === 1 && (
                    <div>
                      <h3>Частные производные (условия первого порядка)</h3>
                      <div className="lagrange-derivatives-box">
                        <p><strong>∂L/∂x₁</strong> = {result.partialDerivatives.dLdx1}</p>
                        <p><strong>∂L/∂x₂</strong> = {result.partialDerivatives.dLdx2}</p>
                        <p><strong>∂L/∂λ</strong> = {result.partialDerivatives.dLdlambda}</p>
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div>
                      <h3>Решение системы</h3>
                      <div className="lagrange-solution-box">
                        <p><strong>Тип задачи:</strong> {result.solutions.taskType}</p>
                        {result.solutions.solutionSteps.map((step, i) => (
                          <p key={i}>{step}</p>
                        ))}
                      </div>
                    </div>
                  )}

                  {currentStep === 3 && (
                    <div>
                      <h3>Анализ критических точек (условия второго порядка)</h3>
                      {result.criticalPoints.map((point, i) => (
                        <div key={i} className="critical-point-box" style={{ marginBottom: '1.5rem' }}>
                          <h4>Точка {i + 1}: ({point.x1.toFixed(3)}, {point.x2.toFixed(3)})</h4>
                          <div className={point.type === 'МИНИМУМ' ? 'success-message' : point.type === 'МАКСИМУМ' ? 'error-message' : ''} style={{ padding: '0.75rem', marginBottom: '0.5rem' }}>
                            <p><strong>{point.type}</strong></p>
                            <p>λ = {point.lambda.toFixed(4)}</p>
                            <p>f(x*) = {point.fValue.toFixed(3)}</p>
                          </div>
                          <div>
                            <p><strong>Анализ d²L:</strong></p>
                            <p>λ = {point.lambda.toFixed(4)}</p>
                            <p>∂²L/∂x₁² = {point.d2Ldx1.toFixed(3)}</p>
                            <p>∂²L/∂x₂² = {point.d2Ldx2.toFixed(3)}</p>
                            <p>{point.conclusion}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="explanation" style={{ marginTop: '2rem' }}>
                <h4>Полное объяснение решения:</h4>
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

export default LagrangeMultipliers;

