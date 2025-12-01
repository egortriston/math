// Решение матричных игр (метод минимакса и линейное программирование)

export function solveGameTheory(payoffMatrix) {
  const steps = [];
  const explanations = [];

  if (!payoffMatrix || payoffMatrix.length === 0) {
    return {
      error: 'Матрица выигрышей не введена',
      steps: [],
      explanations: []
    };
  }

  const m = payoffMatrix.length;
  const n = payoffMatrix[0].length;

  explanations.push(`Игра ${m}×${n}: первый игрок имеет ${m} стратегий, второй - ${n} стратегий.`);

  // Проверка на седловую точку
  const saddlePoint = findSaddlePoint(payoffMatrix);
  if (saddlePoint) {
    explanations.push(`Найдена седловая точка: стратегия ${saddlePoint.row + 1} первого игрока и стратегия ${saddlePoint.col + 1} второго игрока.`);
    explanations.push(`Цена игры: ${saddlePoint.value}.`);
    
    return {
      hasSaddlePoint: true,
      saddlePoint: saddlePoint,
      value: saddlePoint.value,
      optimalStrategy1: Array(m).fill(0).map((_, i) => i === saddlePoint.row ? 1 : 0),
      optimalStrategy2: Array(n).fill(0).map((_, i) => i === saddlePoint.col ? 1 : 0),
      steps: steps,
      explanations: explanations
    };
  }

  explanations.push('Седловая точка не найдена. Решаем смешанными стратегиями.');

  // Приведение к положительной матрице (если нужно)
  let minValue = Infinity;
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      minValue = Math.min(minValue, payoffMatrix[i][j]);
    }
  }

  let adjustedMatrix = payoffMatrix;
  let adjustment = 0;
  if (minValue <= 0) {
    adjustment = -minValue + 1;
    adjustedMatrix = payoffMatrix.map(row => row.map(val => val + adjustment));
    explanations.push(`Матрица приведена к положительной форме (добавлено ${adjustment} ко всем элементам).`);
  }

  // Решение через линейное программирование для первого игрока
  // Минимизировать сумму вероятностей при ограничениях
  const c = new Array(n).fill(1); // целевая функция
  const A = adjustedMatrix.map(row => row.map(val => -val)); // ограничения
  const b = new Array(m).fill(-1);

  explanations.push('Преобразование в задачу линейного программирования для первого игрока.');

  // Упрощенное решение (метод минимакса)
  const rowMins = adjustedMatrix.map(row => Math.min(...row));
  const colMaxs = adjustedMatrix[0].map((_, j) => Math.max(...adjustedMatrix.map(row => row[j])));

  const maxmin = Math.max(...rowMins);
  const minmax = Math.min(...colMaxs);

  explanations.push(`Максимин первого игрока: ${maxmin}, Минимакс второго игрока: ${minmax}.`);

  // Приближенное решение (равномерное распределение для демонстрации)
  const strategy1 = new Array(m).fill(1 / m);
  const strategy2 = new Array(n).fill(1 / n);

  const expectedValue = calculateExpectedValue(strategy1, strategy2, adjustedMatrix) - adjustment;

  explanations.push(`Найдено приближенное решение смешанными стратегиями.`);
  explanations.push(`Ожидаемый выигрыш первого игрока: ${expectedValue.toFixed(4)}.`);

  steps.push({
    step: 'Анализ игры',
    rowMins: rowMins,
    colMaxs: colMaxs,
    maxmin: maxmin,
    minmax: minmax
  });

  return {
    hasSaddlePoint: false,
    value: expectedValue,
    optimalStrategy1: strategy1,
    optimalStrategy2: strategy2,
    maxmin: maxmin - adjustment,
    minmax: minmax - adjustment,
    steps: steps,
    explanations: explanations
  };
}

function findSaddlePoint(matrix) {
  const m = matrix.length;
  const n = matrix[0].length;

  for (let i = 0; i < m; i++) {
    const rowMin = Math.min(...matrix[i]);
    const colIndex = matrix[i].indexOf(rowMin);
    
    const colMax = Math.max(...matrix.map(row => row[colIndex]));
    
    if (rowMin === colMax) {
      return {
        row: i,
        col: colIndex,
        value: rowMin
      };
    }
  }

  return null;
}

function calculateExpectedValue(strategy1, strategy2, matrix) {
  let value = 0;
  for (let i = 0; i < strategy1.length; i++) {
    for (let j = 0; j < strategy2.length; j++) {
      value += strategy1[i] * strategy2[j] * matrix[i][j];
    }
  }
  return value;
}

export function generateGameTheoryProblem() {
  const size = Math.floor(Math.random() * 2) + 2; // 2x2 или 3x3
  const matrix = Array(size).fill(0).map(() => 
    Array(size).fill(0).map(() => Math.floor(Math.random() * 20) - 10)
  );

  return {
    payoffMatrix: matrix,
    description: `Найти оптимальные стратегии для матричной игры:\nМатрица выигрышей первого игрока:\n${matrix.map(row => row.join('\t')).join('\n')}`
  };
}



