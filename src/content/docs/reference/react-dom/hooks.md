---
title: "内置 React DOM Hook"
slug: "reference/react-dom/hooks"
original: "https://react.dev/reference/react-dom/hooks"
sourceHash: "c45bf9103b23d0b6b21e47acdebf4fc650483390e3ebb9d405ff2e2f9aa23588"
---

`react-dom` 包包含仅在 Web 应用（运行于浏览器 DOM 环境）中受支持的 Hook。这些 Hook 不支持 iOS、Android 或 Windows 应用等非浏览器环境。如果你在寻找同时支持浏览器**及其他环境**的 Hook，请参见 [React Hook 页面](/zh-doc-react/reference/react/hooks/)。本页列出了 `react-dom` 包中的所有 Hook。

## 表单 Hook {#form-hooks}

*表单*可以用来创建提交信息的交互式控件。若要在组件中管理表单，可使用以下 Hook：

- [`useFormStatus`](/zh-doc-react/reference/react-dom/hooks/useFormStatus/)：根据表单的状态更新 UI。

```js
function Form({ action }) {
  async function increment(n) {
    return n + 1;
  }
  const [count, incrementFormAction] = useActionState(increment, 0);
  return (
    <form action={action}>
      <button formAction={incrementFormAction}>Count: {count}</button>
      <Button />
    </form>
  );
}

function Button() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} type="submit">
      Submit
    </button>
  );
}
```
