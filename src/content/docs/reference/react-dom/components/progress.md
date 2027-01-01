---
title: "<progress>"
slug: "reference/react-dom/components/progress"
original: "https://react.dev/reference/react-dom/components/progress"
sourceHash: "ab373b9e47f62eacef16feded2bf54fefaff7d7ca365e93d8b9237084241265e"
---

<span id="react-progress-title"></span>

[浏览器内置的 `<progress>` 组件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/progress)让你能够渲染进度指示器。

```js
<progress value={0.5} />
```

## 参考 {#reference}

### `<progress>` {#progress}

要显示进度指示器，请渲染[浏览器内置的 `<progress>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/progress) 组件。

```js
<progress value={0.5} />
```

[查看更多示例。](#usage)

#### Props {#props}

`<progress>` 支持所有[通用元素 props](/zh-doc-react/reference/react-dom/components/common/#common-props)。

除此之外，`<progress>` 还支持以下 props：

- [`max`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/progress#max)：数字。指定 `value` 的最大值。默认为 `1`。
- [`value`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/progress#value)：`0` 至 `max` 之间的数字，或者表示不确定进度的 `null`。指定已完成的量。

## 用法 {#usage}

### 控制进度指示器 {#controlling-a-progress-indicator}

要显示进度指示器，渲染 `<progress>` 组件。可以传入介于 `0` 和你指定的 `max` 之间的数字 `value`。如果没有传入 `max`，则默认视为 `1`。

如果操作未在进行中，传入 `value={null}` 使进度指示器进入不确定状态。

```js
export default function App() {
  return (
    <>
      <progress value={0} />
      <progress value={0.5} />
      <progress value={0.7} />
      <progress value={75} max={100} />
      <progress value={1} />
      <progress value={null} />
    </>
  );
}
```

```css
progress { display: block; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/progress#controlling-a-progress-indicator)
:::
