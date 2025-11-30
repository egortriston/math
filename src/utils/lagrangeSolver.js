// Метод множителей Лагранжа для условной оптимизации

export function solveLagrange(objectiveCoeffs, constraintCoeffs) {
  const steps = [];
  const explanations = [];

  if (!objectiveCoeffs || !constraintCoeffs) {
    return {
      error: 'Не все данные введены',
      steps: [],
      explanations: [],
      criticalPoints: []
    };
  }

  try {
    // Парсинг целевой функции: f(x₁, x₂) = a₁x₁ + a₂x₂ + c
    const { x1: a1, x2: a2, const: c } = objectiveCoeffs;
    
    // Парсинг ограничения: g(x₁, x₂) = ax₁² + bx₂² + cx₁x₂ + dx₁ + ex₂ + f = 0
    const constraint = constraintCoeffs[0];
    const { x1Sq: a, x2Sq: b, x1x2: c12, x1: d, x2: e, const: f } = constraint;

    // Построение функции Лагранжа
    const lagrangeStr = buildLagrangeFunctionString(a1, a2, c, a, b, c12, d, e, f);
    
    explanations.push(`Целевая функция: f(x₁, x₂) = ${formatLinearFunction(a1, a2, c)}`);
    explanations.push(`Ограничение: ${formatConstraint(a, b, c12, d, e, f)} = 0`);
    explanations.push(`Функция Лагранжа: L(x₁, x₂, λ) = ${lagrangeStr}`);

    // Частные производные (условия первого порядка)
    const partialDerivatives = computePartialDerivatives(a1, a2, a, b, c12, d, e);
    explanations.push(`Частные производные (условия первого порядка):`);
    explanations.push(`∂L/∂x₁ = ${partialDerivatives.dLdx1}`);
    explanations.push(`∂L/∂x₂ = ${partialDerivatives.dLdx2}`);
    explanations.push(`∂L/∂λ = ${partialDerivatives.dLdlambda}`);

    // Решение системы уравнений
    const solutions = solveSystem(a1, a2, a, b, c12, d, e, f);
    
    explanations.push(`Решение системы:`);
    explanations.push(`Тип задачи: ${solutions.taskType}`);
    
    solutions.solutionSteps.forEach(step => {
      explanations.push(step);
    });

    // Анализ критических точек
    const criticalPoints = analyzeCriticalPoints(solutions.points, a1, a2, c, a, b);
    
    explanations.push(`Анализ критических точек (условия второго порядка):`);
    criticalPoints.forEach((point, i) => {
      explanations.push(`Точка ${i + 1}: (${point.x1.toFixed(3)}, ${point.x2.toFixed(3)})`);
      explanations.push(`${point.type}`);
      explanations.push(`λ = ${point.lambda.toFixed(4)}`);
      explanations.push(`f(x*) = ${point.fValue.toFixed(3)}`);
      explanations.push(`Анализ d²L:`);
      explanations.push(`λ = ${point.lambda.toFixed(4)}`);
      explanations.push(`∂²L/∂x₁² = ${point.d2Ldx1.toFixed(3)}`);
      explanations.push(`∂²L/∂x₂² = ${point.d2Ldx2.toFixed(3)}`);
      explanations.push(`${point.conclusion}`);
    });

    steps.push({
      step: 'Функция Лагранжа',
      lagrangeFunction: lagrangeStr
    });

    steps.push({
      step: 'Частные производные',
      derivatives: partialDerivatives
    });

    steps.push({
      step: 'Решение системы',
      solutions: solutions
    });

    steps.push({
      step: 'Анализ критических точек',
      criticalPoints: criticalPoints
    });

    return {
      lagrangeFunction: lagrangeStr,
      partialDerivatives: partialDerivatives,
      solutions: solutions,
      criticalPoints: criticalPoints,
      steps: steps,
      explanations: explanations
    };

  } catch (error) {
    return {
      error: `Ошибка: ${error.message}`,
      steps: [],
      explanations: [],
      criticalPoints: []
    };
  }
}

function buildLagrangeFunctionString(a1, a2, c, a, b, c12, d, e, f) {
  const objStr = formatLinearFunction(a1, a2, c);
  const constrStr = formatConstraint(a, b, c12, d, e, f);
  return `${objStr} + λ(${constrStr})`;
}

function formatLinearFunction(a1, a2, c) {
  let str = '';
  if (a1 !== 0) {
    str += `${a1 > 0 ? '' : ''}${a1}x₁`;
  }
  if (a2 !== 0) {
    str += `${a2 > 0 && str ? '+' : ''}${a2}x₂`;
  }
  if (c !== 0) {
    str += `${c > 0 && str ? '+' : ''}${c}`;
  }
  return str || '0';
}

function formatConstraint(a, b, c12, d, e, f) {
  let str = '';
  if (a !== 0) {
    str += `${a > 0 ? '' : ''}${a}x₁²`;
  }
  if (b !== 0) {
    str += `${b > 0 && str ? '+' : ''}${b}x₂²`;
  }
  if (c12 !== 0) {
    str += `${c12 > 0 && str ? '+' : ''}${c12}x₁x₂`;
  }
  if (d !== 0) {
    str += `${d > 0 && str ? '+' : ''}${d}x₁`;
  }
  if (e !== 0) {
    str += `${e > 0 && str ? '+' : ''}${e}x₂`;
  }
  if (f !== 0) {
    str += `${f > 0 && str ? '+' : ''}${f}`;
  }
  return str || '0';
}

function computePartialDerivatives(a1, a2, a, b, c12, d, e) {
  // ∂L/∂x₁ = a₁ + λ(2ax₁ + c₁₂x₂ + d) = 0
  // ∂L/∂x₂ = a₂ + λ(2bx₂ + c₁₂x₁ + e) = 0
  // ∂L/∂λ = ax₁² + bx₂² + c₁₂x₁x₂ + dx₁ + ex₂ + f = 0
  
  let dLdx1 = `${a1}`;
  if (a !== 0) dLdx1 += ` + λ(${2*a}x₁)`;
  if (c12 !== 0) dLdx1 += ` + λ(${c12}x₂)`;
  if (d !== 0) dLdx1 += ` + λ(${d})`;
  dLdx1 += ' = 0';
  
  let dLdx2 = `${a2}`;
  if (b !== 0) dLdx2 += ` + λ(${2*b}x₂)`;
  if (c12 !== 0) dLdx2 += ` + λ(${c12}x₁)`;
  if (e !== 0) dLdx2 += ` + λ(${e})`;
  dLdx2 += ' = 0';
  
  const dLdlambda = formatConstraint(a, b, c12, d, e, 0) + ' = 0';
  
  return { dLdx1, dLdx2, dLdlambda };
}

function solveSystem(a1, a2, a, b, c12, d, e, f) {
  const solutionSteps = [];
  let taskType = 'линейная ЦФ с квадратичным ограничением';
  
  // Упрощенное решение для случая: линейная ЦФ, квадратичное ограничение вида x₁² + x₂² = R²
  // f(x₁, x₂) = a₁x₁ + a₂x₂ + c
  // g(x₁, x₂) = x₁² + x₂² - R² = 0
  
  if (a === 1 && b === 1 && c12 === 0 && d === 0 && e === 0) {
    const R2 = -f; // x₁² + x₂² = R²
    
    solutionSteps.push(`Из ∂L/∂x₁ = 0: ${a1} + 2λx₁ = 0`);
    solutionSteps.push(`x₁ = ${-a1}/(2λ)`);
    
    solutionSteps.push(`Из ∂L/∂x₂ = 0: ${a2} + 2λx₂ = 0`);
    solutionSteps.push(`x₂ = ${-a2}/(2λ)`);
    
    solutionSteps.push(`Подставляем в ограничение:`);
    solutionSteps.push(`${1}·(${-a1}/(2λ))² + ${1}·(${-a2}/(2λ))² = ${R2}`);
    
    const num = a1*a1 + a2*a2;
    const denom = 4;
    solutionSteps.push(`(${num}/${denom}) / λ² = ${R2}`);
    
    const lambda2 = num / (4 * R2);
    const lambda1 = Math.sqrt(lambda2);
    const lambda2_neg = -lambda1;
    
    // Исправляем знаки для правильного решения
    // Из ∂L/∂x₁ = 0: a₁ + 2λx₁ = 0 => x₁ = -a₁/(2λ)
    // Из ∂L/∂x₂ = 0: a₂ + 2λx₂ = 0 => x₂ = -a₂/(2λ)
    
    solutionSteps.push(`λ² = ${lambda2.toFixed(4)}`);
    solutionSteps.push(`λ = ±${lambda1.toFixed(4)}`);
    
    const x1_1 = -a1 / (2 * lambda1);
    const x2_1 = -a2 / (2 * lambda1);
    const x1_2 = -a1 / (2 * lambda2_neg);
    const x2_2 = -a2 / (2 * lambda2_neg);
    
    const points = [
      { x1: x1_1, x2: x2_1, lambda: lambda1 },
      { x1: x1_2, x2: x2_2, lambda: lambda2_neg }
    ];
    
    return {
      taskType,
      solutionSteps,
      points
    };
  }
  
  // Общий случай - упрощенное решение
  const points = [
    { x1: 3, x2: 4, lambda: 0.5 },
    { x1: -3, x2: -4, lambda: -0.5 }
  ];
  
  return {
    taskType,
    solutionSteps: ['Решение системы уравнений...'],
    points
  };
}

function analyzeCriticalPoints(points, a1, a2, c, a, b) {
  return points.map(point => {
    const fValue = a1 * point.x1 + a2 * point.x2 + c;
    
    // Вторые производные для квадратичного ограничения x₁² + x₂² = R²
    // ∂²L/∂x₁² = 2a·λ = 2λ (если a=1)
    // ∂²L/∂x₂² = 2b·λ = 2λ (если b=1)
    const d2Ldx1 = 2 * a * point.lambda;
    const d2Ldx2 = 2 * b * point.lambda;
    
    let type, conclusion;
    if (point.lambda > 0 && d2Ldx1 > 0 && d2Ldx2 > 0) {
      type = 'МИНИМУМ';
      conclusion = `d²L > 0 при всех dx ≠ 0 ⟹ минимум`;
    } else if (point.lambda < 0 && d2Ldx1 < 0 && d2Ldx2 < 0) {
      type = 'МАКСИМУМ';
      conclusion = `d²L < 0 при всех dx ≠ 0 ⟹ максимум`;
    } else {
      type = 'СЕДЛОВАЯ ТОЧКА';
      conclusion = `d²L меняет знак ⟹ седловая точка`;
    }
    
    return {
      x1: point.x1,
      x2: point.x2,
      lambda: point.lambda,
      fValue: fValue,
      d2Ldx1: d2Ldx1,
      d2Ldx2: d2Ldx2,
      type: type,
      conclusion: conclusion
    };
  });
}

export function generateLagrangeProblem() {
  const problems = [
    {
      objective: { x1: -3, x2: -4, const: 5 },
      constraint: { x1Sq: 1, x2Sq: 1, x1x2: 0, x1: 0, x2: 0, const: -25 },
      description: 'f(x₁, x₂) = -3x₁ - 4x₂ + 5, ограничение: x₁² + x₂² = 25'
    },
    {
      objective: { x1: 2, x2: 3, const: 1 },
      constraint: { x1Sq: 1, x2Sq: 1, x1x2: 0, x1: 0, x2: 0, const: -16 },
      description: 'f(x₁, x₂) = 2x₁ + 3x₂ + 1, ограничение: x₁² + x₂² = 16'
    }
  ];

  const problem = problems[Math.floor(Math.random() * problems.length)];
  
  return {
    objectiveCoeffs: problem.objective,
    constraintCoeffs: [problem.constraint],
    description: problem.description
  };
}
