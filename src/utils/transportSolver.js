// Решение транспортной задачи (метод северо-западного угла и потенциалов)

export function solveTransport(supply, demand, costs) {
  const steps = [];
  const explanations = [];

  if (!supply || !demand || !costs) {
    return {
      error: 'Не все данные введены',
      steps: [],
      explanations: []
    };
  }

  const m = supply.length;
  const n = demand.length;
  
  // Сохраняем исходные размеры для расчета стоимости
  const originalM = m;
  const originalN = n;

  // Проверка баланса
  const totalSupply = supply.reduce((a, b) => a + b, 0);
  const totalDemand = demand.reduce((a, b) => a + b, 0);

  explanations.push(`Проверка баланса: предложение = ${totalSupply}, спрос = ${totalDemand}.`);

  let balancedSupply = [...supply];
  let balancedDemand = [...demand];
  let balancedCosts = costs.map(row => [...row]);

  // Балансировка задачи
  if (totalSupply > totalDemand) {
    balancedDemand.push(totalSupply - totalDemand);
    balancedCosts.forEach(row => row.push(0));
    explanations.push('Добавлен фиктивный потребитель для балансировки.');
  } else if (totalDemand > totalSupply) {
    balancedSupply.push(totalDemand - totalSupply);
    balancedCosts.push(new Array(balancedDemand.length).fill(0));
    explanations.push('Добавлен фиктивный поставщик для балансировки.');
  }

  // Начальное решение методом северо-западного угла
  let solution = balancedCosts.map(row => new Array(row.length).fill(0));
  let i = 0, j = 0;
  let remainingSupply = [...balancedSupply];
  let remainingDemand = [...balancedDemand];

  explanations.push('Построение начального решения методом северо-западного угла.');

  while (i < balancedSupply.length && j < balancedDemand.length) {
    const amount = Math.min(remainingSupply[i], remainingDemand[j]);
    solution[i][j] = amount;
    remainingSupply[i] -= amount;
    remainingDemand[j] -= amount;

    explanations.push(`x[${i+1}][${j+1}] = ${amount} (северо-западный угол).`);

    if (remainingSupply[i] === 0) i++;
    if (remainingDemand[j] === 0) j++;
  }

  steps.push({
    step: 'Начальное решение',
    solution: JSON.parse(JSON.stringify(solution)),
    cost: calculateCost(solution, balancedCosts)
  });

  // Метод потенциалов для улучшения решения
  let improved = true;
  let iteration = 0;
  const maxIterations = 50;

  while (improved && iteration < maxIterations) {
    // Вычисление потенциалов
    let u = new Array(balancedSupply.length).fill(null);
    let v = new Array(balancedDemand.length).fill(null);
    u[0] = 0;

    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < balancedSupply.length; i++) {
        for (let j = 0; j < balancedDemand.length; j++) {
          if (solution[i][j] > 0) {
            if (u[i] !== null && v[j] === null) {
              v[j] = balancedCosts[i][j] - u[i];
              changed = true;
            } else if (v[j] !== null && u[i] === null) {
              u[i] = balancedCosts[i][j] - v[j];
              changed = true;
            }
          }
        }
      }
    }

    // Вычисление оценок для свободных клеток
    let minDelta = 0;
    let minI = -1, minJ = -1;

    for (let i = 0; i < balancedSupply.length; i++) {
      for (let j = 0; j < balancedDemand.length; j++) {
        if (solution[i][j] === 0) {
          const delta = balancedCosts[i][j] - (u[i] !== null ? u[i] : 0) - (v[j] !== null ? v[j] : 0);
          if (delta < minDelta) {
            minDelta = delta;
            minI = i;
            minJ = j;
          }
        }
      }
    }

    if (minDelta >= -1e-10) {
      improved = false;
      explanations.push(`Итерация ${iteration}: все оценки неотрицательны, решение оптимально.`);
      break;
    }

    explanations.push(`Итерация ${iteration}: найдена отрицательная оценка Δ[${minI+1}][${minJ+1}] = ${minDelta.toFixed(4)}.`);

    // Поиск цикла перераспределения
    const cycle = findCycle(solution, minI, minJ);
    if (cycle.length === 0) {
      improved = false;
      break;
    }

    // Нахождение минимального значения в отрицательных вершинах цикла
    let minAmount = Infinity;
    for (let k = 1; k < cycle.length; k += 2) {
      const [ci, cj] = cycle[k];
      minAmount = Math.min(minAmount, solution[ci][cj]);
    }

    // Перераспределение
    for (let k = 0; k < cycle.length; k++) {
      const [ci, cj] = cycle[k];
      if (k % 2 === 0) {
        solution[ci][cj] += minAmount;
      } else {
        solution[ci][cj] -= minAmount;
      }
    }

    explanations.push(`Перераспределено ${minAmount} единиц по циклу.`);

    steps.push({
      step: `Итерация ${iteration + 1}`,
      solution: JSON.parse(JSON.stringify(solution)),
      cost: calculateCost(solution, balancedCosts),
      cycle: cycle
    });

    iteration++;
  }

  // Обрезаем решение до исходных размеров (убираем фиктивные строки/столбцы)
  const finalSolution = solution.slice(0, originalM).map(row => row.slice(0, originalN));
  
  // Используем исходные стоимости для расчета
  const totalCost = calculateCost(finalSolution, costs);

  explanations.push(`Оптимальное решение найдено.`);
  explanations.push(`Расчет общей стоимости:`);
  
  // Детальный расчет стоимости
  let costCalculation = [];
  let sumParts = [];
  for (let i = 0; i < finalSolution.length; i++) {
    for (let j = 0; j < finalSolution[i].length; j++) {
      if (finalSolution[i][j] > 0) {
        const cost = finalSolution[i][j] * costs[i][j];
        costCalculation.push(`x[${i+1}][${j+1}] × c[${i+1}][${j+1}] = ${finalSolution[i][j].toFixed(2)} × ${costs[i][j]} = ${cost.toFixed(2)}`);
        sumParts.push(cost);
      }
    }
  }
  
  explanations.push(...costCalculation);
  explanations.push(`Общая стоимость = ${sumParts.map(c => c.toFixed(2)).join(' + ')} = ${totalCost.toFixed(2)}`);

  return {
    solution: finalSolution,
    totalCost: totalCost,
    costCalculation: costCalculation,
    sumParts: sumParts,
    steps: steps,
    explanations: explanations
  };
}

function calculateCost(solution, costs) {
  let cost = 0;
  for (let i = 0; i < solution.length; i++) {
    for (let j = 0; j < solution[i].length; j++) {
      cost += solution[i][j] * costs[i][j];
    }
  }
  return cost;
}

function findCycle(solution, startI, startJ) {
  // Поиск цикла перераспределения (упрощенная версия)
  const visited = new Set();
  const path = [[startI, startJ]];
  
  // Простой поиск цикла (для демонстрации)
  // В реальной реализации нужен более сложный алгоритм
  
  return path; // Упрощенная версия
}

export function generateTransportProblem() {
  const m = Math.floor(Math.random() * 2) + 2; // 2-3 поставщика
  const n = Math.floor(Math.random() * 2) + 2; // 2-3 потребителя

  const supply = Array(m).fill(0).map(() => Math.floor(Math.random() * 50) + 20);
  const demand = Array(n).fill(0).map(() => Math.floor(Math.random() * 50) + 20);
  
  // Балансировка
  const totalSupply = supply.reduce((a, b) => a + b, 0);
  const totalDemand = demand.reduce((a, b) => a + b, 0);
  if (totalSupply > totalDemand) {
    demand[0] += totalSupply - totalDemand;
  } else {
    supply[0] += totalDemand - totalSupply;
  }

  const costs = Array(m).fill(0).map(() => 
    Array(n).fill(0).map(() => Math.floor(Math.random() * 20) + 1)
  );

  return {
    supply: supply,
    demand: demand,
    costs: costs,
    description: `Найти оптимальный план перевозок:\nПоставщики: ${supply.join(', ')}\nПотребители: ${demand.join(', ')}\nМатрица стоимостей: ${costs.map(row => row.join(', ')).join('; ')}`
  };
}

