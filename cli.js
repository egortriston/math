#!/usr/bin/env node

const readline = require('readline');
const { solveSimplex, generateSimplexProblem } = require('./utils-cli/simplexSolver');
const { solveTransport, generateTransportProblem } = require('./utils-cli/transportSolver');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

function printSeparator() {
  console.log('\n' + '='.repeat(60) + '\n');
}

function printResult(result, title) {
  printSeparator();
  console.log(`\n${title}`);
  printSeparator();
  
  if (result.error) {
    console.log(`Ошибка: ${result.error}\n`);
    return;
  }
  
  if (result.explanations) {
    result.explanations.forEach(exp => console.log(exp));
  }
  
  if (result.result) {
    console.log('\nРезультат:');
    if (Array.isArray(result.result)) {
      result.result.forEach((val, i) => {
        console.log(`  x${i+1} = ${val.toFixed(4)}`);
      });
    } else {
      console.log(`  ${JSON.stringify(result.result)}`);
    }
  }
  
  if (result.optimalValue !== undefined) {
    console.log(`\nОптимальное значение: ${result.optimalValue.toFixed(4)}`);
  }
  
  if (result.totalCost !== undefined) {
    console.log(`\nОбщая стоимость: ${result.totalCost.toFixed(2)}`);
  }
  
  if (result.value !== undefined) {
    console.log(`\nЗначение функции: ${result.value.toFixed(4)}`);
  }
  
  if (result.criticalPoints) {
    console.log('\nКритические точки:');
    result.criticalPoints.forEach((point, i) => {
      console.log(`\n  Точка ${i+1}: (${point.x1.toFixed(3)}, ${point.x2.toFixed(3)})`);
      console.log(`    Тип: ${point.type}`);
      console.log(`    λ = ${point.lambda.toFixed(4)}`);
      console.log(`    f(x*) = ${point.fValue.toFixed(3)}`);
    });
  }
  
  console.log('\n');
}

function printTable(table, headers, iteration) {
  console.log(`\nИтерация ${iteration}:`);
  console.log('─'.repeat(100));
  
  // Заголовок
  let headerStr = '';
  headers.forEach(h => {
    headerStr += h.padEnd(12);
  });
  console.log(headerStr);
  console.log('─'.repeat(100));
  
  // Строки таблицы
  for (let i = 0; i < table.length; i++) {
    let rowStr = '';
    table[i].forEach(val => {
      if (typeof val === 'string') {
        rowStr += val.padEnd(12);
      } else {
        rowStr += val.toFixed(4).padEnd(12);
      }
    });
    console.log(rowStr);
  }
  console.log('─'.repeat(100));
}

function parseVariableName(varName) {
  // Парсит имена переменных типа x1, u1, w1 и возвращает индекс
  const match = varName.match(/([a-z]+)(\d+)/i);
  if (!match) return -1;
  const letter = match[1].toLowerCase();
  const num = parseInt(match[2]);
  
  // Создаем маппинг: x -> 0, w -> 1, u -> 2 и т.д.
  const letterMap = {};
  let index = 0;
  return { letter, num, index: num - 1 };
}

async function simplexMenu() {
  console.log('\nСимплекс-метод\n');
  console.log('Введите симплекс-таблицу:');
  console.log('Формат: элементы через пробел, строки через точку с запятой');
  
  console.log('\nВведите все строки таблицы (элементы через пробел, строки через ;):');
  const tableInput = await question('Таблица: ');
  
  // Парсим строки
  const rows = tableInput.split(';').map(row => row.trim()).filter(row => row !== '');
  if (rows.length === 0) {
    console.log('\nОшибка: Не введены строки таблицы');
    return;
  }
  
  const tableRows = [];
  
  for (const row of rows) {
    const parts = row.trim().split(/\s+/);
    // Проверяем, является ли первый элемент числом или строкой
    const firstPart = parts[0];
    const isNumber = !isNaN(parseFloat(firstPart)) && isFinite(firstPart);
    
    if (isNumber) {
      // Если первый элемент - число, это строка ограничения без базисной переменной
      const values = parts.map(x => parseFloat(x.trim()));
      tableRows.push([null, ...values]); // null будет заменен на базисную переменную
    } else {
      // Если первый элемент - строка, это базисная переменная
      const basisVar = firstPart;
      const values = parts.slice(1).map(x => parseFloat(x.trim()));
      tableRows.push([basisVar, ...values]);
    }
  }
  
  // Проверяем, что все строки имеют одинаковую длину
  const firstRowLength = tableRows[0].length;
  for (let i = 1; i < tableRows.length; i++) {
    if (tableRows[i].length !== firstRowLength) {
      console.log(`\nОшибка: Строка ${i + 1} имеет неправильное количество элементов`);
      return;
    }
  }
  
  // Автоматически определяем заголовки
  // Первый столбец - Базис, последний - b, остальные - переменные
  const numCols = firstRowLength;
  const headers = ['Базис'];
  for (let i = 1; i < numCols - 1; i++) {
    headers.push(`v${i}`);
  }
  headers.push('b');
  
  // Разделяем строку F и остальные строки
  // Сначала ищем явно помеченную строку F
  let fRowIndex = tableRows.findIndex(row => row[0] && (row[0].toUpperCase() === 'F' || row[0].toUpperCase() === 'Z'));
  
  // Если не найдена, берем последнюю строку как F (даже если она начинается с числа)
  if (fRowIndex === -1) {
    fRowIndex = tableRows.length - 1;
    tableRows[fRowIndex][0] = 'F';
  }
  
  const fRow = tableRows.splice(fRowIndex, 1)[0];
  const table = tableRows;
  
  // Автоматически определяем базисные переменные для строк без них
  // Ищем единичные столбцы (столбцы с одной единицей и остальными нулями)
  const numRows = table.length;
  
  for (let i = 0; i < table.length; i++) {
    if (table[i][0] === null) {
      // Ищем единичный столбец для этой строки
      let foundBasis = false;
      for (let col = 1; col < numCols - 1; col++) {
        // Проверяем, является ли этот столбец единичным для этой строки
        const val = table[i][col];
        if (Math.abs(val - 1) < 1e-10) {
          // Проверяем, что в остальных строках этого столбца нули
          let isUnit = true;
          for (let row = 0; row < numRows; row++) {
            if (row !== i && Math.abs(table[row][col]) > 1e-10) {
              isUnit = false;
              break;
            }
          }
          
          if (isUnit) {
            table[i][0] = headers[col];
            foundBasis = true;
            break;
          }
        }
      }
      
      // Если не нашли единичный столбец, используем v3, v4, v5... по порядку
      if (!foundBasis) {
        // Ищем первый свободный номер переменной
        const usedVars = table.filter(r => r[0] !== null).map(r => r[0]);
        let varNum = numCols - 1; // начинаем с v3, v4 и т.д.
        while (usedVars.includes(`v${varNum}`)) {
          varNum++;
        }
        table[i][0] = `v${varNum}`;
      }
    }
  }
  
  // Парсим базисные переменные
  const basis = table.map(row => row[0]);
  
  console.log('\n' + '='.repeat(100));
  console.log('РЕШЕНИЕ СИМПЛЕКС-МЕТОДОМ');
  console.log('='.repeat(100));
  
  // Начальная таблица
  const initialTable = table.map(row => [...row]);
  initialTable.push([fRow[0], ...fRow.slice(1)]);
  printTable(initialTable, headers, 0);
  
  // Итерации
  let currentTable = table.map(row => row.slice(1).map(x => typeof x === 'string' ? parseFloat(x) : x));
  let currentFRow = fRow.slice(1).map(x => typeof x === 'string' ? parseFloat(x) : x);
  let currentBasis = [...basis];
  let iteration = 0;
  const maxIterations = 100;
  
  while (iteration < maxIterations) {
    // Проверка оптимальности (ищем минимальный отрицательный в строке F, исключая последний столбец b)
    const fRowWithoutB = currentFRow.slice(0, -1);
    const minF = Math.min(...fRowWithoutB);
    
    if (minF >= -1e-10) {
      console.log('\nРешение оптимально. Все коэффициенты в строке F неотрицательны.');
      break;
    }
    
    // Выбор разрешающего столбца (минимальный отрицательный в строке F)
    let pivotCol = 0;
    for (let j = 0; j < fRowWithoutB.length; j++) {
      if (currentFRow[j] < currentFRow[pivotCol]) {
        pivotCol = j;
      }
    }
    
    console.log(`\nРазрешающий столбец: ${headers[pivotCol + 1]} (коэффициент: ${currentFRow[pivotCol].toFixed(4)})`);
    
    // Выбор разрешающей строки
    let pivotRow = -1;
    let minRatio = Infinity;
    
    for (let i = 0; i < currentTable.length; i++) {
      if (currentTable[i][pivotCol] > 1e-10) {
        const ratio = currentTable[i][currentTable[i].length - 1] / currentTable[i][pivotCol];
        if (ratio >= 0 && ratio < minRatio) {
          minRatio = ratio;
          pivotRow = i;
        }
      }
    }
    
    if (pivotRow === -1) {
      console.log('\nОшибка: Задача неограничена');
      break;
    }
    
    console.log(`Разрешающая строка: ${currentBasis[pivotRow]} (минимальное отношение: ${minRatio.toFixed(4)})`);
    console.log(`Вводим ${headers[pivotCol + 1]} в базис, выводим ${currentBasis[pivotRow]}`);
    
    // Обновление базиса
    currentBasis[pivotRow] = headers[pivotCol + 1];
    
    // Приведение к единичному виду
    const pivot = currentTable[pivotRow][pivotCol];
    
    // Нормализация разрешающей строки
    for (let j = 0; j < currentTable[pivotRow].length; j++) {
      currentTable[pivotRow][j] /= pivot;
    }
    
    // Обновление остальных строк
    for (let i = 0; i < currentTable.length; i++) {
      if (i !== pivotRow) {
        const factor = currentTable[i][pivotCol];
        for (let j = 0; j < currentTable[i].length; j++) {
          currentTable[i][j] -= factor * currentTable[pivotRow][j];
        }
      }
    }
    
    // Обновление строки F
    const fFactor = currentFRow[pivotCol];
    for (let j = 0; j < currentFRow.length; j++) {
      currentFRow[j] -= fFactor * currentTable[pivotRow][j];
    }
    
    iteration++;
    
    // Формируем таблицу для вывода
    const tableToPrint = currentTable.map((row, i) => [currentBasis[i], ...row]);
    tableToPrint.push(['F', ...currentFRow]);
    printTable(tableToPrint, headers, iteration);
  }
  
  // Результат
  console.log('\n' + '='.repeat(100));
  console.log('РЕЗУЛЬТАТ:');
  console.log('='.repeat(100));
  
  const optimalValue = -currentFRow[currentFRow.length - 1];
  
  console.log(`\nОптимальное значение: ${optimalValue.toFixed(4)}`);
  console.log('\nОптимальное решение:');
  for (let i = 0; i < currentTable.length; i++) {
    const varName = currentBasis[i];
    const value = currentTable[i][currentTable[i].length - 1];
    console.log(`  ${varName} = ${value.toFixed(4)}`);
  }
  console.log('\n');
}

function printTransportTable(solution, supply, demand, costs, stepName) {
  console.log(`\n${stepName}:`);
  console.log('─'.repeat(100));
  
  // Заголовок
  let header = 'Поставщик\\Потребитель'.padEnd(25);
  for (let j = 0; j < demand.length; j++) {
    header += `П${j+1}`.padEnd(15);
  }
  header += 'Предложение'.padEnd(15);
  console.log(header);
  console.log('─'.repeat(100));
  
  // Строки таблицы
  for (let i = 0; i < solution.length; i++) {
    let row = `Поставщик ${i+1}`.padEnd(25);
    for (let j = 0; j < solution[i].length; j++) {
      if (solution[i][j] > 0) {
        row += `${solution[i][j].toFixed(2)}(${costs[i][j]})`.padEnd(15);
      } else {
        row += '-'.padEnd(15);
      }
    }
    row += supply[i].toString().padEnd(15);
    console.log(row);
  }
  
  // Строка спроса
  let demandRow = 'Спрос'.padEnd(25);
  for (let j = 0; j < demand.length; j++) {
    demandRow += demand[j].toString().padEnd(15);
  }
  console.log('─'.repeat(100));
  console.log(demandRow);
  console.log('─'.repeat(100));
  
  // Общая стоимость
  const totalCost = solution.reduce((sum, row, i) => 
    sum + row.reduce((rowSum, val, j) => rowSum + val * costs[i][j], 0), 0
  );
  console.log(`Общая стоимость: ${totalCost.toFixed(2)}`);
}

async function transportMenu() {
  console.log('\nТранспортная задача\n');
  console.log('Введите данные транспортной задачи:');
  console.log('Формат: предложение через пробел, спрос через пробел, матрица стоимостей');
  console.log('Пример: 20 30; 25 25; 2 3; 4 1');
  
  console.log('\nВведите предложение (supply) через пробел:');
  const supplyStr = await question('supply = ');
  const supply = supplyStr.trim().split(/\s+/).map(x => parseFloat(x.trim()));
  
  console.log('\nВведите спрос (demand) через пробел:');
  const demandStr = await question('demand = ');
  const demand = demandStr.trim().split(/\s+/).map(x => parseFloat(x.trim()));
  
  console.log('\nВведите матрицу стоимостей (элементы через пробел, строки через ;):');
  console.log(`Ожидается: ${supply.length} строк по ${demand.length} элемента`);
  const costsStr = await question('costs = ');
  
  // Парсинг матрицы
  let costs = costsStr.split(';').map(row => 
    row.trim().split(/\s+/).map(x => parseFloat(x.trim())).filter(x => !isNaN(x))
  ).filter(row => row.length > 0);
  
  // Если введены все числа подряд без разделителей строк, разбиваю автоматически
  if (costs.length === 1 && costs[0].length === supply.length * demand.length) {
    console.log('Автоматическое разбиение матрицы на строки...');
    const allNumbers = costs[0];
    costs = [];
    for (let i = 0; i < supply.length; i++) {
      costs.push(allNumbers.slice(i * demand.length, (i + 1) * demand.length));
    }
  }
  
  // Если размеры не совпадают, но общее количество элементов правильное, пытаюсь переформатировать
  const totalElements = costs.reduce((sum, row) => sum + row.length, 0);
  const expectedElements = supply.length * demand.length;
  
  if (totalElements === expectedElements && (costs.length !== supply.length || costs[0].length !== demand.length)) {
    console.log('Автоматическое переформатирование матрицы...');
    const allNumbers = costs.flat();
    costs = [];
    for (let i = 0; i < supply.length; i++) {
      costs.push(allNumbers.slice(i * demand.length, (i + 1) * demand.length));
    }
  }
  
  // Проверка размеров после автоматической коррекции
  if (costs.length !== supply.length) {
    console.log(`\nОшибка: Количество строк в матрице стоимостей (${costs.length}) не совпадает с количеством поставщиков (${supply.length})`);
    console.log(`Введено элементов: ${totalElements}, ожидается: ${expectedElements}`);
    return;
  }
  
  for (let i = 0; i < costs.length; i++) {
    if (costs[i].length !== demand.length) {
      console.log(`\nОшибка: Количество элементов в строке ${i+1} (${costs[i].length}) не совпадает с количеством потребителей (${demand.length})`);
      console.log(`Введено элементов: ${totalElements}, ожидается: ${expectedElements}`);
      return;
    }
  }
  
  console.log('\n' + '='.repeat(100));
  console.log('РЕШЕНИЕ ТРАНСПОРТНОЙ ЗАДАЧИ');
  console.log('='.repeat(100));
  
  const result = solveTransport(supply, demand, costs);
  
  if (result.error) {
    console.log(`\nОшибка: ${result.error}\n`);
    return;
  }
  
  // Выводим все итерации
  result.steps.forEach((step, idx) => {
    printTransportTable(step.solution, supply, demand, costs, step.step);
  });
  
  // Финальное решение
  printTransportTable(result.solution, supply, demand, costs, 'ОПТИМАЛЬНОЕ РЕШЕНИЕ');
  
  console.log('\n' + '='.repeat(100));
  console.log('ОБЪЯСНЕНИЕ:');
  console.log('='.repeat(100));
  result.explanations.forEach(exp => {
    console.log(exp);
  });
  console.log('\n');
}


async function mainMenu() {
  while (true) {
    printSeparator();
    console.log('Выберите раздел:');
    console.log('1. Симплекс-метод');
    console.log('2. Транспортная задача');
    console.log('0. Выход');
    printSeparator();
    
    const choice = await question('Ваш выбор: ');
    
    try {
      switch (choice) {
        case '1':
          await simplexMenu();
          break;
        case '2':
          await transportMenu();
          break;
        case '0':
          console.log('\nДо свидания!\n');
          rl.close();
          process.exit(0);
        default:
          console.log('\nНеверный выбор. Попробуйте снова.\n');
      }
    } catch (error) {
      console.log(`\nОшибка: ${error.message}\n`);
    }
    
    const continueChoice = await question('\nПродолжить? (y/n): ');
    if (continueChoice.toLowerCase() !== 'y') {
      console.log('\nДо свидания!\n');
      rl.close();
      process.exit(0);
    }
  }
}

// Запуск CLI
if (require.main === module) {
  console.log('\nЗапуск математического решателя...\n');
  mainMenu().catch(error => {
    console.error('Критическая ошибка:', error);
    rl.close();
    process.exit(1);
  });
}

module.exports = { mainMenu };

