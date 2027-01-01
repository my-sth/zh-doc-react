---
title: "服务端组件（Server Components）"
slug: "reference/rsc/server-components"
original: "https://react.dev/reference/rsc/server-components"
sourceHash: "a8158db036fa795dd8a708b93c6a7a331cc38b128fbd7d8b4a4bb38f73cfdb74"
---

<span id="react-server-components-title"></span>

服务端组件（Server Components）是一类新的组件，它在打包之前提前渲染，运行环境独立于客户端应用或 SSR 服务器。

这个独立环境就是 React Server Components 中的“Server”（服务端）。服务端组件可以在构建时在 CI 服务器上运行一次，也可以使用 Web 服务器在每次请求时运行。

:::info[注意]

#### 如何实现对服务端组件的支持？ {#how-do-i-build-support-for-server-components}

虽然 React 19 中的 React Server Components 已经稳定，并且不会在次版本之间产生破坏性变更，但是用于实现 React Server Components 打包器或框架的底层 API 不遵循语义化版本规范（semver），在 React 19.x 的不同次版本之间可能产生破坏性变更。

如果要作为打包器或框架支持 React Server Components，我们建议固定到某个特定的 React 版本，或使用 Canary 版本。未来我们将继续与打包器和框架协作，使实现 React Server Components 所需的 API 趋于稳定。

:::

### 不需要服务器的服务端组件 {#server-components-without-a-server}

服务端组件可以在构建时运行，以读取文件系统或获取静态内容，所以不需要 Web 服务器。例如，你可能希望从内容管理系统中读取静态数据。

没有服务端组件时，通常在客户端使用 Effect 获取静态数据：

```js
// bundle.js
import marked from 'marked'; // 35.9K (11.2K gzipped)
import sanitizeHtml from 'sanitize-html'; // 206K (63.3K gzipped)

function Page({page}) {
  const [content, setContent] = useState('');
  // NOTE: loads *after* first page render.
  useEffect(() => {
    fetch(`/api/content/${page}`).then((data) => {
      setContent(data.content);
    });
  }, [page]);

  return <div>{sanitizeHtml(marked(content))}</div>;
}
```

```js
// api.js
app.get(`/api/content/:page`, async (req, res) => {
  const page = req.params.page;
  const content = await file.readFile(`${page}.md`);
  res.send({content});
});
```

这种模式意味着，用户只为渲染在该页面的生命周期内都不会发生变化的静态内容，就必须额外下载并解析 75K（gzip 压缩后）的库，并在页面加载后等待第二次请求获取数据。

借助服务端组件，可以在构建时将这些组件渲染一次：

```js
import marked from 'marked'; // Not included in bundle
import sanitizeHtml from 'sanitize-html'; // Not included in bundle

async function Page({page}) {
  // NOTE: loads *during* render, when the app is built.
  const content = await file.readFile(`${page}.md`);

  return <div>{sanitizeHtml(marked(content))}</div>;
}
```

接下来，可以对渲染结果进行服务端渲染（SSR），生成 HTML 并上传到 CDN。当应用加载时，客户端不会看到原始的 `Page` 组件，也不会看到渲染 Markdown 所需的高成本库；客户端只会看到渲染后的输出：

```js
<div><!-- html for markdown --></div>
```

这样，内容在首次页面加载时就可见，而且 bundle 不包含渲染静态内容所需的那些高成本库。

:::info[注意]
你可能注意到了上面的服务端组件是一个 async 函数：

```js
async function Page({page}) {
  //...
}
```

异步组件（Async Components）是服务端组件的一个新特性，允许你在渲染期间使用 `await`。

参阅下文的[服务端组件中的异步组件](#async-components-with-server-components)。
:::

### 在服务器上运行的服务端组件 {#server-components-with-a-server}

服务端组件也可以在 Web 服务器处理页面请求期间运行。这样，无需构建 API 就能访问数据层。它们在应用打包之前渲染，可以将数据和 JSX 作为 props 传给客户端组件（Client Components）。

没有服务端组件时，通常在客户端的 Effect 中获取动态数据：

```js
// bundle.js
function Note({id}) {
  const [note, setNote] = useState(null);
  // NOTE: loads *after* first render.
  useEffect(() => {
    fetch(`/api/notes/${id}`).then(data => {
      setNote(data.note);
    });
  }, [id]);

  if (!note) {
    return null;
  }

  return (
    <div>
      <Author id={note.authorId} />
      <p>{note.content}</p>
    </div>
  );
}

function Author({id}) {
  const [author, setAuthor] = useState('');
  // NOTE: loads *after* Note renders.
  // Causing an expensive client-server waterfall.
  useEffect(() => {
    fetch(`/api/authors/${id}`).then(data => {
      setAuthor(data.author);
    });
  }, [id]);

  return <span>By: {author.name}</span>;
}
```

```js
// api
import db from './database';

app.get(`/api/notes/:id`, async (req, res) => {
  const note = await db.notes.get(id);
  res.send({note});
});

app.get(`/api/authors/:id`, async (req, res) => {
  const author = await db.authors.get(id);
  res.send({author});
});
```

借助服务端组件，可以直接在组件中读取并渲染数据：

```js
import db from './database';

async function Note({id}) {
  // NOTE: loads *during* render.
  const note = await db.notes.get(id);
  return (
    <div>
      <Author id={note.authorId} />
      <p>{note.content}</p>
    </div>
  );
}

async function Author({id}) {
  // NOTE: loads *after* Note,
  // but is fast if data is co-located.
  const author = await db.authors.get(id);
  return <span>By: {author.name}</span>;
}
```

随后，打包器将数据、已渲染的服务端组件以及动态客户端组件组合到 bundle 中。可选地，还可以将该 bundle 进行服务端渲染（SSR），生成页面的初始 HTML。页面加载时，浏览器不会看到原始的 `Note` 和 `Author` 组件；发送给客户端的只有渲染后的输出：

```js
<div>
  <span>By: The React Team</span>
  <p>React 19 is...</p>
</div>
```

服务端组件可以通过重新向服务器请求而变得动态化，在服务器上再次访问数据并渲染。这种新的应用架构结合了以服务器为中心的多页应用的简单“请求/响应”心智模型，以及以客户端为中心的单页应用的无缝交互体验，兼得两者的优势。

### 在服务端组件中渲染 Context Provider {#rendering-a-context-provider-in-a-server-component}

服务端组件不能创建 context，但可以渲染从客户端组件模块导入的 Context Provider。

在带有 [`'use client'` 指令](/zh-doc-react/reference/rsc/use-client/)的文件中创建并导出 context：

```js
// user-context.js
'use client';
import { createContext } from 'react';

export const UserContext = createContext(null);
```

然后直接从服务端组件导入并渲染这个 context：

```js
// server-component.js
import { UserContext } from './user-context';

export async function Layout({ children }) {
  const currentUser = await getCurrentUser();

  return (
    <UserContext value={currentUser}>
      {children}
    </UserContext>
  );
}
```

在这个 provider 中渲染的客户端组件，可以借助 [`use`](/zh-doc-react/reference/react/use/) 或 [`useContext`](/zh-doc-react/reference/react/useContext/) 读取它的值。

### 为服务端组件添加交互性 {#adding-interactivity-to-server-components}

服务端组件不会被发送到浏览器，所以不能使用 `useState` 等交互式 API。若要为服务端组件添加交互性，可以借助 `"use client"` 指令将它们与客户端组件组合起来。

:::info[注意]

#### 服务端组件没有对应的指令。 {#there-is-no-directive-for-server-components}

一个常见的误解是，服务端组件是由 `"use server"` 指令标记的。但服务端组件没有对应的指令。`"use server"` 指令用于服务端函数（Server Functions）。

更多信息参见[指令](/zh-doc-react/reference/rsc/directives/)文档。

:::

下面的示例中，`Notes` 服务端组件导入了一个 `Expandable` 客户端组件，后者使用 state 切换自己的 `expanded` 状态：

```js
// Server Component
import Expandable from './Expandable';

async function Notes() {
  const notes = await db.notes.getAll();
  return (
    <div>
      {notes.map(note => (
        <Expandable key={note.id}>
          <p note={note} />
        </Expandable>
      ))}
    </div>
  )
}
```

```js
// Client Component
"use client"

export default function Expandable({children}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
      >
        Toggle
      </button>
      {expanded && children}
    </div>
  )
}
```

其工作原理是，先将 `Notes` 作为服务端组件渲染，再指示打包器为客户端组件 `Expandable` 创建一个 bundle。在浏览器中，客户端组件会看到作为 props 传递的服务端组件输出：

```js
<head>
  <!-- the bundle for Client Components -->
  <script src="bundle.js" />
</head>
<body>
  <div>
    <Expandable key={1}>
      <p>this is the first note</p>
    </Expandable>
    <Expandable key={2}>
      <p>this is the second note</p>
    </Expandable>
    <!--...-->
  </div>
</body>
```

### 服务端组件中的异步组件 {#async-components-with-server-components}

服务端组件引入了一种使用 async/await 编写组件的新方式。在异步组件中使用 `await` 时，React 会挂起渲染，等待 Promise 兑现，再恢复渲染。它借助 Suspense 的流式传输支持，跨越服务端与客户端的边界工作。

你甚至可以在服务端创建 Promise，再在客户端等待它：

```js
// Server Component
import db from './database';

async function Page({id}) {
  // Will suspend the Server Component.
  const note = await db.notes.get(id);

  // NOTE: not awaited, will start here and await on the client.
  const commentsPromise = db.comments.get(note.id);
  return (
    <div>
      <p>{note.content}</p>
      <Suspense fallback={<p>Loading Comments...</p>}>
        <Comments commentsPromise={commentsPromise} />
      </Suspense>
    </div>
  );
}
```

```js
// Client Component
"use client";
import {use} from 'react';

function Comments({commentsPromise}) {
  // NOTE: this will resume the promise from the server.
  // It will suspend until the data is available.
  const comments = use(commentsPromise);
  return comments.map(comment => <p>{comment}</p>);
}
```

`note` 内容是渲染页面所需的重要数据，所以我们在服务端对它使用 `await`。评论位于首屏下方，优先级较低，所以我们在服务端发起 Promise，然后使用 `use` API 在客户端等待它。这会在客户端触发 Suspense，而不会阻塞 `note` 内容的渲染。

由于客户端不支持异步组件，我们使用 `use` 来等待 Promise。
