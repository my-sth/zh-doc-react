---
title: "addTransitionType"
slug: "reference/react/addTransitionType"
original: "https://react.dev/reference/react/addTransitionType"
sourceHash: "c1cf4e597e7ee202e735eae6b53573fbe7d13944794090a2a711498bb9de3594"
---

<span id="addtransitiontype-api"></span>

`addTransitionType` 让你指定过渡的原因。

```js
startTransition(() => {
  addTransitionType('my-transition-type');
  setState(newState);
});
```

---

## API 参考 {#reference}

### `addTransitionType` {#addtransitiontype}

#### 参数 {#parameters}

- `type`：要添加的过渡类型，可以是任意字符串。

#### 返回值 {#returns}

`addTransitionType` 不返回任何值。

#### 注意事项 {#caveats}

- 如果多个过渡被合并，则会收集所有过渡类型。也可以为一个过渡添加多个类型。
- 每次提交（commit）后都会重置过渡类型。这意味着 `startTransition` 之后的 `<Suspense>` 后备内容会关联这些类型，但在揭示内容时则不会。

---

## 用法 {#usage}

### 添加过渡的原因 {#adding-the-cause-of-a-transition}

在 `startTransition` 内调用 `addTransitionType`，以指明过渡的原因：

``` [[1, 6, "addTransitionType"], [2, 5, "startTransition", [3, 6, "'submit-click'"]]
import { startTransition, addTransitionType } from 'react';

function Submit({action) {
  function handleClick() {
    startTransition(() => {
      addTransitionType('submit-click');
      action();
    });
  }

  return <button onClick={handleClick}>Click me</button>;
}

```

当你在 ② `startTransition` 的作用域内调用 ① `addTransitionType` 时，React 会将 ③ `submit-click` 关联为此次过渡的原因之一。

目前，可以利用过渡类型，根据引发过渡的原因定制不同的动画。你有三种不同的使用方式可供选择：

- [使用浏览器的视图过渡类型自定义动画](#customize-animations-using-browser-view-transition-types)
- [使用 View Transition Class（视图过渡类）自定义动画](#customize-animations-using-view-transition-class)
- [使用 ViewTransition 事件自定义动画](#customize-animations-using-viewtransition-events)

未来我们计划支持更多利用过渡原因的应用场景。

---

### 使用浏览器的视图过渡类型自定义动画 {#customize-animations-using-browser-view-transition-types}

当一个 [`ViewTransition`](/zh-doc-react/reference/react/ViewTransition/) 因过渡而激活时，React 会将所有过渡类型作为浏览器的[视图过渡类型](https://www.w3.org/TR/css-view-transitions-2/#active-view-transition-pseudo-examples)添加到元素上。

这样，你就可以根据 CSS 作用域定制不同的动画：

```js [11]
function Component() {
  return (
    <ViewTransition>
      <div>Hello</div>
    </ViewTransition>
  );
}

startTransition(() => {
  addTransitionType('my-transition-type');
  setShow(true);
});
```

```css
:root:active-view-transition-type(my-transition-type) {
  &::view-transition-...(...) {
    ...
  }
}
```

---

### 使用 View Transition Class 自定义动画 {#customize-animations-using-view-transition-class}

通过向 View Transition Class 传入对象，可以根据类型自定义已激活 `ViewTransition` 的动画：

```js
function Component() {
  return (
    <ViewTransition enter={{
      'my-transition-type': 'my-transition-class',
    }}>
      <div>Hello</div>
    </ViewTransition>
  );
}

// ...
startTransition(() => {
  addTransitionType('my-transition-type');
  setState(newState);
});
```

如果匹配多个类型，这些类型对应的类名会合并在一起。如果没有任何类型匹配，则改用特殊的 `"default"` 条目。只要任一类型的值为 `"none"`，该值就优先生效，ViewTransition 将被禁用（不分配名称）。

可以将它们与 enter/exit/update/layout/share props 结合，根据触发方式和过渡类型匹配。

```js
<ViewTransition enter={{
  'navigation-back': 'enter-right',
  'navigation-forward': 'enter-left',
}}
exit={{
  'navigation-back': 'exit-right',
  'navigation-forward': 'exit-left',
}}>
```

---

### 使用 ViewTransition 事件自定义动画 {#customize-animations-using-viewtransition-events}

使用 View Transition 事件，你可以按类型，以命令式方式定制已激活的 `ViewTransition` 的动画：

```
<ViewTransition onUpdate={(inst, types) => {
  if (types.includes('navigation-back')) {
    ...
  } else if (types.includes('navigation-forward')) {
    ...
  } else {
    ...
  }
}}>
```

这样，你就可以根据原因选择不同的命令式动画。
