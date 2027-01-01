---
title: "experimental_taintUniqueValue"
slug: "reference/react/experimental_taintUniqueValue"
original: "https://react.dev/reference/react/experimental_taintUniqueValue"
sourceHash: "b72fadcc04010d0df4d848df79985a799e26e3838089137ffbe7291c7268e7de"
---

:::warning[实验性 API]
**此 API 仍处于实验阶段，尚未在 React 的稳定版本中提供。**

你可以将 React 相关包升级到最新的实验版本来试用：

- `react@experimental`
- `react-dom@experimental`
- `eslint-plugin-react-hooks@experimental`

React 的实验版本可能存在 bug，请勿用于生产环境。

此 API 仅在 [React Server Components](/zh-doc-react/reference/rsc/use-client/) 中可用。
:::

`taintUniqueValue` 可以防止密码、密钥或令牌等唯一值被传递给客户端组件。

```js
taintUniqueValue(errMessage, lifetime, value)
```

若要防止传递包含敏感数据的对象，请参阅 [`taintObjectReference`](/zh-doc-react/reference/react/experimental_taintObjectReference/)。

## 参考 {#reference}

### `taintUniqueValue(message, lifetime, value)` {#taintuniquevalue}

调用 `taintUniqueValue` 并传入密码、令牌、密钥或哈希值，将其登记到 React 中，表明不应允许将此值原样传递到客户端：

```js
import {experimental_taintUniqueValue} from 'react';

experimental_taintUniqueValue(
  'Do not pass secret keys to the client.',
  process,
  process.env.SECRET_KEY
);
```

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

- `message`：如果 `value` 被传递给客户端组件，你希望显示的消息。此消息会作为抛出的 Error 的一部分显示。
- `lifetime`：任意一个用于表明 `value` 应当保持标记多长时间的对象。只要这个对象仍然存在，就会阻止 `value` 发送到任何客户端组件。例如，传入 `globalThis` 可以在应用整个生命周期内阻止发送该值。`lifetime` 通常是一个其属性中包含 `value` 的对象。
- `value`：字符串、bigint 或 TypedArray。`value` 必须是具有高熵的唯一字符或字节序列，例如加密令牌、私钥、哈希值或较长的密码。React 会阻止 `value` 被发送到任何客户端组件。

#### 返回值 {#returns}

`experimental_taintUniqueValue` 返回 `undefined`。

#### 注意事项 {#caveats}

- 从已标记的值派生新值可能破坏污染标记提供的保护。将已标记的值转换为大写、把已标记的字符串拼接进一个更长的字符串、转换为 Base64、截取子字符串等类似转换会产生未标记的新值，除非你对这些新值显式调用 `taintUniqueValue`。
- 不要使用 `taintUniqueValue` 保护 PIN 码或电话号码等低熵的值。如果攻击者能够控制请求中的任何值，那么他们可能通过枚举秘密的所有可能值来推断哪个值被标记了。

## 用法 {#usage}

### 防止令牌传递给客户端组件 {#prevent-a-token-from-being-passed-to-client-components}

为了确保密码、会话令牌等敏感信息或其他唯一值不会无意间传给客户端组件，`taintUniqueValue` 函数提供了一层保护。一个值被标记后，任何将它传给客户端组件的尝试都会引发错误。

`lifetime` 参数定义了该值保持标记的时长。对于应当无限期保持标记的值，可以使用 [`globalThis`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis) 或 `process` 之类的对象作为 `lifetime` 参数。这些对象的生命周期覆盖应用的整个执行过程。

```js
import {experimental_taintUniqueValue} from 'react';

experimental_taintUniqueValue(
  'Do not pass a user password to the client.',
  globalThis,
  process.env.SECRET_KEY
);
```

如果被标记值的生命周期与某个对象绑定，那么 `lifetime` 应是封装该值的对象。这样可以确保在封装对象的生命周期内，被标记的值持续受到保护。

```js
import {experimental_taintUniqueValue} from 'react';

export async function getUser(id) {
  const user = await db`SELECT * FROM users WHERE id = ${id}`;
  experimental_taintUniqueValue(
    'Do not pass a user session token to the client.',
    user,
    user.session.token
  );
  return user;
}
```

在此示例中，`user` 对象充当 `lifetime` 参数。如果该对象被存储在全局缓存中，或可被另一个请求访问，会话令牌仍然保持标记状态。

:::warning[陷阱]
**不要只依靠污染标记来保障安全。** 对一个值进行标记并不能阻止所有可能的派生值。例如，将已标记的字符串转换为大写后得到的新值不会被标记。

```js
import {experimental_taintUniqueValue} from 'react';

const password = 'correct horse battery staple';

experimental_taintUniqueValue(
  'Do not pass the password to the client.',
  globalThis,
  password
);

const uppercasePassword = password.toUpperCase() // `uppercasePassword` is not tainted
```

在此示例中，常量 `password` 已被标记。接着通过调用 `password` 的 `toUpperCase` 方法，创建了新值 `uppercasePassword`。新创建的 `uppercasePassword` 并未被标记。

其他从已标记的值派生新值的类似方式，例如将其拼接到更长的字符串、转换为 Base64 或截取子字符串，同样会创建未标记的值。

污染标记只能防止显式将秘密值传给客户端等简单失误。错误调用 `taintUniqueValue`（例如使用 React 之外的全局存储，却没有对应的 lifetime 对象）也可能使已标记的值失去标记。污染标记只是其中一道防线；安全的应用应该拥有多层防护、经过妥善设计的 API 和隔离模式。
:::

:::details[深入探讨：使用 server-only 和 taintUniqueValue 防止秘密泄露]
#### 使用 `server-only` 和 `taintUniqueValue` 防止秘密泄露 {#using-server-only-and-taintuniquevalue-to-prevent-leaking-secrets}

如果你运行的 Server Components 环境能够访问私钥或数据库密码等密码，就必须谨慎，避免把它们传给客户端组件。

```js
export async function Dashboard(props) {
  // DO NOT DO THIS
  return <Overview password={process.env.API_PASSWORD} />;
}
```

```js
"use client";

import {useEffect} from '...'

export async function Overview({ password }) {
  useEffect(() => {
    const headers = { Authorization: password };
    fetch(url, { headers }).then(...);
  }, [password]);
  ...
}
```

此示例会将秘密 API 令牌泄露给客户端。如果该 API 令牌可用于访问这个用户无权访问的数据，就可能引发数据泄露。

理想情况下，这类秘密应抽象到一个独立的辅助文件中，只有服务端可信的数据工具才能导入该文件。甚至可以使用 [`server-only`](https://www.npmjs.com/package/server-only) 对辅助文件进行标记，确保该文件不会在客户端被导入。

```js
import "server-only";

export function fetchAPI(url) {
  const headers = { Authorization: process.env.API_PASSWORD };
  return fetch(url, { headers });
}
```

但重构时有时会出现失误，而并非所有同事都了解这些限制。为了防止之后出现这类问题，我们可以对实际密码进行“污染标记”：

```js
import "server-only";
import {experimental_taintUniqueValue} from 'react';

experimental_taintUniqueValue(
  'Do not pass the API token password to the client. ' +
    'Instead do all fetches on the server.'
  process,
  process.env.API_PASSWORD
);
```

现在，每当有人尝试将这个密码传给客户端组件，或者通过 Server Function 将密码发送给客户端组件，React 都会抛出带有你调用 `taintUniqueValue` 时所定义消息的错误。
:::
