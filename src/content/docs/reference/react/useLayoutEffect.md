---
title: "useLayoutEffect"
slug: "reference/react/useLayoutEffect"
original: "https://react.dev/reference/react/useLayoutEffect"
sourceHash: "b1ba36c04d049fe1feb41eb9efe7fa179a66f3c143f13bccfc4e24672d41ba60"
---

<span id="react-uselayouteffect-title"></span>

:::warning[注意]
`useLayoutEffect` 可能影响性能，尽可能优先使用 [`useEffect`](/zh-doc-react/reference/react/useEffect/)。
:::

`useLayoutEffect` 是 [`useEffect`](/zh-doc-react/reference/react/useEffect/) 的一个变体，它在浏览器重新绘制屏幕之前触发。

```js
useLayoutEffect(setup, dependencies?)
```

## 参考 {#reference}

### `useLayoutEffect(setup, dependencies?)` {#useinsertioneffect}

调用 `useLayoutEffect`，在浏览器重新绘制屏幕之前测量布局：

```js
import { useState, useRef, useLayoutEffect } from 'react';

function Tooltip() {
  const ref = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0);

  useLayoutEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height);
  }, []);
  // ...
```

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

- `setup`：包含 Effect 逻辑的函数。setup 函数也可以选择返回一个 *cleanup（清理）* 函数。组件[提交](/zh-doc-react/learn/render-and-commit/#step-3-react-commits-changes-to-the-dom)到 DOM 之后、浏览器重新绘制屏幕之前，React 会运行 setup 函数。每次因依赖项变化而提交后，React 先使用旧值运行 cleanup（如果提供了它），再使用新值运行 setup。组件从 DOM 移除前，React 将运行 cleanup 函数。
- **可选** `dependencies`：`setup` 中引用的所有响应式值列表。响应式值包括 props、state，以及直接在组件函数体中声明的所有变量和函数。若静态检查器已[针对 React 配置](/zh-doc-react/learn/editor-setup/#linting)，它会验证每个响应式值是否都被正确列为依赖项。依赖项列表必须具有固定数量的项，并以内联方式编写为 `[dep1, dep2, dep3]`。React 使用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 将各依赖与前一次的值比较。如果省略此参数，Effect 将在组件每次提交后重新执行。

#### 返回值 {#returns}

`useLayoutEffect` 返回 `undefined`。

#### 注意事项 {#caveats}

- `useLayoutEffect` 是 Hook，因此只能在**组件顶层**或自己的 Hook 中调用，不能在循环或条件中调用。如有此类需要，请提取组件并将 Effect 移入其中。
- 开启 Strict Mode 时，React 会在首次真实 setup 前**额外执行一次仅限开发环境的 setup+cleanup 循环**。这是压力测试，用于确保 cleanup 逻辑与 setup 逻辑相对应，并停止或撤销 setup 正在执行的操作。如果由此出现问题，请[实现 cleanup 函数](/zh-doc-react/learn/synchronizing-with-effects/#how-to-handle-the-effect-firing-twice-in-development)。
- 如果某些依赖项是在组件内定义的对象或函数，就可能**使 Effect 的重新运行次数超过实际需要**。可以移除不必要的[对象依赖](/zh-doc-react/reference/react/useEffect/#removing-unnecessary-object-dependencies)和[函数依赖](/zh-doc-react/reference/react/useEffect/#removing-unnecessary-function-dependencies)。还可以将[状态更新](/zh-doc-react/reference/react/useEffect/#updating-state-based-on-previous-state-from-an-effect)和[非响应式逻辑](/zh-doc-react/reference/react/useEffect/#reading-the-latest-props-and-state-from-an-effect)提取到 Effect 外。
- Effect **仅在客户端运行**，不会在服务端渲染期间运行。
- `useLayoutEffect` 中的代码以及由其调度的所有状态更新都会**阻止浏览器重新绘制屏幕**。过度使用会使应用变慢。尽可能优先使用 [`useEffect`](/zh-doc-react/reference/react/useEffect/)。
- 如果在 `useLayoutEffect` 内触发状态更新，React 会立即执行所有剩余的 Effect，包括 `useEffect`。

## 用法 {#usage}

### 在浏览器重新绘制屏幕前测量布局 {#measuring-layout-before-the-browser-repaints-the-screen}

大多数组件不需要知道自己在屏幕上的位置和大小来决定渲染内容。它们只需返回 JSX，然后浏览器计算其*布局*（位置和大小），并重新绘制屏幕。

有时候这样还不够。想象将光标悬停在元素上时出现一个 Tooltip。如果上方有足够空间，Tooltip 应出现在元素上方；但如果放不下，它应出现在下方。为了将 Tooltip 渲染在正确的最终位置，你需要知道它的高度（即上方是否容得下它）。

为此，需要分两遍渲染：

1. 在任意位置渲染 Tooltip（即使位置不正确）。
2. 测量其高度，并决定放置位置。
3. 在正确位置*再次*渲染 Tooltip。

**这些必须在浏览器重新绘制屏幕之前完成。** 你不希望用户看到 Tooltip 移动。在浏览器重新绘制屏幕之前调用 `useLayoutEffect` 测量布局：

```js {5-8}
function Tooltip() {
  const ref = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0); // You don't know real height yet

  useLayoutEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height); // Re-render now that you know the real height
  }, []);

  // ...use tooltipHeight in the rendering logic below...
}
```

具体流程如下：

1. `Tooltip` 以初始值 `tooltipHeight = 0` 渲染（因此可能位置不正确）。
2. React 将其放入 DOM，并执行 `useLayoutEffect` 中的代码。
3. `useLayoutEffect` [测量 Tooltip 内容的高度](https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect)，并触发立即重新渲染。
4. `Tooltip` 以真实的 `tooltipHeight` 再次渲染（因此位置正确）。
5. React 在 DOM 中更新它，浏览器最终显示 Tooltip。

将光标悬停在下方的按钮上，观察 Tooltip 如何根据空间是否充足调整位置：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useLayoutEffect#measuring-layout-before-the-browser-repaints-the-screen)
:::

```js
import ButtonWithTooltip from './ButtonWithTooltip.js';

export default function App() {
  return (
    <div>
      <ButtonWithTooltip
        tooltipContent={
          <div>
            This tooltip does not fit above the button.
            <br />
            This is why it's displayed below instead!
          </div>
        }
      >
        Hover over me (tooltip above)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
    </div>
  );
}
```

```js src/ButtonWithTooltip.js
import { useState, useRef } from 'react';
import Tooltip from './Tooltip.js';

export default function ButtonWithTooltip({ tooltipContent, ...rest }) {
  const [targetRect, setTargetRect] = useState(null);
  const buttonRef = useRef(null);
  return (
    <>
      <button
        {...rest}
        ref={buttonRef}
        onPointerEnter={() => {
          const rect = buttonRef.current.getBoundingClientRect();
          setTargetRect({
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
          });
        }}
        onPointerLeave={() => {
          setTargetRect(null);
        }}
      />
      {targetRect !== null && (
        <Tooltip targetRect={targetRect}>
          {tooltipContent}
        </Tooltip>
      )
    }
    </>
  );
}
```

```js src/Tooltip.js active
import { useRef, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import TooltipContainer from './TooltipContainer.js';

export default function Tooltip({ children, targetRect }) {
  const ref = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0);

  useLayoutEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height);
    console.log('Measured tooltip height: ' + height);
  }, []);

  let tooltipX = 0;
  let tooltipY = 0;
  if (targetRect !== null) {
    tooltipX = targetRect.left;
    tooltipY = targetRect.top - tooltipHeight;
    if (tooltipY < 0) {
      // It doesn't fit above, so place below.
      tooltipY = targetRect.bottom;
    }
  }

  return createPortal(
    <TooltipContainer x={tooltipX} y={tooltipY} contentRef={ref}>
      {children}
    </TooltipContainer>,
    document.body
  );
}
```

```js src/TooltipContainer.js
export default function TooltipContainer({ children, x, y, contentRef }) {
  return (
    <div
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        left: 0,
        top: 0,
        transform: `translate3d(${x}px, ${y}px, 0)`
      }}
    >
      <div ref={contentRef} className="tooltip">
        {children}
      </div>
    </div>
  );
}
```

```css
.tooltip {
  color: white;
  background: #222;
  border-radius: 4px;
  padding: 4px;
}
```

注意，即使 `Tooltip` 组件需要分两遍渲染（先将 `tooltipHeight` 初始化为 `0`，再使用真实测量的高度），你也只会看到最终结果。这就是在该示例中需要 `useLayoutEffect` 而非 [`useEffect`](/zh-doc-react/reference/react/useEffect/) 的原因。下面详细比较两者。

### useLayoutEffect 与 useEffect 的区别 {#examples}

#### `useLayoutEffect` 阻止浏览器重绘 {#uselayouteffect-blocks-the-browser-from-repainting}

React 保证 `useLayoutEffect` 内的代码及其调度的任何状态更新都会**在浏览器重新绘制屏幕之前**处理完毕。因此能先渲染 Tooltip、测量它，再次渲染 Tooltip，而用户不会察觉第一次额外渲染。换句话说，`useLayoutEffect` 会阻止浏览器绘制。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useLayoutEffect#uselayouteffect-blocks-the-browser-from-repainting)
:::

```js
import ButtonWithTooltip from './ButtonWithTooltip.js';

export default function App() {
  return (
    <div>
      <ButtonWithTooltip
        tooltipContent={
          <div>
            This tooltip does not fit above the button.
            <br />
            This is why it's displayed below instead!
          </div>
        }
      >
        Hover over me (tooltip above)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
    </div>
  );
}
```

```js src/ButtonWithTooltip.js
import { useState, useRef } from 'react';
import Tooltip from './Tooltip.js';

export default function ButtonWithTooltip({ tooltipContent, ...rest }) {
  const [targetRect, setTargetRect] = useState(null);
  const buttonRef = useRef(null);
  return (
    <>
      <button
        {...rest}
        ref={buttonRef}
        onPointerEnter={() => {
          const rect = buttonRef.current.getBoundingClientRect();
          setTargetRect({
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
          });
        }}
        onPointerLeave={() => {
          setTargetRect(null);
        }}
      />
      {targetRect !== null && (
        <Tooltip targetRect={targetRect}>
          {tooltipContent}
        </Tooltip>
      )
    }
    </>
  );
}
```

```js src/Tooltip.js active
import { useRef, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import TooltipContainer from './TooltipContainer.js';

export default function Tooltip({ children, targetRect }) {
  const ref = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0);

  useLayoutEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height);
  }, []);

  let tooltipX = 0;
  let tooltipY = 0;
  if (targetRect !== null) {
    tooltipX = targetRect.left;
    tooltipY = targetRect.top - tooltipHeight;
    if (tooltipY < 0) {
      // It doesn't fit above, so place below.
      tooltipY = targetRect.bottom;
    }
  }

  return createPortal(
    <TooltipContainer x={tooltipX} y={tooltipY} contentRef={ref}>
      {children}
    </TooltipContainer>,
    document.body
  );
}
```

```js src/TooltipContainer.js
export default function TooltipContainer({ children, x, y, contentRef }) {
  return (
    <div
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        left: 0,
        top: 0,
        transform: `translate3d(${x}px, ${y}px, 0)`
      }}
    >
      <div ref={contentRef} className="tooltip">
        {children}
      </div>
    </div>
  );
}
```

```css
.tooltip {
  color: white;
  background: #222;
  border-radius: 4px;
  padding: 4px;
}
```

#### `useEffect` 不阻止浏览器重绘 {#useeffect-does-not-block-the-browser}

下面是同一个示例，但将 `useLayoutEffect` 替换为 [`useEffect`](/zh-doc-react/reference/react/useEffect/)。如果设备速度较慢，有时可能看到 Tooltip “闪烁”，即在移动到正确位置之前短暂显示初始位置。

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useLayoutEffect#useeffect-does-not-block-the-browser)
:::

```js
import ButtonWithTooltip from './ButtonWithTooltip.js';

export default function App() {
  return (
    <div>
      <ButtonWithTooltip
        tooltipContent={
          <div>
            This tooltip does not fit above the button.
            <br />
            This is why it's displayed below instead!
          </div>
        }
      >
        Hover over me (tooltip above)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
    </div>
  );
}
```

```js src/ButtonWithTooltip.js
import { useState, useRef } from 'react';
import Tooltip from './Tooltip.js';

export default function ButtonWithTooltip({ tooltipContent, ...rest }) {
  const [targetRect, setTargetRect] = useState(null);
  const buttonRef = useRef(null);
  return (
    <>
      <button
        {...rest}
        ref={buttonRef}
        onPointerEnter={() => {
          const rect = buttonRef.current.getBoundingClientRect();
          setTargetRect({
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
          });
        }}
        onPointerLeave={() => {
          setTargetRect(null);
        }}
      />
      {targetRect !== null && (
        <Tooltip targetRect={targetRect}>
          {tooltipContent}
        </Tooltip>
      )
    }
    </>
  );
}
```

```js src/Tooltip.js active
import { useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import TooltipContainer from './TooltipContainer.js';

export default function Tooltip({ children, targetRect }) {
  const ref = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0);

  useEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height);
  }, []);

  let tooltipX = 0;
  let tooltipY = 0;
  if (targetRect !== null) {
    tooltipX = targetRect.left;
    tooltipY = targetRect.top - tooltipHeight;
    if (tooltipY < 0) {
      // It doesn't fit above, so place below.
      tooltipY = targetRect.bottom;
    }
  }

  return createPortal(
    <TooltipContainer x={tooltipX} y={tooltipY} contentRef={ref}>
      {children}
    </TooltipContainer>,
    document.body
  );
}
```

```js src/TooltipContainer.js
export default function TooltipContainer({ children, x, y, contentRef }) {
  return (
    <div
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        left: 0,
        top: 0,
        transform: `translate3d(${x}px, ${y}px, 0)`
      }}
    >
      <div ref={contentRef} className="tooltip">
        {children}
      </div>
    </div>
  );
}
```

```css
.tooltip {
  color: white;
  background: #222;
  border-radius: 4px;
  padding: 4px;
}
```

为了更容易复现这个 bug，该版本在渲染时添加了人为延迟。React 会让浏览器先绘制屏幕，再处理 `useEffect` 中的状态更新。因此 Tooltip 出现闪烁：

:::info[交互示例]
[在 React 官方原文章节中运行、编辑此示例](https://react.dev/reference/react/useLayoutEffect#useeffect-does-not-block-the-browser)
:::

```js
import ButtonWithTooltip from './ButtonWithTooltip.js';

export default function App() {
  return (
    <div>
      <ButtonWithTooltip
        tooltipContent={
          <div>
            This tooltip does not fit above the button.
            <br />
            This is why it's displayed below instead!
          </div>
        }
      >
        Hover over me (tooltip above)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
    </div>
  );
}
```

```js src/ButtonWithTooltip.js
import { useState, useRef } from 'react';
import Tooltip from './Tooltip.js';

export default function ButtonWithTooltip({ tooltipContent, ...rest }) {
  const [targetRect, setTargetRect] = useState(null);
  const buttonRef = useRef(null);
  return (
    <>
      <button
        {...rest}
        ref={buttonRef}
        onPointerEnter={() => {
          const rect = buttonRef.current.getBoundingClientRect();
          setTargetRect({
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
          });
        }}
        onPointerLeave={() => {
          setTargetRect(null);
        }}
      />
      {targetRect !== null && (
        <Tooltip targetRect={targetRect}>
          {tooltipContent}
        </Tooltip>
      )
    }
    </>
  );
}
```

```js {expectedErrors: {'react-compiler': [10, 11]}} src/Tooltip.js active
import { useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import TooltipContainer from './TooltipContainer.js';

export default function Tooltip({ children, targetRect }) {
  const ref = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0);

  // This artificially slows down rendering
  let now = performance.now();
  while (performance.now() - now < 100) {
    // Do nothing for a bit...
  }

  useEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height);
  }, []);

  let tooltipX = 0;
  let tooltipY = 0;
  if (targetRect !== null) {
    tooltipX = targetRect.left;
    tooltipY = targetRect.top - tooltipHeight;
    if (tooltipY < 0) {
      // It doesn't fit above, so place below.
      tooltipY = targetRect.bottom;
    }
  }

  return createPortal(
    <TooltipContainer x={tooltipX} y={tooltipY} contentRef={ref}>
      {children}
    </TooltipContainer>,
    document.body
  );
}
```

```js src/TooltipContainer.js
export default function TooltipContainer({ children, x, y, contentRef }) {
  return (
    <div
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        left: 0,
        top: 0,
        transform: `translate3d(${x}px, ${y}px, 0)`
      }}
    >
      <div ref={contentRef} className="tooltip">
        {children}
      </div>
    </div>
  );
}
```

```css
.tooltip {
  color: white;
  background: #222;
  border-radius: 4px;
  padding: 4px;
}
```

将该示例改为 `useLayoutEffect`，观察即使渲染变慢，它仍会阻止绘制。

:::info[说明]
分两遍渲染并阻塞浏览器会损害性能，应尽可能避免。
:::

## 故障排查 {#troubleshooting}
### 出现错误：“useLayoutEffect does nothing on the server” {#im-getting-an-error-uselayouteffect-does-nothing-on-the-server}

`useLayoutEffect` 的目的是使组件能[利用布局信息进行渲染](#measuring-layout-before-the-browser-repaints-the-screen)：

1. 渲染初始内容。
2. 在*浏览器重新绘制屏幕之前*测量布局。
3. 使用已读取的布局信息渲染最终内容。

当你或框架使用[服务端渲染](/zh-doc-react/reference/react-dom/server/)时，React 应用在服务端首次渲染为 HTML。这样可以在 JavaScript 代码加载之前显示初始 HTML。

问题在于服务端没有布局信息。

在[前面的示例](#measuring-layout-before-the-browser-repaints-the-screen)中，`Tooltip` 组件中的 `useLayoutEffect` 调用根据内容高度将自己正确定位（在内容上方或下方）。如果尝试将 `Tooltip` 作为初始服务端 HTML 的一部分渲染，就不可能确定其位置。服务端尚不存在布局！所以即使在服务端进行了渲染，客户端 JavaScript 加载并运行后也会发生位置“跳动”。

通常，依赖布局信息的组件本来就不需要在服务端渲染。例如，初始渲染期间显示 `Tooltip` 可能就没有意义；它是由客户端交互触发的。

如果遇到这个问题，可以选择以下几种方式：

- 使用 [`useEffect`](/zh-doc-react/reference/react/useEffect/) 替换 `useLayoutEffect`。这告诉 React，可以显示首次渲染的结果而不阻止绘制（因为原始 HTML 在 Effect 运行前就可见）。
- 或者调用 [`use(browser())`](/zh-doc-react/reference/react/use/#use-browser)，将组件标记为仅限浏览器。在服务端渲染期间，React 将替换其内容，直到最近的 [`<Suspense>`](/zh-doc-react/reference/react/Suspense/) 边界，显示加载占位内容（例如加载转圈或闪烁占位）。
- 或者[将组件标记为仅限客户端](/zh-doc-react/reference/react/Suspense/#providing-a-fallback-for-server-errors-and-client-only-content)。这告诉 React，在服务端渲染期间，将其内容一直替换到最近的 `<Suspense>` 边界，显示加载占位内容。
- 或者等水合完成后再渲染使用 `useLayoutEffect` 的组件。保留一个布尔值状态 `isMounted`，初始值为 `false`，并在 `useEffect` 中将其设为 `true`。渲染逻辑可以写作 `return isMounted ? <RealContent /> : <FallbackContent />`。在服务端及水合期间，用户看到的都是不应调用 `useLayoutEffect` 的 `FallbackContent`。随后 React 会将它替换为仅在客户端运行、可包含 `useLayoutEffect` 调用的 `RealContent`。
- 如果你的组件与外部数据存储同步，使用 `useLayoutEffect` 的原因并非测量布局，可以考虑使用[支持服务端渲染](/zh-doc-react/reference/react/useSyncExternalStore/#adding-support-for-server-rendering)的 [`useSyncExternalStore`](/zh-doc-react/reference/react/useSyncExternalStore/)。
