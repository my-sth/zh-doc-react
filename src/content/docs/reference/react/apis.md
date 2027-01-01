---
title: "React 内置 API"
slug: "reference/react/apis"
original: "https://react.dev/reference/react/apis"
sourceHash: "242c4ae9088141b3da1e615678a244205e44e3f007a790646efe1d29da5a61e6"
---

除了 [Hook](/zh-doc-react/reference/react/hooks/) 和[组件](/zh-doc-react/reference/react/components/)之外，`react` 包还导出了其他一些有助于定义组件的 API。本页列出了现代 React 的其余全部 API。

---

- [`createContext`](/zh-doc-react/reference/react/createContext/)：定义 Context 并向子组件提供其值。与 [`useContext`](/zh-doc-react/reference/react/useContext/) 配合使用。
- [`lazy`](/zh-doc-react/reference/react/lazy/)：将组件代码的加载推迟到组件首次渲染时。
- [`memo`](/zh-doc-react/reference/react/memo/)：让组件在 props 不变时跳过重新渲染。与 [`useMemo`](/zh-doc-react/reference/react/useMemo/) 和 [`useCallback`](/zh-doc-react/reference/react/useCallback/) 配合使用。
- [`startTransition`](/zh-doc-react/reference/react/startTransition/)：将一次状态更新标记为非紧急更新，类似于 [`useTransition`](/zh-doc-react/reference/react/useTransition/)。
- [`addTransitionType`](/zh-doc-react/reference/react/addTransitionType/)：指定 Transition（状态转换）发生的原因。与 [`startTransition`](/zh-doc-react/reference/react/startTransition/) 和 [`<ViewTransition>`](/zh-doc-react/reference/react/ViewTransition/) 配合使用。
- [`act`](/zh-doc-react/reference/react/act/)：在测试中包裹渲染和交互操作，确保在执行断言之前，相关更新已经处理完毕。
- [`cache`](/zh-doc-react/reference/react/cache/)：缓存数据获取或计算的结果。
- [`cacheSignal`](/zh-doc-react/reference/react/cacheSignal/)：让你获知 `cache()` 的生命周期何时结束。
- [`captureOwnerStack`](/zh-doc-react/reference/react/captureOwnerStack/)：在开发环境下读取当前的 Owner Stack（所有者堆栈），如果可用，则以字符串形式返回。

---

## 资源 API {#resource-apis}

组件可以访问*资源（resource）*，而不必将资源存为组件自身状态的一部分。例如，组件可以从 Promise 中读取一条消息，或者从 Context 中读取样式信息。

可以将以下类型的资源传给 [`use`](/zh-doc-react/reference/react/use/)：

- [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)，以读取它兑现后的值。
- [Context](/zh-doc-react/learn/passing-data-deeply-with-context/)，以读取其值。
- [`browser`](/zh-doc-react/reference/react-dom/browser/) 的返回值，用于在服务端渲染时将某个组件标记为仅在浏览器中运行。

```js
function MessageComponent({ messagePromise }) {
  const message = use(messagePromise);
  const theme = use(ThemeContext);
  use(browser());
  // ...
}
```
