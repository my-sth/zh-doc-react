---
title: "简介"
slug: "learn/react-compiler/introduction"
original: "https://react.dev/learn/react-compiler/introduction"
sourceHash: "84138ba7d48c1265ee528af0a7e07c3b89089015d553292f813f0cc8cc3becfc"
---

React Compiler 是一种新的构建时工具，可以自动优化 React 应用。它能够处理普通 JavaScript，并理解 [React 规则](/zh-doc-react/reference/rules/)，因此无须重写任何代码即可使用。

:::info[你将学到]
* React Compiler 的作用
* 如何开始使用编译器
* 渐进式采用策略
* 出现问题时如何进行调试与故障排查
* 如何在 React 库中使用编译器
:::

## React Compiler 的作用是什么？ {#what-does-react-compiler-do}

React Compiler 在构建时自动优化 React 应用。通常，React 即使不进行优化也已经足够快，但有时需要手动对组件和值进行记忆化，才能让应用保持流畅响应。手动记忆化工作繁琐、容易出错，而且增加了需要维护的代码。React Compiler 会自动替你完成这项优化，将你从这项心智负担中解放出来，让你专注于构建功能。

### 使用 React Compiler 之前 {#before-react-compiler}

没有编译器时，需要手动对组件和值进行记忆化，以优化重新渲染：

```js
import { useMemo, useCallback, memo } from 'react';

const ExpensiveComponent = memo(function ExpensiveComponent({ data, onClick }) {
  const processedData = useMemo(() => {
    return expensiveProcessing(data);
  }, [data]);

  const handleClick = useCallback((item) => {
    onClick(item.id);
  }, [onClick]);

  return (
    <div>
      {processedData.map(item => (
        <Item key={item.id} onClick={() => handleClick(item)} />
      ))}
    </div>
  );
});
```

:::info[注意]
这段手动记忆化代码中有一个不易察觉的 bug，破坏了记忆化：

```js [[2, 1, "() => handleClick(item)"]]
<Item key={item.id} onClick={() => handleClick(item)} />
```

尽管 `handleClick` 被 `useCallback` 包裹，但箭头函数 `() => handleClick(item)` 会在组件每次渲染时创建一个新函数。这意味着 `Item` 始终会接收到新的 `onClick` prop，导致记忆化失效。

无论是否使用箭头函数，React Compiler 都能正确优化这种情况，确保只有在 `props.onClick` 发生变化时 `Item` 才重新渲染。
:::

### 使用 React Compiler 之后 {#after-react-compiler}

使用 React Compiler 后，可以编写相同的代码，而无须手动记忆化：

```js
function ExpensiveComponent({ data, onClick }) {
  const processedData = expensiveProcessing(data);

  const handleClick = (item) => {
    onClick(item.id);
  };

  return (
    <div>
      {processedData.map(item => (
        <Item key={item.id} onClick={() => handleClick(item)} />
      ))}
    </div>
  );
}
```

*[在 React Compiler Playground 中查看此示例](https://playground.react.dev/#N4Igzg9grgTgxgUxALhAMygOzgFwJYSYAEAogB4AOCmYeAbggMIQC2Fh1OAFMEQCYBDHAIA0RQowA2eOAGsiAXwCURYAB1iROITA4iFGBERgwCPgBEhAogF4iCStVoMACoeO1MAcy6DhSgG4NDSItHT0ACwFMPkkmaTlbIi48HAQWFRsAPlUQ0PFMKRlZFLSWADo8PkC8hSDMPJgEHFhiLjzQgB4+eiyO-OADIwQTM0thcpYBClL02xz2zXz8zoBJMqJZBABPG2BU9Mq+BQKiuT2uTJyomLizkoOMk4B6PqX8pSUFfs7nnro3qEapgFCAFEA)*

React Compiler 会自动应用最优的记忆化，确保应用仅在必要时重新渲染。

:::details[深入了解]

#### React Compiler 会添加哪种记忆化？ {#what-kind-of-memoization-does-react-compiler-add}

React Compiler 的自动记忆化主要着眼于**改善更新性能**（即重新渲染现有组件），因此侧重于以下两种场景：

1. **跳过组件的级联重新渲染**
    * 重新渲染 `<Parent />` 会使其组件树中的许多组件重新渲染，即使实际上只有 `<Parent />` 发生了变化。
2. **跳过 React 之外的高开销计算**
    * 例如，在需要数据的组件或 Hook 内调用 `expensivelyProcessAReallyLargeArrayOfObjects()`。

#### 优化重新渲染 {#optimizing-re-renders}

React 让你可以将 UI 表达为当前状态的函数（更具体地说，是 props、state 和 context 的函数）。在当前实现中，当某个组件的 state 变化时，React 会重新渲染该组件*及其所有子组件*，除非你已使用 `useMemo()`、`useCallback()` 或 `React.memo()` 应用了某种形式的手动记忆化。例如，在以下示例中，只要 `<FriendList>` 的 state 发生变化，`<MessageButton>` 就会重新渲染：

```javascript
function FriendList({ friends }) {
  const onlineCount = useFriendOnlineCount();
  if (friends.length === 0) {
    return <NoFriends />;
  }
  return (
    <div>
      <span>{onlineCount} online</span>
      {friends.map((friend) => (
        <FriendListCard key={friend.id} friend={friend} />
      ))}
      <MessageButton />
    </div>
  );
}
```

*[在 React Compiler Playground 中查看此示例](https://playground.react.dev/#N4Igzg9grgTgxgUxALhAMygOzgFwJYSYAEAYjHgpgCYAyeYOAFMEWuZVWEQL4CURwADrEicQgyKEANnkwIAwtEw4iAXiJQwCMhWoB5TDLmKsTXgG5hRInjRFGbXZwB0UygHMcACzWr1ABn4hEWsYBBxYYgAeADkIHQ4uAHoAPksRbisiMIiYYkYs6yiqPAA3FMLrIiiwAAcAQ0wU4GlZBSUcbklDNqikusaKkKrgR0TnAFt62sYHdmp+VRT7SqrqhOo6Bnl6mCoiAGsEAE9VUfmqZzwqLrHqM7ubolTVol5eTOGigFkEMDB6u4EAAhKA4HCEZ5DNZ9ErlLIWYTcEDcIA)*

React Compiler 会自动应用等效于手动记忆化的优化，确保 state 发生变化时，只有应用中相关的部分重新渲染。这有时被称为“细粒度响应性”。在上面的示例中，React Compiler 判断，即使 `friends` 发生变化，`<FriendListCard />` 的返回值也可以复用，从而避免重新创建这一 JSX，*也*避免在计数发生变化时重新渲染 `<MessageButton>`。

#### 高开销计算也会被记忆化 {#expensive-calculations-also-get-memoized}

React Compiler 还可以自动对渲染过程中使用的高开销计算进行记忆化：

```js
// **Not** memoized by React Compiler, since this is not a component or hook
function expensivelyProcessAReallyLargeArrayOfObjects() { /* ... */ }

// Memoized by React Compiler since this is a component
function TableContainer({ items }) {
  // This function call would be memoized:
  const data = expensivelyProcessAReallyLargeArrayOfObjects(items);
  // ...
}
```

*[在 React Compiler Playground 中查看此示例](https://playground.react.dev/#N4Igzg9grgTgxgUxALhAejQAgFTYHIQAuumAtgqRAJYBeCAJpgEYCemASggIZyGYDCEUgAcqAGwQwANJjBUAdokyEAFlTCZ1meUUxdMcIcIjyE8vhBiYVECAGsAOvIBmURYSonMCAB7CzcgBuCGIsAAowEIhgYACCnFxioQAyXDAA5gixMDBcLADyzvlMAFYIvGAAFACUmMCYaNiYAHStOFgAvk5OGJgAshTUdIysHNy8AkbikrIKSqpaWvqGIiZmhE6u7p7ymAAqXEwSguZcCpKV9VSEFBodtcBOmAYmYHz0XIT6ALzefgFUYKhCJRBAxeLcJIsVIZLI5PKFYplCqVa63aoAbm6u0wMAQhFguwAPPRAQA+YAfL4dIloUmBMlODogDpAA)*

不过，如果 `expensivelyProcessAReallyLargeArrayOfObjects` 确实是一个高开销函数，可以考虑在 React 之外为它单独实现记忆化，原因如下：

- React Compiler 只对 React 组件和 Hook 进行记忆化，而非所有函数。
- React Compiler 的记忆化结果不会在多个组件或 Hook 之间共享。

所以，如果许多不同组件都使用 `expensivelyProcessAReallyLargeArrayOfObjects`，即使传入完全相同的数据项，该高开销计算也会重复运行。我们建议在增加代码复杂度之前，先进行[性能分析](/zh-doc-react/reference/react/useMemo/#how-to-tell-if-a-calculation-is-expensive)，确认计算是否真的如此昂贵。
:::

## 我应该尝试使用编译器吗？ {#should-i-try-out-the-compiler}

我们鼓励所有人开始使用 React Compiler。尽管目前编译器仍是 React 的可选附加功能，但未来某些特性可能需要编译器才能完整工作。

### 使用它安全吗？ {#is-it-safe-to-use}

React Compiler 现已稳定，并在生产环境中接受了广泛测试。虽然 Meta 等公司已经在生产环境中使用它，但能否在你的应用中将编译器推广到生产环境，取决于代码库的健康程度，以及代码遵循 [React 规则](/zh-doc-react/reference/rules/)的程度。

## 支持哪些构建工具？ {#what-build-tools-are-supported}

React Compiler 可以安装到[多种构建工具](/zh-doc-react/learn/react-compiler/installation/)中，例如 Babel、Vite、Metro 和 Rsbuild。

React Compiler 主要是一个包裹核心编译器的轻量 Babel 插件，而核心编译器本身从设计上与 Babel 解耦。尽管编译器的首个稳定版本仍主要以 Babel 插件形式提供，我们正与 swc 和 [oxc](https://github.com/oxc-project/oxc/issues/10048) 团队合作，为 React Compiler 构建一流的原生支持，以便将来无须将 Babel 重新添加到构建流水线中。

Next.js 用户可以使用 [v15.3.1](https://github.com/vercel/next.js/releases/tag/v15.3.1) 及以上版本，启用由 swc 调用的 React Compiler。

## 应如何处理 useMemo、useCallback 与 React.memo？ {#what-should-i-do-about-usememo-usecallback-and-reactmemo}

默认情况下，React Compiler 会根据其分析和启发式规则对代码进行记忆化。在大多数情况下，这种记忆化与手动编写的记忆化同样精确，甚至更加精确。

不过，在某些情况下，开发者可能需要对记忆化拥有更多控制权。`useMemo` 和 `useCallback` Hook 可以继续与 React Compiler 一起使用，作为一种应急出口，用来控制哪些值被记忆化。常见的使用场景是将记忆化后的值用作 Effect 的依赖项，以确保其依赖项没有实质变化时 Effect 不会反复触发。

对于新代码，我们建议依靠编译器进行记忆化，并在需要时使用 `useMemo` / `useCallback` 实现精确控制。

对于现有代码，我们建议保留已有记忆化（移除它可能会改变编译输出），或者在移除记忆化前进行细致测试。

## 试用 React Compiler {#try-react-compiler}

本节将帮助你开始使用 React Compiler，并了解如何在项目中有效使用它。

* **[安装](/zh-doc-react/learn/react-compiler/installation/)**：安装 React Compiler，并将其配置到构建工具中。
* **[React 版本兼容性](/zh-doc-react/reference/react-compiler/target/)**：支持 React 17、18 和 19。
* **[配置](/zh-doc-react/reference/react-compiler/configuration/)**：根据具体需求自定义编译器。
* **[渐进式采用](/zh-doc-react/learn/react-compiler/incremental-adoption/)**：在现有代码库中逐步推广编译器的策略。
* **[调试与故障排查](/zh-doc-react/learn/react-compiler/debugging/)**：识别并修复使用编译器时的问题。
* **[编译库](/zh-doc-react/reference/react-compiler/compiling-libraries/)**：交付已编译代码的最佳实践。
* **[API 参考](/zh-doc-react/reference/react-compiler/configuration/)**：所有配置选项的详细文档。

## 附加资源 {#additional-resources}

除了这些文档，我们还建议查阅 [React Compiler 工作组](https://github.com/reactwg/react-compiler)，获取有关编译器的更多信息并参与讨论。
