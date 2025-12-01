// Решение транспортной задачи (метод северо-западного угла и потенциалов)
// CommonJS версия для CLI

function solveTransport(supply, demand, costs) {
  const steps = [];
  const explanations = [];

  if (!supply || !demand || !costs) {
    return {
      error: 'Не все данные введены',
      steps: [],
      explanations: []
    };
  }

  const m = supply.length; // сколько поставщиков
  const n = demand.length; // сколько потребителей
  
  // Сохраняю исходные размеры для расчета стоимости
  const originalM = m;
  const originalN = n;

  // Проверяю баланс: сумма предложения должна равняться сумме спроса
  const totalSupply = supply.reduce((a, b) => a + b, 0);
  const totalDemand = demand.reduce((a, b) => a + b, 0);

  explanations.push(`Проверка баланса: предложение = ${totalSupply}, спрос = ${totalDemand}.`);

  // Балансирую задачу: если предложение больше спроса, добавляю фиктивного потребителя, и наоборот
  let balancedSupply = [...supply];
  let balancedDemand = [...demand];
  let balancedCosts = costs.map(row => [...row]);

  if (totalSupply > totalDemand) {
    balancedDemand.push(totalSupply - totalDemand);
    balancedCosts.forEach(row => row.push(0)); // фиктивный потребитель имеет нулевую стоимость
    explanations.push('Добавлен фиктивный потребитель для балансировки.');
  } else if (totalDemand > totalSupply) {
    balancedSupply.push(totalDemand - totalSupply);
    balancedCosts.push(new Array(balancedDemand.length).fill(0)); // фиктивный поставщик имеет нулевую стоимость
    explanations.push('Добавлен фиктивный поставщик для балансировки.');
  }

  // Начальное решение методом северо-западного угла: начинаю с левого верхнего угла и заполняю по порядку
  let solution = balancedCosts.map(row => new Array(row.length).fill(0));
  let i = 0, j = 0;
  let remainingSupply = [...balancedSupply];
  let remainingDemand = [...balancedDemand];

  explanations.push('Построение начального решения методом северо-западного угла.');

  while (i < balancedSupply.length && j < balancedDemand.length) {
    // Беру минимум из оставшегося предложения и спроса
    const amount = Math.min(remainingSupply[i], remainingDemand[j]);
    solution[i][j] = amount;
    remainingSupply[i] -= amount;
    remainingDemand[j] -= amount;

    explanations.push(`x[${i+1}][${j+1}] = ${amount} (северо-западный угол).`);

    // Перехожу к следующей ячейке: если предложение исчерпано - вниз, если спрос - вправо
    if (remainingSupply[i] === 0) i++;
    if (remainingDemand[j] === 0) j++;
  }

  steps.push({
    step: 'Начальное решение',
    solution: JSON.parse(JSON.stringify(solution)),
    cost: calculateCost(solution, balancedCosts)
  });

  // Метод потенциалов для улучшения решения: ищу отрицательные оценки и перераспределяю груз
  let improved = true;
  let iteration = 0;
  const maxIterations = 50;

  while (improved && iteration < maxIterations) {
    // Вычисляю потенциалы: u[i] для поставщиков, v[j] для потребителей
    // Формула: u[i] + v[j] = costs[i][j] для базисных ячеек (где solution[i][j] > 0)
    let u = new Array(balancedSupply.length).fill(null);
    let v = new Array(balancedDemand.length).fill(null);
    u[0] = 0; // задаю u[0] = 0, остальные вычислю из уравнений

    // Решаю систему уравнений для потенциалов
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < balancedSupply.length; i++) {
        for (let j = 0; j < balancedDemand.length; j++) {
          if (solution[i][j] > 0) { // если ячейка базисная
            if (u[i] !== null && v[j] === null) {
              v[j] = balancedCosts[i][j] - u[i]; // v[j] = costs[i][j] - u[i]
              changed = true;
            } else if (v[j] !== null && u[i] === null) {
              u[i] = balancedCosts[i][j] - v[j]; // u[i] = costs[i][j] - v[j]
              changed = true;
            }
          }
        }
      }
    }

    // Вычисляю оценки для свободных клеток: delta[i][j] = costs[i][j] - u[i] - v[j]
    // Если оценка отрицательная, можно улучшить решение, введя эту ячейку в базис
    let minDelta = 0;
    let minI = -1, minJ = -1;

    for (let i = 0; i < balancedSupply.length; i++) {
      for (let j = 0; j < balancedDemand.length; j++) {
        if (solution[i][j] === 0) { // свободная ячейка
          const delta = balancedCosts[i][j] - (u[i] !== null ? u[i] : 0) - (v[j] !== null ? v[j] : 0);
          if (delta < minDelta) {
            minDelta = delta;
            minI = i;
            minJ = j;
          }
        }
      }
    }

    // Если все оценки неотрицательные - решение оптимально!
    if (minDelta >= -1e-10) {
      improved = false;
      explanations.push(`Итерация ${iteration}: все оценки неотрицательны, решение оптимально.`);
      break;
    }

    explanations.push(`Итерация ${iteration}: найдена отрицательная оценка Δ[${minI+1}][${minJ+1}] = ${minDelta.toFixed(4)}.`);

    // Ищу цикл перераспределения: нужно найти замкнутый путь по базисным ячейкам
    const cycle = findCycle(solution, minI, minJ);
    if (cycle.length === 0 || cycle.length < 4) {
      explanations.push(`Цикл не найден или слишком короткий (длина: ${cycle.length}).`);
      improved = false;
      break;
    }
    
    explanations.push(`Найден цикл: ${cycle.map(([i, j]) => `[${i+1},${j+1}]`).join(' -> ')}.`);

    // Нахожу минимальное значение в отрицательных вершинах цикла (где вычитаю)
    let minAmount = Infinity;
    for (let k = 1; k < cycle.length; k += 2) {
      const [ci, cj] = cycle[k];
      minAmount = Math.min(minAmount, solution[ci][cj]);
    }

    // Перераспределяю: в четных вершинах цикла прибавляю, в нечетных - вычитаю
    for (let k = 0; k < cycle.length; k++) {
      const [ci, cj] = cycle[k];
      if (k % 2 === 0) {
        solution[ci][cj] += minAmount; // прибавляю
      } else {
        solution[ci][cj] -= minAmount; // вычитаю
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

  // Обрезаю решение до исходных размеров (убираю фиктивные строки/столбцы)
  const finalSolution = solution.slice(0, originalM).map(row => row.slice(0, originalN));
  
  // Использую исходные стоимости для расчета
  const totalCost = calculateCost(finalSolution, costs);

  explanations.push(`Оптимальное решение найдено. Общая стоимость: ${totalCost.toFixed(2)}.`);

  return {
    solution: finalSolution,
    totalCost: totalCost,
    steps: steps,
    explanations: explanations
  };
}

// Вычисляю общую стоимость: суммирую все перевозки, умноженные на их стоимость
function calculateCost(solution, costs) {
  let cost = 0;
  for (let i = 0; i < solution.length; i++) {
    for (let j = 0; j < solution[i].length; j++) {
      cost += solution[i][j] * costs[i][j];
    }
  }
  return cost;
}

// Ищу цикл перераспределения: начинаю с новой ячейки, ищу путь по базисным ячейкам, который вернется обратно
// Цикл должен быть замкнутым: новая ячейка -> базисная -> базисная -> ... -> обратно к новой
// Использую рекурсивный поиск в глубину с чередованием направления
function findCycle(solution, startI, startJ) {
  const m = solution.length;
  const n = solution[0].length;
  
  // Рекурсивная функция для поиска цикла
  function dfs(path, moveHorizontally) {
    const [lastI, lastJ] = path[path.length - 1];
    
    // Если вернулись к началу и путь длиннее 1 - цикл найден
    if (path.length > 1 && lastI === startI && lastJ === startJ) {
      return path;
    }
    
    // Ограничение глубины, чтобы избежать бесконечной рекурсии
    if (path.length > m + n + 2) {
      return null;
    }
    
    if (moveHorizontally) {
      // Двигаюсь горизонтально: ищу базисные ячейки в текущей строке
      for (let j = 0; j < n; j++) {
        if (j !== lastJ && solution[lastI][j] > 0) {
          // Проверяю, не посещали ли уже эту ячейку (кроме начала)
          const isVisited = path.some(([pi, pj], idx) => 
            pi === lastI && pj === j && idx > 0
          );
          
          if (!isVisited) {
            const newPath = [...path, [lastI, j]];
            const result = dfs(newPath, false); // следующее движение - вертикальное
            if (result) return result;
          }
        }
      }
    } else {
      // Двигаюсь вертикально: ищу базисные ячейки в текущем столбце
      for (let i = 0; i < m; i++) {
        if (i !== lastI && solution[i][lastJ] > 0) {
          // Проверяю, не посещали ли уже эту ячейку (кроме начала)
          const isVisited = path.some(([pi, pj], idx) => 
            pi === i && pj === lastJ && idx > 0
          );
          
          if (!isVisited) {
            const newPath = [...path, [i, lastJ]];
            const result = dfs(newPath, true); // следующее движение - горизонтальное
            if (result) return result;
          }
        }
      }
    }
    
    return null;
  }
  
  // Начинаю поиск: сначала двигаюсь горизонтально (ищу базисные ячейки в строке startI)
  let cycle = dfs([[startI, startJ]], true);
  
  // Если не нашел горизонтально, пробую вертикально
  if (!cycle) {
    cycle = dfs([[startI, startJ]], false);
  }
  
  return cycle || [];
}

function generateTransportProblem() {
  const m = Math.floor(Math.random() * 2) + 2; // 2-3 поставщика
  const n = Math.floor(Math.random() * 2) + 2; // 2-3 потребителя

  const supply = Array(m).fill(0).map(() => Math.floor(Math.random() * 50) + 20);
  const demand = Array(n).fill(0).map(() => Math.floor(Math.random() * 50) + 20);
  
  // Балансирую задачу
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

module.exports = { solveTransport, generateTransportProblem };

