---
title: "面向 Agent 的 React DevTools"
slug: "reference/dev-tools/react-devtools-cdt-mcp"
original: "https://react.dev/reference/dev-tools/react-devtools-cdt-mcp"
sourceHash: "79c3ef2a84d444bd6fbcda363af65bb39866147099159759b9e3e072e17d8c59"
---

<span id="react-devtools-cdt-mcp"></span>

:::warning[实验性]
**`react-devtools-cdt-mcp` 处于实验阶段。** 它基于 [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) 的[实验性第三方开发者工具 API](https://developer.chrome.com/blog/devtools-for-agents-3p-tools) 构建，其工具和输出都可能随版本变化。
:::

`react-devtools-cdt-mcp` 让 AI 编程 Agent 能够像你使用 React DevTools 一样查看应用：组件树、props、Hook、所有者（owner）、源码位置，以及渲染耗时。

```js
import 'react-devtools-cdt-mcp/register';
```

## 概览 {#overview}

通过 [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) 操作浏览器的编程 Agent 可以点击元素、获取快照和读取 DOM，但 DOM 不会告诉它们哪个组件渲染了按钮、组件持有哪些状态，或者某次交互为什么很慢。

`react-devtools-cdt-mcp` 是一个小型浏览器库，你可以将它导入正在调试的页面。它向页面注册一组 React 工具。当 Chrome DevTools MCP 连接到该页面时，会自动发现这些工具，Agent 就可以像调用其他 MCP 工具一样调用它们。

:::info[注意]
`react-devtools-cdt-mcp` **不是** MCP 服务器，也不应出现在 MCP 客户端配置里。它运行在页面内部。你需要配置的唯一 MCP 服务器是 Chrome DevTools MCP。
:::

## 设置 {#setup}

#### 安装软件包 {#install-the-package}

<pre><code>npm install --save-dev react-devtools-cdt-mcp</code></pre>

#### 在 React 之前导入 {#import-it-before-react}

把 `register` 入口导入放在应用入口文件的最顶部，**早于**任何会导入 `react-dom` 的代码：

```js {1}
import 'react-devtools-cdt-mcp/register';

import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
```

`react-devtools-cdt-mcp` 必须在 React 之前加载。如果在 React 之后导入，工具将无法看到你的组件。

:::warning[注意]
`react-devtools-cdt-mcp` 与 React DevTools 扩展连接 React 的方式相同，会让 React 将每次提交报告给它。这会降低应用运行速度，因此只应在开发构建中引入。
:::

#### 设置 Chrome DevTools MCP {#set-up-chrome-devtools-mcp}

你的 Agent 需要启用了 [第三方开发者工具](https://developer.chrome.com/blog/devtools-for-agents-3p-tools) 的 [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp)。按照 [Chrome DevTools MCP 文档](https://github.com/ChromeDevTools/chrome-devtools-mcp#getting-started) 进行设置。当 Agent 打开导入了 `react-devtools-cdt-mcp/register` 的页面后，就可以列出并调用 React 工具。

## 试一试 {#try-it}

不需要 Agent 也能看看这些工具会返回什么。下面的沙箱像你在应用中一样导入 `react-devtools-cdt-mcp/register`，并在应用下方添加了一个小型的 **工具控制台**。控制台通过触发 `devtoolstooldiscovery` 事件，以与 Chrome DevTools MCP 相同的方式发现 React 工具，并允许你手动调用它们。

选择工具，编辑 JSON 参数，点击 **Run tool**。你可以扮演 Agent，按照下面的步骤进行一次调试：

1. **查找组件。** 以 `{"name": "Row"}` 为参数运行 `react_find_components`。每个结果都包含一个其他工具可接受的 `uid`，例如 `"r12"`。
2. **检查组件。** 使用其中一个 uid 并将 `"includeHooks": true` 传给 `react_get_component_by_uid`，查看它的 props 和 Hook。
3. **从屏幕上的元素入手。** 选择 `react_get_component_by_dom_element`，点击 **Pick element**，然后点击列表中的某个商品，获取渲染该元素的宿主组件。
4. **分析交互性能。** 运行 `react_start_profiling`，点击应用中的 **Add to cart**，再运行 `react_stop_profiling`。
5. **查看渲染情况。** 运行 `react_get_trace_overview`，然后针对提交 `0` 运行 `react_get_commit_report`，查看这次提交中渲染了哪些组件，以及各自花了多长时间。

:::info[交互示例]
[在 React 官方原文中运行工具控制台](https://react.dev/reference/dev-tools/react-devtools-cdt-mcp#try-it)。以下为原始示例代码。
:::

```js src/App.js active
import { useState } from 'react';

const PRODUCTS = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  name: 'Product ' + (i + 1),
  price: 10 + i,
}));

export default function App() {
  const [query, setQuery] = useState('');
  const visibleProducts = PRODUCTS.filter((product) =>
    product.name.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <main>
      <Cart />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter products"
      />
      <ProductList products={visibleProducts} />
    </main>
  );
}

function Cart() {
  const [count, setCount] = useState(0);
  return (
    <header>
      <CartBadge count={count} />
      <button onClick={() => setCount((c) => c + 1)}>Add to cart</button>
    </header>
  );
}

function CartBadge({ count }) {
  return <span className="badge">Cart: {count}</span>;
}

function ProductList({ products }) {
  return (
    <ul>
      {products.map((product) => (
        <ProductRow key={product.id} product={product} />
      ))}
    </ul>
  );
}

function ProductRow({ product }) {
  return (
    <li>
      {product.name} <b>${product.price}</b>
    </li>
  );
}
```

```js src/index.js
import 'react-devtools-cdt-mcp/register';

import { createRoot } from 'react-dom/client';
import './styles.css';
import App from './App';
import { mountToolConsole } from './ToolConsole';

createRoot(document.getElementById('root')).render(<App />);
mountToolConsole();
```

```js src/ToolConsole.js hidden
// A tiny stand-in for chrome-devtools-mcp. It discovers the React tool group
// the same way chrome-devtools-mcp does (the `devtoolstooldiscovery` event)
// and lets you call the tools by hand.
function discoverToolGroup() {
  let toolGroup = null;
  const event = new Event('devtoolstooldiscovery');
  event.respondWith = group => {
    toolGroup = group;
  };
  window.dispatchEvent(event);
  return toolGroup;
}

function firstUid(tools, name) {
  const find = tools.find(t => t.name === 'react_find_components');
  const result = find.execute({name});
  return result.results && result.results[0] ? result.results[0].uid : 'r0';
}

function exampleParams(tools, toolName) {
  switch (toolName) {
    case 'react_get_component_tree':
      return {depth: 4};
    case 'react_find_components':
      return {name: 'Row'};
    case 'react_get_component_by_uid':
      return {uid: firstUid(tools, 'App'), includeHooks: true};
    case 'react_get_component_by_dom_element':
      return {element: '(click "Pick element", then click the page)'};
    case 'react_get_component_source':
    case 'react_get_owner_stack_trace':
    case 'react_get_parent_stack':
    case 'react_get_owner_stack':
      return {uid: firstUid(tools, 'CartBadge')};
    case 'react_start_profiling':
      return {traceName: 'add-to-cart'};
    case 'react_stop_profiling':
      return {};
    case 'react_get_trace_overview':
      return {traceName: 'add-to-cart'};
    case 'react_get_commit_report':
      return {traceName: 'add-to-cart', commitIndex: 0};
    default:
      return {};
  }
}

export function mountToolConsole() {
  const toolGroup = discoverToolGroup();
  const container = document.createElement('section');
  container.className = 'tool-console';
  document.body.appendChild(container);
  if (toolGroup === null) {
    container.textContent =
      'No tools found. Import react-devtools-cdt-mcp/register before React.';
    return;
  }
  const {tools} = toolGroup;
  container.innerHTML = `
    <h3>Tool console</h3>
    <select></select>
    <p class="description"></p>
    <textarea rows="3" spellcheck="false"></textarea>
    <div class="actions">
      <button class="run">Run tool</button>
      <button class="pick" hidden>Pick element</button>
    </div>
    <pre class="output"></pre>
  `;
  const select = container.querySelector('select');
  const description = container.querySelector('.description');
  const textarea = container.querySelector('textarea');
  const runButton = container.querySelector('.run');
  const pickButton = container.querySelector('.pick');
  const output = container.querySelector('pre');
  let pickedElement = null;

  for (const tool of tools) {
    const option = document.createElement('option');
    option.value = tool.name;
    option.textContent = tool.name;
    select.appendChild(option);
  }

  function selectTool() {
    const tool = tools.find(t => t.name === select.value);
    description.textContent = tool.description;
    textarea.value = JSON.stringify(exampleParams(tools, tool.name));
    pickButton.hidden = tool.name !== 'react_get_component_by_dom_element';
    pickedElement = null;
  }

  function run() {
    const tool = tools.find(t => t.name === select.value);
    let params;
    try {
      params = JSON.parse(textarea.value || '{}');
    } catch (error) {
      output.textContent = 'Invalid JSON: ' + error.message;
      return;
    }
    if (tool.name === 'react_get_component_by_dom_element') {
      params.element = pickedElement;
    }
    const result = tool.execute(params);
    output.textContent = JSON.stringify(result, null, 2);
  }

  pickButton.addEventListener('click', () => {
    output.textContent = 'Click any element in the app above...';
    document.addEventListener(
      'click',
      event => {
        if (container.contains(event.target)) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        pickedElement = event.target;
        textarea.value = JSON.stringify({
          element: '<' + event.target.tagName.toLowerCase() + '>',
        });
        run();
      },
      {capture: true, once: true},
    );
  });
  select.addEventListener('change', selectTool);
  runButton.addEventListener('click', run);
  selectTool();
}
```

```css src/styles.css hidden
header { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; }
.badge { padding: 2px 8px; border-radius: 10px; background: #087ea4; color: white; }
ul { padding-left: 20px; max-height: 160px; overflow: auto; }
.tool-console { margin-top: 20px; padding-top: 12px; border-top: 1px solid #ddd; }
.tool-console select, .tool-console textarea { width: 100%; font-family: monospace; }
.tool-console .actions { display: flex; gap: 8px; margin: 8px 0; }
.tool-console pre { background: #f6f7f9; padding: 8px; max-height: 300px; overflow: auto; }
```

```json package.json hidden
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "react-devtools-cdt-mcp": "0.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

:::info[注意]
此沙箱中的工具控制台代替 Chrome DevTools MCP，让你可以直接在本页面试用工具。在自己的应用中，不需要编写这些代码：Chrome DevTools MCP 会发现工具，而你的 Agent 决定调用哪些工具。
:::

## 参考 {#reference}

### 工具 {#tools}

`react-devtools-cdt-mcp` 注册名为 `react` 的工具组。Agent 通过 Chrome DevTools MCP 调用这些工具。

* `react_get_component_tree`：返回组件树的快照。
* `react_find_components`：按名称查找组件。
* `react_get_component_by_uid`：返回组件的 props 和 Hook。
* `react_get_component_by_dom_element`：返回 DOM 元素对应的 React 宿主组件。
* `react_get_parent_stack`：返回组件在树中挂载的位置。
* `react_get_owner_stack`：返回在 JSX 中创建该组件的组件。
* `react_get_owner_stack_trace`：以堆栈追踪的形式返回组件的所有者栈。
* `react_get_component_source`：返回组件定义的位置。
* `react_start_profiling`：开始记录渲染耗时。
* `react_stop_profiling`：停止记录渲染耗时。
* `react_get_trace_overview`：返回记录中每次提交的摘要。
* `react_get_commit_report`：返回某次提交中渲染的组件及其耗时。

组件以简短、稳定的 uid 标识，例如 `"r5"`。同一 uid 在所有工具和重新渲染之间保持不变，但页面重新加载后不会保留。

每个工具都返回普通的可序列化对象。如果工具执行失败，则返回包含 `error` 消息的对象。

### `register(target?)` {#register}

你可以自己调用 `register` 安装 React DevTools hook 并向 Chrome DevTools MCP 注册 React 工具，而不是导入 `react-devtools-cdt-mcp/register`。

```js
import { register } from 'react-devtools-cdt-mcp';

register();
```

#### 参数 {#register-parameters}

* **可选** `target`：安装 hook 的全局对象。默认为 `globalThis`。

#### 返回值 {#register-returns}

`register` 返回一个包含两个属性的对象：

* `facade`：已安装的 React DevTools hook 以及工具读取的状态。
* `unregister`：停止向 Chrome DevTools MCP 注册 React 工具的函数。

#### 注意事项 {#register-caveats}

* 在 React 初始化前调用 `register`，否则 React 不会连接到 hook。
* 对同一个 `target` 再次调用 `register` 会返回已有的注册对象。

## 故障排查 {#troubleshooting}

#### Agent 看不到任何 React 工具 {#my-agent-doesnt-see-any-react-tools}

检查 Chrome DevTools MCP 设置中是否启用了 [第三方开发者工具](https://developer.chrome.com/blog/devtools-for-agents-3p-tools)。然后检查 Chrome DevTools MCP 当前所选页面是否导入了 `react-devtools-cdt-mcp/register`。工具按页面发现，发生在页面加载或被选中时。

#### 组件树为空 {#the-component-tree-is-empty}

`react-devtools-cdt-mcp/register` 在 React 初始化之后才被导入。将导入移到入口文件的第一行，早于任何会加载 `react-dom` 的导入。

#### 收到有关类浏览器环境的错误 {#im-getting-an-error-about-a-browser-like-environment}

在浏览器之外导入 `react-devtools-cdt-mcp/register`（例如服务端渲染期间或测试中）会抛出错误。只从客户端代码导入它，或者在安全的环境中自行从软件包根入口调用 `register()`。

#### 源码位置和所有者栈为空 {#source-locations-and-owner-stacks-are-empty}

这些数据只存在于 React 开发构建中。请确认你正在运行应用的开发服务器，而不是生产构建。

#### 某个 uid 不再有效 {#a-uid-stopped-working}

页面重新加载后，uid 不会保留。重新加载后，通过 `react_get_component_tree` 或 `react_find_components` 获取新的 uid。
