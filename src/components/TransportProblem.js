import React, { useState } from 'react';
import { solveTransport, generateTransportProblem } from '../utils/transportSolver';
import './SolverComponent.css';

function TransportProblem() {
  const [numSuppliers, setNumSuppliers] = useState(2);
  const [numConsumers, setNumConsumers] = useState(2);
  const [supply, setSupply] = useState([20, 30]);
  const [demand, setDemand] = useState([25, 25]);
  const [costs, setCosts] = useState([[2, 3], [4, 1]]);
  const [result, setResult] = useState(null);

  const handleSupplyChange = (index, value) => {
    const newSupply = [...supply];
    newSupply[index] = parseFloat(value) || 0;
    setSupply(newSupply);
  };

  const handleDemandChange = (index, value) => {
    const newDemand = [...demand];
    newDemand[index] = parseFloat(value) || 0;
    setDemand(newDemand);
  };

  const handleCostChange = (i, j, value) => {
    const newCosts = costs.map(row => [...row]);
    newCosts[i][j] = parseFloat(value) || 0;
    setCosts(newCosts);
  };

  const handleResize = () => {
    const newSupply = Array(numSuppliers).fill(0).map((_, i) => supply[i] || 0);
    const newDemand = Array(numConsumers).fill(0).map((_, i) => demand[i] || 0);
    const newCosts = Array(numSuppliers).fill(0).map((_, i) =>
      Array(numConsumers).fill(0).map((_, j) => (costs[i] && costs[i][j]) || 0)
    );
    
    setSupply(newSupply);
    setDemand(newDemand);
    setCosts(newCosts);
  };

  const handleSolve = () => {
    const solution = solveTransport(supply, demand, costs);
    setResult(solution);
  };

  const handleGenerate = () => {
    const problem = generateTransportProblem();
    setNumSuppliers(problem.supply.length);
    setNumConsumers(problem.demand.length);
    setSupply(problem.supply);
    setDemand(problem.demand);
    setCosts(problem.costs);
    setResult(null);
  };

  return (
    <div className="solver-container">
      <h2>Транспортная задача</h2>
      
      <div className="input-section">
        <h3>Ввод данных</h3>
        
        <div className="input-group">
          <label>Количество поставщиков:</label>
          <input
            type="number"
            min="2"
            max="5"
            value={numSuppliers}
            onChange={(e) => {
              setNumSuppliers(parseInt(e.target.value) || 2);
              handleResize();
            }}
          />
        </div>

        <div className="input-group">
          <label>Количество потребителей:</label>
          <input
            type="number"
            min="2"
            max="5"
            value={numConsumers}
            onChange={(e) => {
              setNumConsumers(parseInt(e.target.value) || 2);
              handleResize();
            }}
          />
        </div>

        <div className="input-group">
          <label>Предложение (supply):</label>
          <div className="matrix-input">
            {supply.map((val, i) => (
              <input
                key={i}
                type="number"
                value={val}
                onChange={(e) => handleSupplyChange(i, e.target.value)}
                placeholder={`Поставщик ${i+1}`}
              />
            ))}
          </div>
        </div>

        <div className="input-group">
          <label>Спрос (demand):</label>
          <div className="matrix-input">
            {demand.map((val, i) => (
              <input
                key={i}
                type="number"
                value={val}
                onChange={(e) => handleDemandChange(i, e.target.value)}
                placeholder={`Потребитель ${i+1}`}
              />
            ))}
          </div>
        </div>

        <div className="input-group">
          <label>Матрица стоимостей:</label>
          <div className="table-container">
            <table className="simplex-table">
              <thead>
                <tr>
                  <th></th>
                  {Array(numConsumers).fill(0).map((_, j) => (
                    <th key={j}>Потребитель {j+1}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {costs.map((row, i) => (
                  <tr key={i}>
                    <th>Поставщик {i+1}</th>
                    {row.map((val, j) => (
                      <td key={j}>
                        <input
                          type="number"
                          value={val}
                          onChange={(e) => handleCostChange(i, j, e.target.value)}
                          style={{ width: '60px', border: 'none', textAlign: 'center' }}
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
              <div className="transport-result-header">
                <h3>Результат</h3>
                <div className="total-cost-box">
                  <span className="total-cost-label">Общая стоимость:</span>
                  <span className="total-cost-value">{result.totalCost.toFixed(2)}</span>
                </div>
              </div>
              
              <div className="transport-tables-container">
                <div className="table-container transport-table-wrapper">
                  <h4>Оптимальный план перевозок</h4>
                  <table className="simplex-table transport-table">
                    <thead>
                      <tr>
                        <th className="transport-header"></th>
                        {Array(numConsumers).fill(0).map((_, j) => (
                          <th key={j} className="transport-header">Потребитель {j+1}</th>
                        ))}
                        <th className="transport-header">Предложение</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.solution.map((row, i) => (
                        <tr key={i}>
                          <th className="transport-header">Поставщик {i+1}</th>
                          {row.map((val, j) => (
                            <td key={j} className={val > 0 ? 'transport-value' : 'transport-empty'}>
                              {val > 0 ? (
                                <div className="transport-cell-content">
                                  <span className="transport-amount">{val.toFixed(2)}</span>
                                  <span className="transport-cost">× {costs[i][j]}</span>
                                </div>
                              ) : (
                                <span>-</span>
                              )}
                            </td>
                          ))}
                          <td className="transport-supply">{supply[i]}</td>
                        </tr>
                      ))}
                      <tr>
                        <th className="transport-header">Спрос</th>
                        {Array(numConsumers).fill(0).map((_, j) => (
                          <td key={j} className="transport-demand">{demand[j]}</td>
                        ))}
                        <td></td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {result.costCalculation && (
                  <div className="cost-calculation-box">
                    <h4>Расчет общей стоимости</h4>
                    <div className="cost-calculation-steps">
                      {result.costCalculation.map((calc, i) => (
                        <div key={i} className="cost-step">
                          <span className="cost-formula">{calc}</span>
                        </div>
                      ))}
                      <div className="cost-total">
                        <strong>Общая стоимость = {result.sumParts.map(c => c.toFixed(2)).join(' + ')} = {result.totalCost.toFixed(2)}</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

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

export default TransportProblem;

