---
title: "通用组件（例如 <div>）"
slug: "reference/react-dom/components/common"
original: "https://react.dev/reference/react-dom/components/common"
sourceHash: "155a4f1280a6c0a2f711c04c0b57b57e7ef61b596f9b4b4b59209855532b9398"
---

所有浏览器内置组件，例如 [`<div>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div)，都支持一些通用的 props 和事件。





---

## 参考 {#reference}

### 通用组件（例如 `<div>`） {#common}

```js
<div className="wrapper">Some content</div>
```

[参见下方更多示例。](#usage)

#### Props {#common-props}

所有内置组件均支持这些 React 专用 props：

* `children`：React 节点（元素、字符串、数字、[Portal](/zh-doc-react/reference/react-dom/createPortal/)、诸如 `null`、`undefined` 和布尔值等空节点，或其他 React 节点组成的数组）。指定组件内部的内容。使用 JSX 时，通常通过嵌套标签（例如 `<div><span /></div>`）来隐式指定 `children` prop。

* `dangerouslySetInnerHTML`：形如 `{ __html: '<p>some html</p>' }` 的对象，其中包含原始 HTML 字符串或 [`TrustedHTML`](https://developer.mozilla.org/en-US/docs/Web/API/TrustedHTML) 值。覆盖 DOM 节点的 [`innerHTML`](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML) 属性，并在其中显示传入的 HTML。使用时必须极其谨慎！如果其中的 HTML 不可信（例如来自用户数据），就有引入 [XSS](https://en.wikipedia.org/wiki/Cross-site_scripting) 漏洞的风险。[进一步了解 dangerouslySetInnerHTML 的用法。](#dangerously-setting-the-inner-html)

* `ref`：由 [`useRef`](/zh-doc-react/reference/react/useRef/) 或 [`createRef`](/zh-doc-react/reference/react/createRef/) 创建的 ref 对象，或 [ref 回调函数](#ref-callback)，也可以是用于 [旧版 ref](https://reactjs.org/docs/refs-and-the-dom.html#legacy-api-string-refs) 的字符串。该 ref 将被赋值为此节点对应的 DOM 元素。[进一步了解如何通过 ref 操作 DOM。](#manipulating-a-dom-node-with-a-ref)

* `suppressContentEditableWarning`：布尔值。如果为 `true`，则抑制 React 对同时具有 `children` 和 `contentEditable={true}` 的元素发出的警告（通常两者不能一起使用）。如果你正在构建手动管理 `contentEditable` 内容的文本输入库，可以使用它。

* `suppressHydrationWarning`：布尔值。如果使用 [服务端渲染](/zh-doc-react/reference/react-dom/server/)，当服务端和客户端渲染的内容不同时，通常会发出警告。极少数情况下（例如时间戳），很难甚至无法保证完全一致。将 `suppressHydrationWarning` 设为 `true`，React 就不会对该元素的属性和内容不匹配发出警告。它只作用于一层元素，旨在作为一种应急手段。请勿滥用。[了解如何抑制 hydration 错误。](/zh-doc-react/reference/react-dom/client/hydrateRoot/#suppressing-unavoidable-hydration-mismatch-errors)

* `style`：包含 CSS 样式的对象，例如 `{ fontWeight: 'bold', margin: 20 }`。类似于 DOM 的 [`style`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/style) 属性，CSS 属性名需要写成 `camelCase`，例如 `fontWeight` 而非 `font-weight`。值可以是字符串或数字。如果传入数字（例如 `width: 100`），React 会自动在值后追加 `px`（像素），除非该属性是 [无单位属性](https://github.com/react/react/blob/81d4ee9ca5c405dce62f64e61506b8e155f38d8d/packages/react-dom-bindings/src/shared/CSSProperty.js#L8-L57)。建议仅在事先不知道样式值的动态样式场景使用 `style`。其他情况下，使用 `className` 应用普通 CSS 类更高效。[进一步了解 className 和 style。](#applying-css-styles)

所有内置组件也支持这些标准 DOM props：

* [`accessKey`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/accesskey)：字符串。指定元素的键盘快捷键。[通常不推荐使用。](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/accesskey#accessibility_concerns)
* [`aria-*`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes)：ARIA 属性用于指定元素在无障碍树中的信息。完整参考请参见 [ARIA attributes](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes)。在 React 中，所有 ARIA 属性名都与 HTML 完全一致。
* [`autoCapitalize`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/autocapitalize)：字符串。指定是否以及如何将用户输入自动转换为大写。
* [`className`](https://developer.mozilla.org/en-US/docs/Web/API/Element/className)：字符串。指定元素的 CSS 类名。[进一步了解如何应用 CSS 样式。](#applying-css-styles)
* [`contentEditable`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/contenteditable)：布尔值。如果为 `true`，浏览器允许用户直接编辑渲染后的元素。这用于实现像 [Lexical.](https://lexical.dev/) 这样的富文本输入库。如果尝试向具有 `contentEditable={true}` 的元素传入 React children，React 会发出警告，因为用户编辑后 React 将无法更新其内容。
* [`data-*`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/data-*)：data 属性用于给元素附加一些字符串数据，例如 `data-fruit="banana"`。在 React 中不常用，因为通常直接从 props 或 state 读取数据。
* [`dir`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/dir)：`'ltr'` 或 `'rtl'`。指定元素的文字方向。
* [`draggable`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/draggable)：布尔值。指定元素是否可拖动。属于 [HTML 拖放 API](https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API) 的一部分。
* [`enterKeyHint`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/enterKeyHint)：字符串。指定虚拟键盘的 Enter 键所呈现的操作。
* [`htmlFor`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLLabelElement/htmlFor)：字符串。对于 [`<label>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/label) 和 [`<output>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/output)，允许将标签 [关联到某个控件](/zh-doc-react/reference/react-dom/components/input/#providing-a-label-for-an-input)。与 [HTML 的 for 属性](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/for) 相同。React 使用 DOM 标准属性名（`htmlFor`），而不是 HTML 属性名。
* [`hidden`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/hidden)：布尔值或字符串。指定元素是否应隐藏。
* [`id`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/id)：字符串。指定该元素的唯一标识符，可以用于之后查找它或将其与其他元素关联。使用 [`useId`](/zh-doc-react/reference/react/useId/) 生成标识符，以免同一组件的多个实例发生冲突。
* [`is`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/is)：字符串。设置后，组件将像 [自定义元素](/zh-doc-react/reference/react-dom/components/#custom-html-elements) 一样运行。
* [`inputMode`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/inputmode)：字符串。指定显示哪种键盘（例如文本、数字或电话）。
* [`itemProp`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/itemprop)：字符串。指定元素所代表的属性，供结构化数据爬虫使用。
* [`lang`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/lang)：字符串。指定元素的语言。
* [`onAnimationEnd`](https://developer.mozilla.org/en-US/docs/Web/API/Element/animationend_event)：[`AnimationEvent` 处理函数](#animationevent-handler)。CSS 动画结束时触发。
* `onAnimationEndCapture`：`onAnimationEnd` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onAnimationIteration`](https://developer.mozilla.org/en-US/docs/Web/API/Element/animationiteration_event)：[`AnimationEvent` 处理函数](#animationevent-handler)。CSS 动画的一次迭代结束、下一次迭代开始时触发。
* `onAnimationIterationCapture`：`onAnimationIteration` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onAnimationStart`](https://developer.mozilla.org/en-US/docs/Web/API/Element/animationstart_event)：[`AnimationEvent` 处理函数](#animationevent-handler)。CSS 动画开始时触发。
* `onAnimationStartCapture`：`onAnimationStart` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onAuxClick`](https://developer.mozilla.org/en-US/docs/Web/API/Element/auxclick_event)：[`MouseEvent` 处理函数](#mouseevent-handler)。点击非主指针按键时触发。
* `onAuxClickCapture`：`onAuxClick` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* `onBeforeInput`：[`InputEvent` 处理函数](#inputevent-handler)。在可编辑元素的值被修改之前触发。React 尚未使用原生 [`beforeinput`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/beforeinput_event) 事件，而是尝试通过其他事件提供兼容实现。
* `onBeforeInputCapture`：`onBeforeInput` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* `onBlur`：[`FocusEvent` 处理函数](#focusevent-handler)。元素失去焦点时触发。与浏览器内置的 [`blur`](https://developer.mozilla.org/en-US/docs/Web/API/Element/blur_event) 事件不同，React 中的 `onBlur` 会冒泡。
* `onBlurCapture`：`onBlur` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onClick`](https://developer.mozilla.org/en-US/docs/Web/API/Element/click_event)：[`MouseEvent` 处理函数](#mouseevent-handler)。点击指向设备的主按键时触发。
* `onClickCapture`：`onClick` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onCompositionStart`](https://developer.mozilla.org/en-US/docs/Web/API/Element/compositionstart_event)：[`CompositionEvent` 处理函数](#compositionevent-handler)。[输入法编辑器](https://developer.mozilla.org/en-US/docs/Glossary/Input_method_editor) 开始新的组合输入会话时触发。
* `onCompositionStartCapture`：`onCompositionStart` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onCompositionEnd`](https://developer.mozilla.org/en-US/docs/Web/API/Element/compositionend_event)：[`CompositionEvent` 处理函数](#compositionevent-handler)。[输入法编辑器](https://developer.mozilla.org/en-US/docs/Glossary/Input_method_editor) 完成或取消组合输入会话时触发。
* `onCompositionEndCapture`：`onCompositionEnd` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onCompositionUpdate`](https://developer.mozilla.org/en-US/docs/Web/API/Element/compositionupdate_event)：[`CompositionEvent` 处理函数](#compositionevent-handler)。[输入法编辑器](https://developer.mozilla.org/en-US/docs/Glossary/Input_method_editor) 接收新字符时触发。
* `onCompositionUpdateCapture`：`onCompositionUpdate` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onContextMenu`](https://developer.mozilla.org/en-US/docs/Web/API/Element/contextmenu_event)：[`MouseEvent` 处理函数](#mouseevent-handler)。用户尝试打开上下文菜单时触发。
* `onContextMenuCapture`：`onContextMenu` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onCopy`](https://developer.mozilla.org/en-US/docs/Web/API/Element/copy_event)：[`ClipboardEvent` 处理函数](#clipboadevent-handler)。用户尝试将内容复制到剪贴板时触发。
* `onCopyCapture`：`onCopy` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onCut`](https://developer.mozilla.org/en-US/docs/Web/API/Element/cut_event)：[`ClipboardEvent` 处理函数](#clipboadevent-handler)。用户尝试将内容剪切到剪贴板时触发。
* `onCutCapture`：`onCut` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* `onDoubleClick`：[`MouseEvent` 处理函数](#mouseevent-handler)。用户双击时触发。对应浏览器的 [`dblclick` 事件](https://developer.mozilla.org/en-US/docs/Web/API/Element/dblclick_event)。
* `onDoubleClickCapture`：`onDoubleClick` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onDrag`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/drag_event)：[`DragEvent` 处理函数](#dragevent-handler)。用户正在拖动某个内容时触发。
* `onDragCapture`：`onDrag` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onDragEnd`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dragend_event)：[`DragEvent` 处理函数](#dragevent-handler)。用户停止拖动某个内容时触发。
* `onDragEndCapture`：`onDragEnd` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onDragEnter`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dragenter_event)：[`DragEvent` 处理函数](#dragevent-handler)。拖动的内容进入有效的放置目标时触发。
* `onDragEnterCapture`：`onDragEnter` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onDragOver`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dragover_event)：[`DragEvent` 处理函数](#dragevent-handler)。拖动内容经过有效放置目标时，在该目标上触发。必须在此调用 `e.preventDefault()` 以允许放置。
* `onDragOverCapture`：`onDragOver` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onDragStart`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dragstart_event)：[`DragEvent` 处理函数](#dragevent-handler)。用户开始拖动元素时触发。
* `onDragStartCapture`：`onDragStart` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onDrop`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/drop_event)：[`DragEvent` 处理函数](#dragevent-handler)。某个内容被放置到有效的放置目标时触发。
* `onDropCapture`：`onDrop` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* `onFocus`：[`FocusEvent` 处理函数](#focusevent-handler)。元素获得焦点时触发。与浏览器内置的 [`focus`](https://developer.mozilla.org/en-US/docs/Web/API/Element/focus_event) 事件不同，React 中的 `onFocus` 会冒泡。
* `onFocusCapture`：`onFocus` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onGotPointerCapture`](https://developer.mozilla.org/en-US/docs/Web/API/Element/gotpointercapture_event)：[`PointerEvent` 处理函数](#pointerevent-handler)。元素通过程序捕获指针时触发。
* `onGotPointerCaptureCapture`：`onGotPointerCapture` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onKeyDown`](https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event)：[`KeyboardEvent` 处理函数](#keyboardevent-handler)。按下按键时触发。
* `onKeyDownCapture`：`onKeyDown` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onKeyPress`](https://developer.mozilla.org/en-US/docs/Web/API/Element/keypress_event)：[`KeyboardEvent` 处理函数](#keyboardevent-handler)。已弃用。请改用 `onKeyDown` 或 `onBeforeInput`。
* `onKeyPressCapture`：`onKeyPress` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onKeyUp`](https://developer.mozilla.org/en-US/docs/Web/API/Element/keyup_event)：[`KeyboardEvent` 处理函数](#keyboardevent-handler)。释放按键时触发。
* `onKeyUpCapture`：`onKeyUp` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onLostPointerCapture`](https://developer.mozilla.org/en-US/docs/Web/API/Element/lostpointercapture_event)：[`PointerEvent` 处理函数](#pointerevent-handler)。元素停止捕获指针时触发。
* `onLostPointerCaptureCapture`：`onLostPointerCapture` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onMouseDown`](https://developer.mozilla.org/en-US/docs/Web/API/Element/mousedown_event)：[`MouseEvent` 处理函数](#mouseevent-handler)。按下指针按键时触发。
* `onMouseDownCapture`：`onMouseDown` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onMouseEnter`](https://developer.mozilla.org/en-US/docs/Web/API/Element/mouseenter_event)：[`MouseEvent` 处理函数](#mouseevent-handler)。指针移入元素时触发。没有捕获阶段。`onMouseLeave` 和 `onMouseEnter` 会改为从离开的元素传播到进入的元素。
* [`onMouseLeave`](https://developer.mozilla.org/en-US/docs/Web/API/Element/mouseleave_event)：[`MouseEvent` 处理函数](#mouseevent-handler)。指针移出元素时触发。没有捕获阶段。`onMouseLeave` 和 `onMouseEnter` 会改为从离开的元素传播到进入的元素。
* [`onMouseMove`](https://developer.mozilla.org/en-US/docs/Web/API/Element/mousemove_event)：[`MouseEvent` 处理函数](#mouseevent-handler)。指针坐标变化时触发。
* `onMouseMoveCapture`：`onMouseMove` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onMouseOut`](https://developer.mozilla.org/en-US/docs/Web/API/Element/mouseout_event)：[`MouseEvent` 处理函数](#mouseevent-handler)。指针移出元素或移入其子元素时触发。
* `onMouseOutCapture`：`onMouseOut` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onMouseUp`](https://developer.mozilla.org/en-US/docs/Web/API/Element/mouseup_event)：[`MouseEvent` 处理函数](#mouseevent-handler)。释放指针按键时触发。
* `onMouseUpCapture`：`onMouseUp` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onPointerCancel`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointercancel_event)：[`PointerEvent` 处理函数](#pointerevent-handler)。浏览器取消指针交互时触发。
* `onPointerCancelCapture`：`onPointerCancel` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onPointerDown`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointerdown_event)：[`PointerEvent` 处理函数](#pointerevent-handler)。指针变为活动状态时触发。
* `onPointerDownCapture`：`onPointerDown` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onPointerEnter`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointerenter_event)：[`PointerEvent` 处理函数](#pointerevent-handler)。指针移入元素时触发。没有捕获阶段。`onPointerLeave` 和 `onPointerEnter` 会改为从离开的元素传播到进入的元素。
* [`onPointerLeave`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointerleave_event)：[`PointerEvent` 处理函数](#pointerevent-handler)。指针移出元素时触发。没有捕获阶段。`onPointerLeave` 和 `onPointerEnter` 会改为从离开的元素传播到进入的元素。
* [`onPointerMove`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointermove_event)：[`PointerEvent` 处理函数](#pointerevent-handler)。指针坐标变化时触发。
* `onPointerMoveCapture`：`onPointerMove` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onPointerOut`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointerout_event)：[`PointerEvent` 处理函数](#pointerevent-handler)。指针移出元素、指针交互被取消或发生[其他几种情况](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointerout_event)时触发。
* `onPointerOutCapture`：`onPointerOut` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onPointerUp`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointerup_event)：[`PointerEvent` 处理函数](#pointerevent-handler)。指针不再处于活动状态时触发。
* `onPointerUpCapture`：`onPointerUp` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onPaste`](https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event)：[`ClipboardEvent` 处理函数](#clipboadevent-handler)。用户尝试从剪贴板粘贴内容时触发。
* `onPasteCapture`：`onPaste` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onScroll`](https://developer.mozilla.org/en-US/docs/Web/API/Element/scroll_event)：[`Event` 处理函数](#event-handler)。元素滚动时触发。此事件不会冒泡。
* `onScrollCapture`：`onScroll` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onSelect`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/select_event)：[`Event` 处理函数](#event-handler)。输入框等可编辑元素中的选区发生变化后触发。React 扩展了 `onSelect` 事件，使其也适用于 `contentEditable={true}` 元素。此外，React 还扩展了该事件，使其在选区为空以及发生编辑（可能影响选区）时也能触发。
* `onSelectCapture`：`onSelect` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onTouchCancel`](https://developer.mozilla.org/en-US/docs/Web/API/Element/touchcancel_event)：[`TouchEvent` 处理函数](#touchevent-handler)。浏览器取消触摸交互时触发。
* `onTouchCancelCapture`：`onTouchCancel` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onTouchEnd`](https://developer.mozilla.org/en-US/docs/Web/API/Element/touchend_event)：[`TouchEvent` 处理函数](#touchevent-handler)。一个或多个触点被移除时触发。
* `onTouchEndCapture`：`onTouchEnd` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onTouchMove`](https://developer.mozilla.org/en-US/docs/Web/API/Element/touchmove_event)：[`TouchEvent` 处理函数](#touchevent-handler)。一个或多个触点移动时触发。
* `onTouchMoveCapture`：`onTouchMove` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onTouchStart`](https://developer.mozilla.org/en-US/docs/Web/API/Element/touchstart_event)：[`TouchEvent` 处理函数](#touchevent-handler)。一个或多个触点落下时触发。
* `onTouchStartCapture`：`onTouchStart` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onTransitionEnd`](https://developer.mozilla.org/en-US/docs/Web/API/Element/transitionend_event)：[`TransitionEvent` 处理函数](#transitionevent-handler)。CSS 过渡完成时触发。
* `onTransitionEndCapture`：`onTransitionEnd` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onWheel`](https://developer.mozilla.org/en-US/docs/Web/API/Element/wheel_event)：[`WheelEvent` 处理函数](#wheelevent-handler)。用户转动滚轮时触发。
* `onWheelCapture`：`onWheel` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`role`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles)：字符串。为辅助技术显式指定元素角色。
* [`slot`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles)：字符串。指定 Shadow DOM 中的插槽名。在 React 中，等效的模式通常是将 JSX 作为 props 传递，例如 `<Layout left={<Sidebar />} right={<Content />} />`。
* [`spellCheck`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/spellcheck)：布尔值或 null。显式设为 `true` 或 `false` 时启用或禁用拼写检查。
* [`tabIndex`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/tabindex)：数字。覆盖默认的 Tab 键行为。[避免使用除 -1 和 0 之外的值。](https://www.tpgi.com/using-the-tabindex-attribute/)
* [`title`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/title)：字符串。指定元素的工具提示文本。
* [`translate`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/translate)：`'yes'` 或 `'no'`。传入 `'no'` 可将元素内容排除在翻译范围之外。

你还可以将自定义属性作为 props 传递，例如 `mycustomprop="someValue"`。这在集成第三方库时可能很有用。自定义属性名必须为小写，且不能以 `on` 开头。值将转换为字符串。如果传入 `null` 或 `undefined`，自定义属性将被移除。
以下事件仅在 [`<form>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form) 元素上触发：

* [`onReset`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/reset_event)：[`Event` 处理函数](#event-handler)。表单重置时触发。
* `onResetCapture`：`onReset` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onSubmit`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/submit_event)：[`Event` 处理函数](#event-handler)。表单提交时触发。
* `onSubmitCapture`：`onSubmit` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。

以下事件仅在 [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog) 元素上触发。与浏览器事件不同，它们在 React 中会冒泡：

* [`onCancel`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/cancel_event)：[`Event` 处理函数](#event-handler)。用户尝试关闭对话框时触发。
* `onCancelCapture`：`onCancel` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onClose`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/close_event)：[`Event` 处理函数](#event-handler)。对话框已关闭时触发。
* `onCloseCapture`：`onClose` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。

以下事件仅在 [`<details>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details) 元素上触发。与浏览器事件不同，它们在 React 中会冒泡：

* [`onToggle`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDetailsElement/toggle_event)：[`Event` 处理函数](#event-handler)。用户切换 details 的展开或收起状态时触发。
* `onToggleCapture`：`onToggle` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。

以下事件在 [`<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img)、[`<iframe>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/iframe)、[`<object>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/object)、[`<embed>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/embed)、[`<link>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link) 和 [SVG `<image>`](https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorial/SVG_Image_Tag) 元素上触发。与浏览器事件不同，它们在 React 中会冒泡：

* `onLoad`：[`Event` 处理函数](#event-handler)。资源加载完成时触发。
* `onLoadCapture`：`onLoad` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onError`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/error_event)：[`Event` 处理函数](#event-handler)。资源无法加载时触发。
* `onErrorCapture`：`onError` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。

以下事件在 [`<audio>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/audio) 和 [`<video>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video) 等资源元素上触发。与浏览器事件不同，它们在 React 中会冒泡：

* [`onAbort`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/abort_event)：[`Event` 处理函数](#event-handler)。资源尚未完全加载，但不是由于错误时触发。
* `onAbortCapture`：`onAbort` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onCanPlay`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/canplay_event)：[`Event` 处理函数](#event-handler)。已有足够的数据开始播放，但不足以在不缓冲的情况下播放至结束时触发。
* `onCanPlayCapture`：`onCanPlay` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onCanPlayThrough`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/canplaythrough_event)：[`Event` 处理函数](#event-handler)。已有足够的数据，预计能够开始播放并且无需缓冲即可播放至结束时触发。
* `onCanPlayThroughCapture`：`onCanPlayThrough` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onDurationChange`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/durationchange_event)：[`Event` 处理函数](#event-handler)。媒体时长更新时触发。
* `onDurationChangeCapture`：`onDurationChange` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onEmptied`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/emptied_event)：[`Event` 处理函数](#event-handler)。媒体内容变为空时触发。
* `onEmptiedCapture`：`onEmptied` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onEncrypted`](https://w3c.github.io/encrypted-media/#dom-evt-encrypted)：[`Event` 处理函数](#event-handler)。浏览器遇到加密媒体时触发。
* `onEncryptedCapture`：`onEncrypted` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onEnded`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/ended_event)：[`Event` 处理函数](#event-handler)。因没有剩余内容可播放而停止播放时触发。
* `onEndedCapture`：`onEnded` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onError`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/error_event)：[`Event` 处理函数](#event-handler)。资源无法加载时触发。
* `onErrorCapture`：`onError` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onLoadedData`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/loadeddata_event)：[`Event` 处理函数](#event-handler)。当前播放帧加载完成时触发。
* `onLoadedDataCapture`：`onLoadedData` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onLoadedMetadata`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/loadedmetadata_event)：[`Event` 处理函数](#event-handler)。元数据加载完成时触发。
* `onLoadedMetadataCapture`：`onLoadedMetadata` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onLoadStart`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/loadstart_event)：[`Event` 处理函数](#event-handler)。浏览器开始加载资源时触发。
* `onLoadStartCapture`：`onLoadStart` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onPause`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause_event)：[`Event` 处理函数](#event-handler)。媒体暂停时触发。
* `onPauseCapture`：`onPause` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onPlay`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play_event)：[`Event` 处理函数](#event-handler)。媒体不再暂停时触发。
* `onPlayCapture`：`onPlay` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onPlaying`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/playing_event)：[`Event` 处理函数](#event-handler)。媒体开始或重新开始播放时触发。
* `onPlayingCapture`：`onPlaying` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onProgress`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/progress_event)：[`Event` 处理函数](#event-handler)。资源加载期间定期触发。
* `onProgressCapture`：`onProgress` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onRateChange`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/ratechange_event)：[`Event` 处理函数](#event-handler)。播放速率变化时触发。
* `onRateChangeCapture`：`onRateChange` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* `onResize`：[`Event` 处理函数](#event-handler)。视频尺寸变化时触发。
* `onResizeCapture`：`onResize` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onSeeked`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/seeked_event)：[`Event` 处理函数](#event-handler)。跳转播放位置操作完成时触发。
* `onSeekedCapture`：`onSeeked` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onSeeking`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/seeking_event)：[`Event` 处理函数](#event-handler)。跳转播放位置操作开始时触发。
* `onSeekingCapture`：`onSeeking` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onStalled`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/stalled_event)：[`Event` 处理函数](#event-handler)。浏览器正在等待数据，但数据持续未能加载时触发。
* `onStalledCapture`：`onStalled` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onSuspend`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/suspend_event)：[`Event` 处理函数](#event-handler)。资源加载被暂停时触发。
* `onSuspendCapture`：`onSuspend` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onTimeUpdate`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/timeupdate_event)：[`Event` 处理函数](#event-handler)。当前播放时间更新时触发。
* `onTimeUpdateCapture`：`onTimeUpdate` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onVolumeChange`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/volumechange_event)：[`Event` 处理函数](#event-handler)。音量变化时触发。
* `onVolumeChangeCapture`：`onVolumeChange` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。
* [`onWaiting`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/waiting_event)：[`Event` 处理函数](#event-handler)。由于暂时缺少数据而停止播放时触发。
* `onWaitingCapture`：`onWaiting` 的[捕获阶段](/zh-doc-react/learn/responding-to-events/#capture-phase-events)触发版本。

#### 注意事项 {#common-caveats}

- 不能同时传递 `children` 和 `dangerouslySetInnerHTML`。
- 一些事件（例如 `onAbort` 和 `onLoad`）在浏览器中不冒泡，但在 React 中会冒泡。

---

### `ref` 回调函数 {#ref-callback}

除了 ref 对象（例如 [`useRef`](/zh-doc-react/reference/react/useRef/#manipulating-the-dom-with-a-ref) 返回的对象），也可以向 `ref` 属性传递函数。

```js
<div ref={(node) => {
  console.log('Attached', node);

  return () => {
    console.log('Clean up', node)
  }
}}>
```

[查看使用 ref 回调的示例。](/zh-doc-react/learn/manipulating-the-dom-with-refs/#how-to-manage-a-list-of-refs-using-a-ref-callback)

当 `<div>` DOM 节点被添加到屏幕时，React 会调用你的 `ref` 回调，并将 DOM `node` 作为参数传入。当该 `<div>` DOM 节点被移除时，React 会调用回调返回的清理函数。

每当你传入一个 *不同的* `ref` 回调时，React 也会调用该回调。上例中的 `(node) => { ... }` 在每次渲染时都是不同的函数。组件重新渲染时，React 会调用 *上一个* 函数返回的清理函数，再将 DOM 节点传给 *下一个* 函数。如果未返回清理函数，则会改为调用 *上一个* 函数并传入 `null`。

#### 参数 {#ref-callback-parameters}

* `node`：DOM 节点。ref 被附加时，React 会将 DOM 节点传给你。除非每次渲染都为 `ref` 回调传入同一个函数引用，否则每次组件重新渲染时都会暂时清理并重新建立回调。

:::info[注意]

#### React 19 为 `ref` 回调新增了清理函数。 {#react-19-added-cleanup-functions-for-ref-callbacks}

为了向后兼容，如果 `ref` 回调未返回清理函数，ref 分离时将以 `null` 作为节点参数再次调用回调。未来版本将移除这一行为。

:::

#### 返回值 {#returns}
* **可选** `cleanup function`：当 `ref` 分离时，React 会调用清理函数。如果 `ref` 回调未返回函数，React 会在 ref 分离时再次调用它，并传入 `null`。未来版本将移除这一行为。

#### 注意事项 {#caveats}

* 开启 Strict Mode 时，React 会在第一次真正的 setup 之前，**额外执行一次仅开发环境中的 setup + cleanup 周期**。这是一次压力测试，确保清理逻辑与 setup 逻辑相对应，停止或撤销 setup 正在执行的工作。如果这导致问题，请实现清理函数。
* 当传入一个 *不同的* `ref` 回调时，React 会调用 *上一个* 回调的清理函数（若提供）。若未定义清理函数，则以 `null` 为参数调用 `ref` 回调。随后将 DOM 节点传给 *下一个* 函数。

---

### React 事件对象 {#react-event-object}

事件处理函数会收到一个 *React 事件对象*，有时也称为“合成事件”。

```js
<button onClick={e => {
  console.log(e); // React event object
}} />
```

它遵循与底层 DOM 事件相同的标准，但修正了一些浏览器之间的不一致。

有些 React 事件并不直接映射到浏览器原生事件。例如在 `onMouseLeave` 中，`e.nativeEvent` 会指向一个 `mouseout` 事件。这种具体映射不属于公共 API，未来可能发生变化。如果出于某种原因需要底层浏览器事件，请从 `e.nativeEvent` 读取。

#### 属性 {#react-event-object-properties}

React 事件对象实现了一些标准 [`Event`](https://developer.mozilla.org/en-US/docs/Web/API/Event) 属性：

* [`bubbles`](https://developer.mozilla.org/en-US/docs/Web/API/Event/bubbles)：布尔值。返回事件是否沿 DOM 冒泡。
* [`cancelable`](https://developer.mozilla.org/en-US/docs/Web/API/Event/cancelable)：布尔值。返回事件是否可以被取消。
* [`currentTarget`](https://developer.mozilla.org/en-US/docs/Web/API/Event/currentTarget)：DOM 节点。返回 React 树中当前处理函数所附加的节点。
* [`defaultPrevented`](https://developer.mozilla.org/en-US/docs/Web/API/Event/defaultPrevented)：布尔值。返回是否已调用 `preventDefault`。
* [`eventPhase`](https://developer.mozilla.org/en-US/docs/Web/API/Event/eventPhase)：数字。返回事件当前所处的阶段。
* [`isTrusted`](https://developer.mozilla.org/en-US/docs/Web/API/Event/isTrusted)：布尔值。返回事件是否由用户触发。
* [`target`](https://developer.mozilla.org/en-US/docs/Web/API/Event/target)：DOM 节点。返回事件发生的节点（可能是较远的后代节点）。
* [`timeStamp`](https://developer.mozilla.org/en-US/docs/Web/API/Event/timeStamp)：数字。返回事件发生的时间。

此外，React 事件对象还提供以下属性：

* `nativeEvent`：DOM [`Event`](https://developer.mozilla.org/en-US/docs/Web/API/Event)。原始浏览器事件对象。

#### 方法 {#react-event-object-methods}

React 事件对象实现了一些标准 [`Event`](https://developer.mozilla.org/en-US/docs/Web/API/Event) 方法：

* [`preventDefault()`](https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault)：阻止事件的浏览器默认行为。
* [`stopPropagation()`](https://developer.mozilla.org/en-US/docs/Web/API/Event/stopPropagation)：阻止事件在 React 树中传播。

此外，React 事件对象还提供以下方法：

* `isDefaultPrevented()`：返回一个布尔值，表示是否调用过 `preventDefault`。
* `isPropagationStopped()`：返回一个布尔值，表示是否调用过 `stopPropagation`。
* `persist()`：React DOM 不使用此方法。在 React Native 中，调用它可以在事件之后读取事件属性。
* `isPersistent()`：React DOM 不使用此方法。在 React Native 中，返回是否已调用 `persist`。

#### 注意事项 {#react-event-object-caveats}

* `currentTarget`、`eventPhase`、`target` 和 `type` 的值反映 React 代码所期望的值。React 在底层将事件处理函数附加到根节点，但 React 事件对象不会反映这一点。例如 `e.currentTarget` 可能与底层 `e.nativeEvent.currentTarget` 不同。对于兼容实现的事件，`e.type`（React 事件类型）可能不同于 `e.nativeEvent.type`（底层事件类型）。

---

### `AnimationEvent` 处理函数 {#animationevent-handler}

[CSS 动画](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Animations/Using_CSS_animations)事件的事件处理函数类型。

```js
<div
  onAnimationStart={e => console.log('onAnimationStart')}
  onAnimationIteration={e => console.log('onAnimationIteration')}
  onAnimationEnd={e => console.log('onAnimationEnd')}
/>
```

#### 参数 {#animationevent-handler-parameters}

* `e`：一个 [React 事件对象](#react-event-object)，额外包含以下 [`AnimationEvent`](https://developer.mozilla.org/en-US/docs/Web/API/AnimationEvent) 属性：
  * [`animationName`](https://developer.mozilla.org/en-US/docs/Web/API/AnimationEvent/animationName)
  * [`elapsedTime`](https://developer.mozilla.org/en-US/docs/Web/API/AnimationEvent/elapsedTime)
  * [`pseudoElement`](https://developer.mozilla.org/en-US/docs/Web/API/AnimationEvent/pseudoElement)

---

### `ClipboardEvent` 处理函数 {#clipboadevent-handler}

[剪贴板 API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API) 事件的事件处理函数类型。

```js
<input
  onCopy={e => console.log('onCopy')}
  onCut={e => console.log('onCut')}
  onPaste={e => console.log('onPaste')}
/>
```

#### 参数 {#clipboadevent-handler-parameters}

* `e`：一个 [React 事件对象](#react-event-object)，额外包含以下 [`ClipboardEvent`](https://developer.mozilla.org/en-US/docs/Web/API/ClipboardEvent) 属性：

  * [`clipboardData`](https://developer.mozilla.org/en-US/docs/Web/API/ClipboardEvent/clipboardData)

---

### `CompositionEvent` 处理函数 {#compositionevent-handler}

[输入法编辑器（IME）](https://developer.mozilla.org/en-US/docs/Glossary/Input_method_editor)事件的事件处理函数类型。

```js
<input
  onCompositionStart={e => console.log('onCompositionStart')}
  onCompositionUpdate={e => console.log('onCompositionUpdate')}
  onCompositionEnd={e => console.log('onCompositionEnd')}
/>
```

#### 参数 {#compositionevent-handler-parameters}

* `e`：一个 [React 事件对象](#react-event-object)，额外包含以下 [`CompositionEvent`](https://developer.mozilla.org/en-US/docs/Web/API/CompositionEvent) 属性：
  * [`data`](https://developer.mozilla.org/en-US/docs/Web/API/CompositionEvent/data)

---

### `DragEvent` 处理函数 {#dragevent-handler}

[HTML 拖放 API](https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API) 事件的事件处理函数类型。

```js
<>
  <div
    draggable={true}
    onDragStart={e => console.log('onDragStart')}
    onDragEnd={e => console.log('onDragEnd')}
  >
    Drag source
  </div>

  <div
    onDragEnter={e => console.log('onDragEnter')}
    onDragLeave={e => console.log('onDragLeave')}
    onDragOver={e => { e.preventDefault(); console.log('onDragOver'); }}
    onDrop={e => console.log('onDrop')}
  >
    Drop target
  </div>
</>
```

#### 参数 {#dragevent-handler-parameters}

* `e`：一个 [React 事件对象](#react-event-object)，额外包含以下 [`DragEvent`](https://developer.mozilla.org/en-US/docs/Web/API/DragEvent) 属性：
  * [`dataTransfer`](https://developer.mozilla.org/en-US/docs/Web/API/DragEvent/dataTransfer)

  它还包含继承自 [`MouseEvent`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent) 的属性：

  * [`altKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/altKey)
  * [`button`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/button)
  * [`buttons`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/buttons)
  * [`ctrlKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/ctrlKey)
  * [`clientX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientX)
  * [`clientY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientY)
  * [`getModifierState(key)`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/getModifierState)
  * [`metaKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/metaKey)
  * [`movementX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementX)
  * [`movementY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementY)
  * [`pageX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageX)
  * [`pageY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageY)
  * [`relatedTarget`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/relatedTarget)
  * [`screenX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenX)
  * [`screenY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenY)
  * [`shiftKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/shiftKey)

  它还包含继承自 [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) 的属性：

  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

### `FocusEvent` 处理函数 {#focusevent-handler}

焦点事件的事件处理函数类型。

```js
<input
  onFocus={e => console.log('onFocus')}
  onBlur={e => console.log('onBlur')}
/>
```

[查看示例。](#handling-focus-events)

#### 参数 {#focusevent-handler-parameters}

* `e`：一个 [React 事件对象](#react-event-object)，额外包含以下 [`FocusEvent`](https://developer.mozilla.org/en-US/docs/Web/API/FocusEvent) 属性：
  * [`relatedTarget`](https://developer.mozilla.org/en-US/docs/Web/API/FocusEvent/relatedTarget)

  它还包含继承自 [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) 的属性：

  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

### `Event` 处理函数 {#event-handler}

通用事件的事件处理函数类型。

#### 参数 {#event-handler-parameters}

* `e`：[React 事件对象](#react-event-object)，不包含额外属性。

---

### `InputEvent` 处理函数 {#inputevent-handler}

`onBeforeInput` 事件的事件处理函数类型。

```js
<input onBeforeInput={e => console.log('onBeforeInput')} />
```

#### 参数 {#inputevent-handler-parameters}

* `e`：一个 [React 事件对象](#react-event-object)，额外包含以下 [`InputEvent`](https://developer.mozilla.org/en-US/docs/Web/API/InputEvent) 属性：
  * [`data`](https://developer.mozilla.org/en-US/docs/Web/API/InputEvent/data)

---

### `KeyboardEvent` 处理函数 {#keyboardevent-handler}

键盘事件的事件处理函数类型。

```js
<input
  onKeyDown={e => console.log('onKeyDown')}
  onKeyUp={e => console.log('onKeyUp')}
/>
```

[查看示例。](#handling-keyboard-events)

#### 参数 {#keyboardevent-handler-parameters}

* `e`：一个 [React 事件对象](#react-event-object)，额外包含以下 [`KeyboardEvent`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent) 属性：
  * [`altKey`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/altKey)
  * [`charCode`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/charCode)
  * [`code`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code)
  * [`ctrlKey`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/ctrlKey)
  * [`getModifierState(key)`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/getModifierState)
  * [`key`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key)
  * [`keyCode`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/keyCode)
  * [`locale`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/locale)
  * [`metaKey`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/metaKey)
  * [`location`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/location)
  * [`repeat`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/repeat)
  * [`shiftKey`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/shiftKey)
  * [`which`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/which)

  它还包含继承自 [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) 的属性：

  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

### `MouseEvent` 处理函数 {#mouseevent-handler}

鼠标事件的事件处理函数类型。

```js
<div
  onClick={e => console.log('onClick')}
  onMouseEnter={e => console.log('onMouseEnter')}
  onMouseOver={e => console.log('onMouseOver')}
  onMouseDown={e => console.log('onMouseDown')}
  onMouseUp={e => console.log('onMouseUp')}
  onMouseLeave={e => console.log('onMouseLeave')}
/>
```

[查看示例。](#handling-mouse-events)

#### 参数 {#mouseevent-handler-parameters}

* `e`：一个 [React 事件对象](#react-event-object)，额外包含以下 [`MouseEvent`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent) 属性：
  * [`altKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/altKey)
  * [`button`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/button)
  * [`buttons`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/buttons)
  * [`ctrlKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/ctrlKey)
  * [`clientX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientX)
  * [`clientY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientY)
  * [`getModifierState(key)`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/getModifierState)
  * [`metaKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/metaKey)
  * [`movementX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementX)
  * [`movementY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementY)
  * [`pageX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageX)
  * [`pageY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageY)
  * [`relatedTarget`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/relatedTarget)
  * [`screenX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenX)
  * [`screenY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenY)
  * [`shiftKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/shiftKey)

  它还包含继承自 [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) 的属性：

  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

### `PointerEvent` 处理函数 {#pointerevent-handler}

[指针事件](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)的事件处理函数类型。

```js
<div
  onPointerEnter={e => console.log('onPointerEnter')}
  onPointerMove={e => console.log('onPointerMove')}
  onPointerDown={e => console.log('onPointerDown')}
  onPointerUp={e => console.log('onPointerUp')}
  onPointerLeave={e => console.log('onPointerLeave')}
/>
```

[查看示例。](#handling-pointer-events)

#### 参数 {#pointerevent-handler-parameters}

* `e`：一个 [React 事件对象](#react-event-object)，额外包含以下 [`PointerEvent`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent) 属性：
  * [`height`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/height)
  * [`isPrimary`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/isPrimary)
  * [`pointerId`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/pointerId)
  * [`pointerType`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/pointerType)
  * [`pressure`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/pressure)
  * [`tangentialPressure`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/tangentialPressure)
  * [`tiltX`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/tiltX)
  * [`tiltY`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/tiltY)
  * [`twist`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/twist)
  * [`width`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/width)

  它还包含继承自 [`MouseEvent`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent) 的属性：

  * [`altKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/altKey)
  * [`button`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/button)
  * [`buttons`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/buttons)
  * [`ctrlKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/ctrlKey)
  * [`clientX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientX)
  * [`clientY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientY)
  * [`getModifierState(key)`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/getModifierState)
  * [`metaKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/metaKey)
  * [`movementX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementX)
  * [`movementY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementY)
  * [`pageX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageX)
  * [`pageY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageY)
  * [`relatedTarget`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/relatedTarget)
  * [`screenX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenX)
  * [`screenY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenY)
  * [`shiftKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/shiftKey)

  它还包含继承自 [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) 的属性：

  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

### `TouchEvent` 处理函数 {#touchevent-handler}

[触摸事件](https://developer.mozilla.org/en-US/docs/Web/API/Touch_events)的事件处理函数类型。

```js
<div
  onTouchStart={e => console.log('onTouchStart')}
  onTouchMove={e => console.log('onTouchMove')}
  onTouchEnd={e => console.log('onTouchEnd')}
  onTouchCancel={e => console.log('onTouchCancel')}
/>
```

#### 参数 {#touchevent-handler-parameters}

* `e`：一个 [React 事件对象](#react-event-object)，额外包含以下 [`TouchEvent`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent) 属性：
  * [`altKey`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/altKey)
  * [`ctrlKey`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/ctrlKey)
  * [`changedTouches`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/changedTouches)
  * [`getModifierState(key)`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/getModifierState)
  * [`metaKey`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/metaKey)
  * [`shiftKey`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/shiftKey)
  * [`touches`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/touches)
  * [`targetTouches`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/targetTouches)

  它还包含继承自 [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) 的属性：

  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

### `TransitionEvent` 处理函数 {#transitionevent-handler}

CSS 过渡事件的事件处理函数类型。

```js
<div
  onTransitionEnd={e => console.log('onTransitionEnd')}
/>
```

#### 参数 {#transitionevent-handler-parameters}

* `e`：一个 [React 事件对象](#react-event-object)，额外包含以下 [`TransitionEvent`](https://developer.mozilla.org/en-US/docs/Web/API/TransitionEvent) 属性：
  * [`elapsedTime`](https://developer.mozilla.org/en-US/docs/Web/API/TransitionEvent/elapsedTime)
  * [`propertyName`](https://developer.mozilla.org/en-US/docs/Web/API/TransitionEvent/propertyName)
  * [`pseudoElement`](https://developer.mozilla.org/en-US/docs/Web/API/TransitionEvent/pseudoElement)

---

### `UIEvent` 处理函数 {#uievent-handler}

通用 UI 事件的事件处理函数类型。

```js
<div
  onScroll={e => console.log('onScroll')}
/>
```

#### 参数 {#uievent-handler-parameters}

* `e`：一个 [React 事件对象](#react-event-object)，额外包含以下 [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) 属性：
  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

### `WheelEvent` 处理函数 {#wheelevent-handler}

`onWheel` 事件的事件处理函数类型。

```js
<div
  onWheel={e => console.log('onWheel')}
/>
```

#### 参数 {#wheelevent-handler-parameters}

* `e`：一个 [React 事件对象](#react-event-object)，额外包含以下 [`WheelEvent`](https://developer.mozilla.org/en-US/docs/Web/API/WheelEvent) 属性：
  * [`deltaMode`](https://developer.mozilla.org/en-US/docs/Web/API/WheelEvent/deltaMode)
  * [`deltaX`](https://developer.mozilla.org/en-US/docs/Web/API/WheelEvent/deltaX)
  * [`deltaY`](https://developer.mozilla.org/en-US/docs/Web/API/WheelEvent/deltaY)
  * [`deltaZ`](https://developer.mozilla.org/en-US/docs/Web/API/WheelEvent/deltaZ)


  它还包含继承自 [`MouseEvent`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent) 的属性：

  * [`altKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/altKey)
  * [`button`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/button)
  * [`buttons`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/buttons)
  * [`ctrlKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/ctrlKey)
  * [`clientX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientX)
  * [`clientY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientY)
  * [`getModifierState(key)`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/getModifierState)
  * [`metaKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/metaKey)
  * [`movementX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementX)
  * [`movementY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementY)
  * [`pageX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageX)
  * [`pageY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageY)
  * [`relatedTarget`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/relatedTarget)
  * [`screenX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenX)
  * [`screenY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenY)
  * [`shiftKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/shiftKey)

  它还包含继承自 [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) 的属性：

  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

## 用法 {#usage}

### 应用 CSS 样式 {#applying-css-styles}

在 React 中，使用 [`className`.](https://developer.mozilla.org/en-US/docs/Web/API/Element/className) 指定 CSS 类。其作用与 HTML 中的 `class` 属性相同：

```js
<img className="avatar" />
```

随后在单独的 CSS 文件中编写相应的 CSS 规则：

```css
/* In your CSS */
.avatar {
  border-radius: 50%;
}
```

React 并未规定如何添加 CSS 文件。最简单的情况是向 HTML 添加 [`<link>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link) 标签。如果使用构建工具或框架，请查阅其文档，了解如何向项目添加 CSS 文件。

有时，样式值取决于数据。使用 `style` 属性来动态传递样式：

```js {3-6}
<img
  className="avatar"
  style={{
    width: user.imageSize,
    height: user.imageSize
  }}
/>
```


在上例中，<code v-pre>style=&#123;&#123;&#125;&#125;</code> 并不是特殊语法，而是 [JSX 花括号](/zh-doc-react/learn/javascript-in-jsx-with-curly-braces/) `style={ }` 中的普通 `{}` 对象。建议仅在样式取决于 JavaScript 变量时使用 `style` 属性。



```js src/App.js
import Avatar from './Avatar.js';

const user = {
  name: 'Hedy Lamarr',
  imageUrl: 'https://react.dev/images/docs/scientists/yXOvdOSs.jpg',
  imageSize: 90,
};

export default function App() {
  return <Avatar user={user} />;
}
```

```js src/Avatar.js active
export default function Avatar({ user }) {
  return (
    <img
      src={user.imageUrl}
      alt={'Photo of ' + user.name}
      className="avatar"
      style={{
        width: user.imageSize,
        height: user.imageSize
      }}
    />
  );
}
```

```css src/styles.css
.avatar {
  border-radius: 50%;
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/common#applying-css-styles)
:::

:::details[深入探讨]

#### 如何按条件应用多个 CSS 类？ {#how-to-apply-multiple-css-classes-conditionally}

要按条件应用 CSS 类，需要自己用 JavaScript 生成 `className` 字符串。
例如 `className={'row ' + (isSelected ? 'selected': '')}` 会根据 `isSelected` 是否为 `true`，生成 `className="row"` 或 `className="row selected"`。

为了让代码更易读，可以使用 [`classnames`:](https://github.com/JedWatson/classnames) 这样的轻量辅助库：

```js
import cn from 'classnames';

function Row({ isSelected }) {
  return (
    <div className={cn('row', isSelected && 'selected')}>
      ...
    </div>
  );
}
```

当有多个条件类时，这尤其方便：

```js
import cn from 'classnames';

function Row({ isSelected, size }) {
  return (
    <div className={cn('row', {
      selected: isSelected,
      large: size === 'large',
      small: size === 'small',
    })}>
      ...
    </div>
  );
}
```

:::

---

### 使用 ref 操作 DOM 节点 {#manipulating-a-dom-node-with-a-ref}

有时需要获取 JSX 标签对应的浏览器 DOM 节点。例如希望点击按钮时聚焦某个 `<input>`，就要对浏览器的 `<input>` DOM 节点调用 [`focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus)。

要获取标签对应的浏览器 DOM 节点，[声明一个 ref](/zh-doc-react/reference/react/useRef/)，并将其作为 `ref` 属性传给该标签：

```js {7}
import { useRef } from 'react';

export default function Form() {
  const inputRef = useRef(null);
  // ...
  return (
    <input ref={inputRef} />
    // ...
```

React 将在 DOM 节点渲染到屏幕后，把它放入 `inputRef.current`。



```js
import { useRef } from 'react';

export default function Form() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <input ref={inputRef} />
      <button onClick={handleClick}>
        Focus the input
      </button>
    </>
  );
}
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/common#manipulating-a-dom-node-with-a-ref)
:::

进一步了解 [如何用 ref 操作 DOM](/zh-doc-react/learn/manipulating-the-dom-with-refs/)，以及 [查看更多示例。](/zh-doc-react/reference/react/useRef/#usage)

在更高级的用例中，`ref` 属性也接受 [回调函数](#ref-callback)。

---

### 以危险方式设置内部 HTML {#dangerously-setting-the-inner-html}

可以像这样向元素传递原始 HTML 字符串或 [`TrustedHTML`](https://developer.mozilla.org/en-US/docs/Web/API/TrustedHTML) 值：

```js
const markup = { __html: '<p>some raw html</p>' };
return <div dangerouslySetInnerHTML={markup} />;
```

**这是危险的操作。与底层 DOM 的 [`innerHTML`](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML) 属性一样，必须格外谨慎！除非标记来自完全可信的来源，否则很容易以这种方式引入 [XSS](https://en.wikipedia.org/wiki/Cross-site_scripting) 漏洞。**

如果你的站点强制使用 [Trusted Types](https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API)，则将由安全策略创建的 `TrustedHTML` 值作为 `__html` 传入。React 会直接向浏览器传递该值，而不将其转换为字符串，从而使浏览器能够验证它。你的策略仍然必须确保用于创建该值的任何输入都可信且经过清理。

例如，如果使用 Markdown 库将 Markdown 转换为 HTML，相信其解析器没有漏洞，而且用户只能看到自己的输入，那么可以这样显示生成的 HTML：



```js
import { useState } from 'react';
import MarkdownPreview from './MarkdownPreview.js';

export default function MarkdownEditor() {
  const [postContent, setPostContent] = useState('_Hello,_ **Markdown**!');
  return (
    <>
      <label>
        Enter some markdown:
        <textarea
          value={postContent}
          onChange={e => setPostContent(e.target.value)}
        />
      </label>
      <hr />
      <MarkdownPreview markdown={postContent} />
    </>
  );
}
```

```js src/MarkdownPreview.js active
import { Remarkable } from 'remarkable';

const md = new Remarkable();

function renderMarkdownToHTML(markdown) {
  // This is ONLY safe because the output HTML
  // is shown to the same user, and because you
  // trust this Markdown parser to not have bugs.
  const renderedHTML = md.render(markdown);
  return {__html: renderedHTML};
}

export default function MarkdownPreview({ markdown }) {
  const markup = renderMarkdownToHTML(markdown);
  return <div dangerouslySetInnerHTML={markup} />;
}
```

```json package.json
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "remarkable": "2.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```css
textarea { display: block; margin-top: 5px; margin-bottom: 10px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html)
:::

应尽可能在生成 HTML 的位置附近创建 `{__html}` 对象，就像上例中的 `renderMarkdownToHTML` 函数一样。这确保代码中正在使用的所有原始 HTML 都被明确标记，并且只有预期包含 HTML 的变量才会传入 `dangerouslySetInnerHTML`。不建议像 <code v-pre>&lt;div dangerouslySetInnerHTML=&#123;&#123;__html: markup&#125;&#125; /&gt;</code> 这样内联创建对象。

要了解为什么渲染任意 HTML 很危险，可以将上面的代码替换为：

```js {1-4,7,8}
const post = {
  // Imagine this content is stored in the database.
  content: `<img src="" onerror='alert("you were hacked")'>`
};

export default function MarkdownPreview() {
  // 🔴 SECURITY HOLE: passing untrusted input to dangerouslySetInnerHTML
  const markup = { __html: post.content };
  return <div dangerouslySetInnerHTML={markup} />;
}
```

嵌入 HTML 的代码会运行。攻击者可能利用此安全漏洞窃取用户信息或代替用户执行操作。**仅对可信且经过清理的数据使用 `dangerouslySetInnerHTML`。**

---

### 处理鼠标事件 {#handling-mouse-events}

此示例展示了一些常见的 [鼠标事件](#mouseevent-handler)及其触发时机。



```js
export default function MouseExample() {
  return (
    <div
      onMouseEnter={e => console.log('onMouseEnter (parent)')}
      onMouseLeave={e => console.log('onMouseLeave (parent)')}
    >
      <button
        onClick={e => console.log('onClick (first button)')}
        onMouseDown={e => console.log('onMouseDown (first button)')}
        onMouseEnter={e => console.log('onMouseEnter (first button)')}
        onMouseLeave={e => console.log('onMouseLeave (first button)')}
        onMouseOver={e => console.log('onMouseOver (first button)')}
        onMouseUp={e => console.log('onMouseUp (first button)')}
      >
        First button
      </button>
      <button
        onClick={e => console.log('onClick (second button)')}
        onMouseDown={e => console.log('onMouseDown (second button)')}
        onMouseEnter={e => console.log('onMouseEnter (second button)')}
        onMouseLeave={e => console.log('onMouseLeave (second button)')}
        onMouseOver={e => console.log('onMouseOver (second button)')}
        onMouseUp={e => console.log('onMouseUp (second button)')}
      >
        Second button
      </button>
    </div>
  );
}
```

```css
label { display: block; }
input { margin-left: 10px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/common#handling-mouse-events)
:::

---

### 处理指针事件 {#handling-pointer-events}

此示例展示了一些常见的 [指针事件](#pointerevent-handler)及其触发时机。



```js
export default function PointerExample() {
  return (
    <div
      onPointerEnter={e => console.log('onPointerEnter (parent)')}
      onPointerLeave={e => console.log('onPointerLeave (parent)')}
      style={{ padding: 20, backgroundColor: '#ddd' }}
    >
      <div
        onPointerDown={e => console.log('onPointerDown (first child)')}
        onPointerEnter={e => console.log('onPointerEnter (first child)')}
        onPointerLeave={e => console.log('onPointerLeave (first child)')}
        onPointerMove={e => console.log('onPointerMove (first child)')}
        onPointerUp={e => console.log('onPointerUp (first child)')}
        style={{ padding: 20, backgroundColor: 'lightyellow' }}
      >
        First child
      </div>
      <div
        onPointerDown={e => console.log('onPointerDown (second child)')}
        onPointerEnter={e => console.log('onPointerEnter (second child)')}
        onPointerLeave={e => console.log('onPointerLeave (second child)')}
        onPointerMove={e => console.log('onPointerMove (second child)')}
        onPointerUp={e => console.log('onPointerUp (second child)')}
        style={{ padding: 20, backgroundColor: 'lightblue' }}
      >
        Second child
      </div>
    </div>
  );
}
```

```css
label { display: block; }
input { margin-left: 10px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/common#handling-pointer-events)
:::

---

### 处理焦点事件 {#handling-focus-events}

在 React 中，[焦点事件](#focusevent-handler)会冒泡。可以利用 `currentTarget` 和 `relatedTarget` 区分聚焦或失焦事件是否源自父元素外部。示例展示了如何检测子元素获得焦点、父元素获得焦点，以及焦点进入或离开整个子树。



```js
export default function FocusExample() {
  return (
    <div
      tabIndex={1}
      onFocus={(e) => {
        if (e.currentTarget === e.target) {
          console.log('focused parent');
        } else {
          console.log('focused child', e.target.name);
        }
        if (!e.currentTarget.contains(e.relatedTarget)) {
          // Not triggered when swapping focus between children
          console.log('focus entered parent');
        }
      }}
      onBlur={(e) => {
        if (e.currentTarget === e.target) {
          console.log('unfocused parent');
        } else {
          console.log('unfocused child', e.target.name);
        }
        if (!e.currentTarget.contains(e.relatedTarget)) {
          // Not triggered when swapping focus between children
          console.log('focus left parent');
        }
      }}
    >
      <label>
        First name:
        <input name="firstName" />
      </label>
      <label>
        Last name:
        <input name="lastName" />
      </label>
    </div>
  );
}
```

```css
label { display: block; }
input { margin-left: 10px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/common#handling-focus-events)
:::

---

### 处理键盘事件 {#handling-keyboard-events}

此示例展示了一些常见的 [键盘事件](#keyboardevent-handler)及其触发时机。



```js
export default function KeyboardExample() {
  return (
    <label>
      First name:
      <input
        name="firstName"
        onKeyDown={e => console.log('onKeyDown:', e.key, e.code)}
        onKeyUp={e => console.log('onKeyUp:', e.key, e.code)}
      />
    </label>
  );
}
```

```css
label { display: block; }
input { margin-left: 10px; }
```

:::info[交互示例]
[在官网运行示例](https://react.dev/reference/react-dom/components/common#handling-keyboard-events)
:::
