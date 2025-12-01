// Симплекс-метод для решения задач линейного программирования

function solveSimplex(c, A, b, maximize = true) {
  const steps = [];
  const explanations = [];
  
  if (!c || !A || !b) {
    return {
      error: 'Не все данные введены',
      steps: [],
      explanations: []
    };
  }

  const m = A.length; // сколько ограничений
  const n = c.length; // сколько переменных

  // Создаю таблицу: к каждой строке ограничений добавляю единичную матрицу (slack-переменные) и правую часть
  let table = [];
  
  for (let i = 0; i < m; i++) {
    let row = [...A[i]]; // копирую коэффициенты ограничения
    // добавляю единичную матрицу для slack-переменных (в строке i на позиции i ставим 1, остальные 0)
    for (let j = 0; j < m; j++) {
      row.push(i === j ? 1 : 0);
    }
    row.push(b[i]); // добавляю правую часть ограничения
    table.push(row);
  }

  // Создаю строку Z (целевая функция): сначала коэффициенты функции, потом нули для slack, потом 0 для правой части
  let zRow = [...c];
  for (let i = 0; i < m; i++) {
    zRow.push(0); // slack-переменные в целевой функции равны нулю
  }
  zRow.push(0); // правая часть
  
  // Если минимизация, то умножаю на -1 (чтобы превратить в максимизацию)
  if (!maximize) {
    zRow = zRow.map(x => -x);
  }

  // Изначально в базисе slack-переменные (они идут после основных переменных)
  let basis = [];
  for (let i = 0; i < m; i++) {
    basis.push(n + i); // n+0, n+1, n+2... это индексы slack-переменных
  }

  let iteration = 0;
  const maxIterations = 100;

  explanations.push('Инициализация: создана начальная симплекс-таблица с базисными переменными (slack variables).');

  while (iteration < maxIterations) {
    // Сохраняю текущее состояние таблицы, чтобы потом можно было посмотреть все итерации
    steps.push({
      iteration: iteration,
      table: JSON.parse(JSON.stringify(table)),
      zRow: JSON.parse(JSON.stringify(zRow)),
      basis: [...basis]
    });

    // Проверяю, оптимально ли решение: смотрю на строку Z, если все числа положительные или нули - значит готово!
    let minZ = Math.min(...zRow.slice(0, -1));
    if (minZ >= -1e-10) {
      explanations.push(`Итерация ${iteration}: решение оптимально. Все коэффициенты в строке Z неотрицательны.`);
      break;
    }

    // Ищу разрешающий столбец - это столбец с самым маленьким отрицательным числом в строке Z
    let pivotCol = 0;
    for (let j = 0; j < zRow.length - 1; j++) {
      if (zRow[j] < zRow[pivotCol]) {
        pivotCol = j;
      }
    }

    explanations.push(`Итерация ${iteration}: выбран разрешающий столбец ${pivotCol + 1} (минимальный коэффициент в строке Z: ${zRow[pivotCol].toFixed(4)}).`);

    // Ищу разрешающую строку: делю правую часть (столбец b) на числа в разрешающем столбце, беру строку с минимальным положительным отношением
    let pivotRow = -1;
    let minRatio = Infinity;
    
    for (let i = 0; i < m; i++) {
      if (table[i][pivotCol] > 1e-10) { // проверяю, что число в столбце положительное
        let ratio = table[i][table[i].length - 1] / table[i][pivotCol]; // делю b на число в столбце
        if (ratio >= 0 && ratio < minRatio) {
          minRatio = ratio;
          pivotRow = i;
        }
      }
    }

    // Если не нашла разрешающую строку (все числа в столбце отрицательные или нули) - задача неограничена
    if (pivotRow === -1) {
      explanations.push('Задача неограничена - нет ограничений на выбранную переменную.');
      return {
        error: 'Задача неограничена',
        steps: steps,
        explanations: explanations
      };
    }

    explanations.push(`Выбрана разрешающая строка ${pivotRow + 1} (минимальное отношение: ${minRatio.toFixed(4)}).`);

    // Обновляю базис: переменная из разрешающего столбца входит в базис, заменяет ту, что была в разрешающей строке
    basis[pivotRow] = pivotCol;

    // Нашла разрешающий элемент - это число на пересечении разрешающей строки и столбца
    let pivot = table[pivotRow][pivotCol];
    
    // Шаг 1: делю всю разрешающую строку на разрешающий элемент, чтобы получить единицу в разрешающем элементе
    for (let j = 0; j < table[pivotRow].length; j++) {
      table[pivotRow][j] /= pivot;
    }

    // Шаг 2: обновляю все остальные строки - вычитаю разрешающую строку, умноженную на число в разрешающем столбце
    // Так обнуляю все числа в разрешающем столбце, кроме разрешающего элемента (там будет единица)
    for (let i = 0; i < m; i++) {
      if (i !== pivotRow) {
        let factor = table[i][pivotCol]; // число в разрешающем столбце для этой строки
        for (let j = 0; j < table[i].length; j++) {
          table[i][j] -= factor * table[pivotRow][j]; // вычитаю разрешающую строку, умноженную на factor
        }
      }
    }

    // Шаг 3: обновляю строку Z - тоже вычитаю разрешающую строку, умноженную на число в разрешающем столбце строки Z
    let zFactor = zRow[pivotCol];
    for (let j = 0; j < zRow.length; j++) {
      zRow[j] -= zFactor * table[pivotRow][j];
    }

    explanations.push(`Выполнено преобразование: переменная x${pivotCol + 1} введена в базис, x${basis[pivotRow] + 1} выведена.`);

    iteration++;
  }

  // Читаю ответ: смотрю, какие переменные в базисе, их значения беру из столбца b (последний столбец)
  let result = new Array(n).fill(0);
  for (let i = 0; i < m; i++) {
    if (basis[i] < n) { // если переменная в базисе - это основная переменная (не slack)
      result[basis[i]] = table[i][table[i].length - 1]; // её значение в столбце b
    }
  }

  // Оптимальное значение функции беру из строки Z, из самого правого столбца (b), но со знаком минус
  let optimalValue = -zRow[zRow.length - 1];
  if (!maximize) {
    optimalValue = -optimalValue; // если была минимизация, меняю знак обратно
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

function generateSimplexProblem() {
  const n = Math.floor(Math.random() * 3) + 2;
  const m = Math.floor(Math.random() * 2) + 2;

  const c = Array(n).fill(0).map(() => Math.floor(Math.random() * 10) + 1);
  const A = Array(m).fill(0).map(() => 
    Array(n).fill(0).map(() => Math.floor(Math.random() * 10) + 1)
  );
  const b = Array(m).fill(0).map(() => Math.floor(Math.random() * 50) + 20);

  return {
    c: c,
    A: A,
    b: b,
    maximize: true,
    description: `Найти максимум функции Z = ${c.map((val, i) => `${val}x${i+1}`).join(' + ')} при ограничениях:\n${A.map((row, i) => `${row.map((val, j) => `${val}x${j+1}`).join(' + ')} ≤ ${b[i]}`).join('\n')}`
  };
}

module.exports = { solveSimplex, generateSimplexProblem };

