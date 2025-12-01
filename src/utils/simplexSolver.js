// Симплекс-метод для решения задач линейного программирования

export function solveSimplex(c, A, b, maximize = true) {
  const steps = [];
  const explanations = [];
  
  // Проверка входных данных
  if (!c || !A || !b) {
    return {
      error: 'Не все данные введены',
      steps: [],
      explanations: []
    };
  }

  const m = A.length; // количество ограничений
  const n = c.length; // количество переменных

  // Создание начальной симплекс-таблицы
  let table = [];
  
  // Добавляем базисные переменные (slack variables)
  for (let i = 0; i < m; i++) {
    let row = [...A[i]];
    // Добавляем единичную матрицу для slack переменных
    for (let j = 0; j < m; j++) {
      row.push(i === j ? 1 : 0);
    }
    row.push(b[i]); // правая часть
    table.push(row);
  }

  // Строка целевой функции
  let zRow = [...c];
  for (let i = 0; i < m; i++) {
    zRow.push(0);
  }
  zRow.push(0);
  
  if (!maximize) {
    zRow = zRow.map(x => -x);
  }

  // Базисные переменные
  let basis = [];
  for (let i = 0; i < m; i++) {
    basis.push(n + i); // slack переменные
  }

  let iteration = 0;
  const maxIterations = 100;

  explanations.push('Инициализация: создана начальная симплекс-таблица с базисными переменными (slack variables).');

  while (iteration < maxIterations) {
    steps.push({
      iteration: iteration,
      table: JSON.parse(JSON.stringify(table)),
      zRow: JSON.parse(JSON.stringify(zRow)),
      basis: [...basis]
    });

    // Проверка оптимальности
    let minZ = Math.min(...zRow.slice(0, -1));
    if (minZ >= -1e-10) {
      explanations.push(`Итерация ${iteration}: решение оптимально. Все коэффициенты в строке Z неотрицательны.`);
      break;
    }

    // Выбор разрешающего столбца (минимальный отрицательный в zRow)
    let pivotCol = 0;
    for (let j = 0; j < zRow.length - 1; j++) {
      if (zRow[j] < zRow[pivotCol]) {
        pivotCol = j;
      }
    }

    explanations.push(`Итерация ${iteration}: выбран разрешающий столбец ${pivotCol + 1} (минимальный коэффициент в строке Z: ${zRow[pivotCol].toFixed(4)}).`);

    // Выбор разрешающей строки (минимальное отношение)
    let pivotRow = -1;
    let minRatio = Infinity;
    
    for (let i = 0; i < m; i++) {
      if (table[i][pivotCol] > 1e-10) {
        let ratio = table[i][table[i].length - 1] / table[i][pivotCol];
        if (ratio >= 0 && ratio < minRatio) {
          minRatio = ratio;
          pivotRow = i;
        }
      }
    }

    if (pivotRow === -1) {
      explanations.push('Задача неограничена - нет ограничений на выбранную переменную.');
      return {
        error: 'Задача неограничена',
        steps: steps,
        explanations: explanations
      };
    }

    explanations.push(`Выбрана разрешающая строка ${pivotRow + 1} (минимальное отношение: ${minRatio.toFixed(4)}).`);

    // Обновление базиса
    basis[pivotRow] = pivotCol;

    // Приведение к единичному виду
    let pivot = table[pivotRow][pivotCol];
    
    // Нормализация разрешающей строки
    for (let j = 0; j < table[pivotRow].length; j++) {
      table[pivotRow][j] /= pivot;
    }

    // Обновление остальных строк
    for (let i = 0; i < m; i++) {
      if (i !== pivotRow) {
        let factor = table[i][pivotCol];
        for (let j = 0; j < table[i].length; j++) {
          table[i][j] -= factor * table[pivotRow][j];
        }
      }
    }

    // Обновление строки Z
    let zFactor = zRow[pivotCol];
    for (let j = 0; j < zRow.length; j++) {
      zRow[j] -= zFactor * table[pivotRow][j];
    }

    explanations.push(`Выполнено преобразование: переменная x${pivotCol + 1} введена в базис, x${basis[pivotRow] + 1} выведена.`);

    iteration++;
  }

  // Вычисление результата
  let result = new Array(n).fill(0);
  for (let i = 0; i < m; i++) {
    if (basis[i] < n) {
      result[basis[i]] = table[i][table[i].length - 1];
    }
  }

  let optimalValue = -zRow[zRow.length - 1];
  if (!maximize) {
    optimalValue = -optimalValue;
  }

  explanations.push(`Оптимальное решение найдено: Z = ${optimalValue.toFixed(4)}`);

  return {
    result: result,
    optimalValue: optimalValue,
    steps: steps,
    explanations: explanations,
    finalTable: table,
    finalZRow: zRow,
    basis: basis
  };
}

export function generateSimplexProblem() {
  const n = Math.floor(Math.random() * 3) + 2; // 2-4 переменных
  const m = Math.floor(Math.random() * 2) + 2; // 2-3 ограничения

  // Генерация целевой функции
  const c = Array(n).fill(0).map(() => Math.floor(Math.random() * 10) + 1);

  // Генерация ограничений
  const A = Array(m).fill(0).map(() => 
    Array(n).fill(0).map(() => Math.floor(Math.random() * 10) + 1)
  );

  // Генерация правых частей
  const b = Array(m).fill(0).map(() => Math.floor(Math.random() * 50) + 20);

  return {
    c: c,
    A: A,
    b: b,
    maximize: true,
    description: `Найти максимум функции Z = ${c.map((val, i) => `${val}x${i+1}`).join(' + ')} при ограничениях:\n${A.map((row, i) => `${row.map((val, j) => `${val}x${j+1}`).join(' + ')} ≤ ${b[i]}`).join('\n')}`
  };
}



