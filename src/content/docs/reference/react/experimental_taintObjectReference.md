---
title: "experimental_taintObjectReference"
slug: "reference/react/experimental_taintObjectReference"
original: "https://react.dev/reference/react/experimental_taintObjectReference"
sourceHash: "76e57944b57a162e404624a15f743f2a2a8868b244455b33632574a0db465fa2"
---

:::warning[实验性 API]
**此 API 仍处于实验阶段，尚未在 React 的稳定版本中提供。**

你可以将 React 相关包升级到最新的实验版本来试用：

- `react@experimental`
- `react-dom@experimental`
- `eslint-plugin-react-hooks@experimental`

React 的实验版本可能存在 bug，请勿用于生产环境。

此 API 仅在 React Server Components 中可用。
:::

`taintObjectReference` 可以防止某个特定的对象实例（例如 `user` 对象）被传递给客户端组件。

```js
experimental_taintObjectReference(message, object);
```

若要防止传递密钥、哈希值或令牌，请参阅 [`taintUniqueValue`](/zh-doc-react/reference/react/experimental_taintUniqueValue/)。

## 参考 {#reference}

### `taintObjectReference(message, object)` {#taintobjectreference}

调用 `taintObjectReference` 并传入一个对象，将其注册到 React 中，表明不应允许将此对象原样传递到客户端：

```js
import {experimental_taintObjectReference} from 'react';

experimental_taintObjectReference(
  'Do not pass ALL environment variables to the client.',
  process.env
);
```

[查看下方更多示例。](#usage)

#### 参数 {#parameters}

- `message`：当对象被传递给客户端组件时，希望显示的消息。如果对象被传递给客户端组件，React 将抛出 Error，此消息将作为该错误的一部分显示。
- `object`：要进行污染标记（taint）的对象。函数和类实例都可以作为 `object` 传递给 `taintObjectReference`。React 本来就禁止将函数和类传递给客户端组件，但此时 React 的默认错误消息会被你在 `message` 中定义的消息替换。如果将某个 Typed Array 的特定实例作为 `object` 传入 `taintObjectReference`，该 Typed Array 的其他副本不会被标记。

#### 返回值 {#returns}

`experimental_taintObjectReference` 返回 `undefined`。

#### 注意事项 {#caveats}

- 重新创建或克隆已标记的对象会产生一个新的、未经标记的对象，其中可能包含敏感数据。例如，假设有一个已标记的 `user` 对象，`const userInfo = {name: user.name, ssn: user.ssn}` 或 `{...user}` 都会创建未被标记的新对象。`taintObjectReference` 只能防止对象被原样传给客户端组件这类简单的失误。

:::warning[陷阱]
**不要只依靠污染标记来保障安全。** 对对象进行标记无法阻止所有可能的派生值泄露。例如，对已标记的对象进行克隆会创建未标记的新对象。从已标记对象中取出数据（例如 `{secret: taintedObj.secret}`）会创建一个未被标记的新值或新对象。污染标记只是其中一道防线；安全的应用应该拥有多层防护、经过妥善设计的 API 和隔离模式。
:::

## 用法 {#usage}

### 防止用户数据意外传到客户端 {#prevent-user-data-from-unintentionally-reaching-the-client}

客户端组件绝不应该接收携带敏感数据的对象。理想情况下，数据获取函数不应该暴露当前用户无权访问的数据。但重构时有时会出现失误。为了防止日后出现这类问题，我们可以在数据 API 中对用户对象进行“污染标记”。

```js
import {experimental_taintObjectReference} from 'react';

export async function getUser(id) {
  const user = await db`SELECT * FROM users WHERE id = ${id}`;
  experimental_taintObjectReference(
    'Do not pass the entire user object to the client. ' +
      'Instead, pick off the specific properties you need for this use case.',
    user,
  );
  return user;
}
```

现在，每当有人尝试将这个对象传递给客户端组件时，React 就会抛出包含传入错误消息的错误。

:::details[深入探讨：防止数据获取过程中的泄露]
#### 防止数据获取过程中的泄露 {#protecting-against-leaks-in-data-fetching}

如果你运行的 Server Components 环境可以访问敏感数据，就必须谨慎，不能把对象直接传下去：

```js
// api.js
export async function getUser(id) {
  const user = await db`SELECT * FROM users WHERE id = ${id}`;
  return user;
}
```

```js
import { getUser } from 'api.js';
import { InfoCard } from 'components.js';

export async function Profile(props) {
  const user = await getUser(props.userId);
  // DO NOT DO THIS
  return <InfoCard user={user} />;
}
```

```js
// components.js
"use client";

export async function InfoCard({ user }) {
  return <div>{user.name}</div>;
}
```

理想情况下，`getUser` 不应该暴露当前用户无权访问的数据。为了防止日后将 `user` 对象传给客户端组件，我们可以给用户对象加上“污染标记”：

```js
// api.js
import {experimental_taintObjectReference} from 'react';

export async function getUser(id) {
  const user = await db`SELECT * FROM users WHERE id = ${id}`;
  experimental_taintObjectReference(
    'Do not pass the entire user object to the client. ' +
      'Instead, pick off the specific properties you need for this use case.',
    user,
  );
  return user;
}
```

现在，如果有人尝试将 `user` 对象传递给客户端组件，React 就会抛出带有传入错误消息的错误。
:::
