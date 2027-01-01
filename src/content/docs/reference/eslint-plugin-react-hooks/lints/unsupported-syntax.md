---
title: "unsupported-syntax"
slug: "reference/eslint-plugin-react-hooks/lints/unsupported-syntax"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/unsupported-syntax"
sourceHash: "24fd3c1ab6c1c58b70496053c07d6c0e2c87a7520811a62daca9160195cfee5f"
---

<span id="unsupported-syntax"></span>

检查是否使用了 React Compiler 不支持的语法。如果有需要，你仍然可以在 React 之外使用这些语法，例如在独立的工具函数中。

## 规则详情 {#rule-details}

React Compiler 需要对代码进行静态分析才能实施优化。`eval` 和 `with` 等特性使得编译器无法在编译时静态理解代码的行为，因此编译器不能优化使用了这些特性的组件。

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js
// ❌ Using eval in component
function Component({ code }) {
  const result = eval(code); // Can't be analyzed
  return <div>{result}</div>;
}

// ❌ Using with statement
function Component() {
  with (Math) { // Changes scope dynamically
    return <div>{sin(PI / 2)}</div>;
  }
}

// ❌ Dynamic property access with eval
function Component({propName}) {
  const value = eval(`props.${propName}`);
  return <div>{value}</div>;
}
```

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
// ✅ Use normal property access
function Component({propName, props}) {
  const value = props[propName]; // Analyzable
  return <div>{value}</div>;
}

// ✅ Use standard Math methods
function Component() {
  return <div>{Math.sin(Math.PI / 2)}</div>;
}
```

## 故障排查 {#troubleshooting}

### 我需要对动态代码求值 {#evaluate-dynamic-code}

你可能需要对用户提供的代码求值：

```js {expectedErrors: {'react-compiler': [3]}}
// ❌ Wrong: eval in component
function Calculator({expression}) {
  const result = eval(expression); // Unsafe and unoptimizable
  return <div>Result: {result}</div>;
}
```

请改为使用安全的表达式解析器：

```js
// ✅ Better: Use a safe parser
import {evaluate} from 'mathjs'; // or similar library

function Calculator({expression}) {
  const [result, setResult] = useState(null);

  const calculate = () => {
    try {
      // Safe mathematical expression evaluation
      setResult(evaluate(expression));
    } catch (error) {
      setResult('Invalid expression');
    }
  };

  return (
    <div>
      <button onClick={calculate}>Calculate</button>
      {result && <div>Result: {result}</div>}
    </div>
  );
}
```

:::info[注意]
切勿对用户输入使用 `eval`，这存在安全风险。针对数学表达式、JSON 解析或模板求值等特定场景，请使用专门的解析库。
:::
