// Градиентный спуск для оптимизации квадратичных функций
// f(x₁, x₂) = a₁₁x₁² + a₁₂x₁x₂ + a₂₂x₂² + b₁x₁ + b₂x₂ + c

export function solveGradientDescent(coefficients, initialPoint, method, alpha, tolerance, maxIterations) {
  const steps = [];
  const explanations = [];

  if (!coefficients || !initialPoint) {
    return {
      error: 'Не все данные введены',
      steps: [],
      explanations: []
    };
  }

  try {
    const { x1Sq, x2Sq, x1x2, x1, x2, const: constTerm } = coefficients;
    
    // Функция для вычисления значения
    const func = (point) => {
      const [x1Val, x2Val] = point;
      return x1Sq * x1Val * x1Val + 
             x1x2 * x1Val * x2Val + 
             x2Sq * x2Val * x2Val + 
             x1 * x1Val + 
             x2 * x2Val + 
             constTerm;
    };

    // Функция для вычисления градиента
    const computeGradient = (point) => {
      const [x1Val, x2Val] = point;
      const gradX1 = 2 * x1Sq * x1Val + x1x2 * x2Val + x1;
      const gradX2 = x1x2 * x1Val + 2 * x2Sq * x2Val + x2;
      return [gradX1, gradX2];
    };

    // Норма градиента
    const gradientNorm = (grad) => {
      return Math.sqrt(grad[0] * grad[0] + grad[1] * grad[1]);
    };

    // Оптимальный шаг для наискорейшего спуска (для квадратичной функции)
    const findOptimalStep = (point, gradient) => {
      const [g1, g2] = gradient;
      
      // Для квадратичной функции f(x) = x^T A x + b^T x + c
      // где A = [[2*a11, a12], [a12, 2*a22]]
      // Оптимальный шаг: t = (∇f^T ∇f) / (∇f^T A ∇f)
      
      // Вычисляем знаменатель: ∇f^T A ∇f
      const denominator = 2 * x1Sq * g1 * g1 + 
                           x1x2 * (g1 * g2 + g2 * g1) + 
                           2 * x2Sq * g2 * g2;
      
      if (Math.abs(denominator) < 1e-10) {
        return 0; // Градиент равен нулю или матрица вырождена
      }
      
      // Вычисляем числитель: ∇f^T ∇f
      const numerator = g1 * g1 + g2 * g2;
      
      const t = numerator / denominator;
      return Math.max(0, t); // Шаг должен быть неотрицательным
    };

    explanations.push(`Квадратичная функция: f(x₁, x₂) = ${x1Sq}x₁² + ${x1x2}x₁x₂ + ${x2Sq}x₂² + ${x1}x₁ + ${x2}x₂ + ${constTerm}`);
    explanations.push(`Начальная точка: x⁽¹⁾ = (${initialPoint[0]}, ${initialPoint[1]})`);
    explanations.push(`Метод спуска: ${method === 'constant' ? 'α=const' : 'Наискорейший'}`);
    if (method === 'constant') {
      explanations.push(`Постоянный шаг: α = ${alpha}`);
    }
    explanations.push(`Точность: ε = ${tolerance}`);

    let currentPoint = [...initialPoint];
    let iteration = 0;

    while (iteration < maxIterations) {
      const gradient = computeGradient(currentPoint);
      const gradNorm = gradientNorm(gradient);
      const funcValue = func(currentPoint);

      // Проверка критерия остановки
      if (gradNorm <= tolerance) {
        explanations.push(`Критерий выполнен: |∇f| (${gradNorm.toFixed(3)}) ≤ ε (${tolerance})`);
        explanations.push(`Минимум найден`);
        
        steps.push({
          iteration: iteration + 1,
          point: [...currentPoint],
          gradient: [...gradient],
          gradientNorm: gradNorm,
          value: funcValue,
          step: 0,
          newPoint: [...currentPoint],
          newValue: funcValue,
          converged: true
        });
        
        break;
      }

      // Выбор шага
      let step;
      if (method === 'constant') {
        step = alpha;
      } else {
        step = findOptimalStep(currentPoint, gradient);
      }

      // Новая точка
      const newPoint = [
        currentPoint[0] - step * gradient[0],
        currentPoint[1] - step * gradient[1]
      ];
      const newValue = func(newPoint);

      steps.push({
        iteration: iteration + 1,
        point: [...currentPoint],
        gradient: [...gradient],
        gradientNorm: gradNorm,
        value: funcValue,
        step: step,
        newPoint: [...newPoint],
        newValue: newValue,
        converged: false
      });

      const pointStr = `(${currentPoint[0]}; ${currentPoint[1]})`;
      const gradStr = `(${gradient[0].toFixed(3)}; ${gradient[1].toFixed(3)})`;
      
      explanations.push(`Итерация ${iteration + 1}. Шаг t=${step.toFixed(3)}. |∇f| ≈ ${gradNorm.toFixed(3)}`);
      explanations.push(`Следующая точка: x⁽${iteration + 2}⁾ = (${newPoint[0].toFixed(3)}; ${newPoint[1].toFixed(3)})`);

      currentPoint = newPoint;
      iteration++;
    }

    if (iteration >= maxIterations) {
      explanations.push(`Достигнуто максимальное число итераций (${maxIterations})`);
    }

    return {
      result: currentPoint,
      value: func(currentPoint),
      iterations: iteration + 1,
      steps: steps,
      explanations: explanations,
      converged: steps.length > 0 && steps[steps.length - 1].converged
    };

  } catch (error) {
    return {
      error: `Ошибка: ${error.message}`,
      steps: [],
      explanations: []
    };
  }
}

export function generateGradientProblem() {
  const problems = [
    {
      coefficients: { x1Sq: 1, x2Sq: 1, x1x2: 0, x1: -4, x2: -2, const: 0 },
      initial: [0, 0],
      method: 'steepest',
      alpha: 0.5,
      description: 'f(x₁, x₂) = x₁² + x₂² - 4x₁ - 2x₂'
    },
    {
      coefficients: { x1Sq: 1, x2Sq: 1, x1x2: 0, x1: -5, x2: 3, const: 0 },
      initial: [0, 0],
      method: 'steepest',
      alpha: 0.5,
      description: 'f(x₁, x₂) = x₁² - 5x₁ + x₂² + 3x₂'
    },
    {
      coefficients: { x1Sq: 1, x2Sq: 1, x1x2: 0, x1: 0, x2: 0, const: 0 },
      initial: [5, 5],
      method: 'constant',
      alpha: 0.1,
      description: 'f(x₁, x₂) = x₁² + x₂²'
    }
  ];

  const problem = problems[Math.floor(Math.random() * problems.length)];
  
  return {
    coefficients: problem.coefficients,
    initialPoint: problem.initial,
    method: problem.method,
    alpha: problem.alpha,
    tolerance: 0.1,
    maxIterations: 100,
    description: problem.description
  };
}

