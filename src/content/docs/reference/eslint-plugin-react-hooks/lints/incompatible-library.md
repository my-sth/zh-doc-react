---
title: "incompatible-library"
slug: "reference/eslint-plugin-react-hooks/lints/incompatible-library"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/incompatible-library"
sourceHash: "4c149ce00b4eeb19664be408ed96cbe04e3f3cef576721217275e3f90ae9f811"
---

<span id="incompatible-library"></span>

检查是否使用了与记忆化（memoization，无论手动还是自动）不兼容的库。

:::info[注意]
这些库是在 React 完整记录其记忆化规则之前设计的。它们在当时作出了正确的选择，旨在通过易用的方式进行优化，让组件在应用状态变化时保持恰到好处的响应性。这些旧模式虽然曾经有效，但我们后来发现它们与 React 的编程模型不兼容。我们将继续与库的作者合作，把这些库迁移到遵循 React 规则的模式上。
:::

## 规则详情 {#rule-details}

有些库采用了 React 不支持的模式。当 lint 检查器检测到使用了[已知列表](https://github.com/react/react/blob/main/compiler/packages/babel-plugin-react-compiler/src/HIR/DefaultModuleTypeProvider.ts)中的 API 时，就会将其标记为违反了此规则。这意味着 React Compiler 可以自动跳过使用这些不兼容 API 的组件，以免破坏你的应用。

```js
// Example of how memoization breaks with these libraries
function Form() {
  const { watch } = useForm();

  // ❌ This value will never update, even when 'name' field changes
  const name = useMemo(() => watch('name'), [watch]);

  return <div>Name: {name}</div>; // UI appears "frozen"
}
```

React Compiler 会遵循 React 规则自动对值进行记忆化。如果某个用法在手动使用 `useMemo` 时就会出问题，那么编译器的自动优化也会出现问题。这条规则有助于识别这些有问题的模式。

:::details[深入了解]

#### 设计遵循 React 规则的 API {#designing-apis-that-follow-the-rules-of-react}

在设计库的 API 或 Hook 时，有一个值得考虑的问题：API 调用能否安全地使用 `useMemo` 进行记忆化？如果不能，那么无论是手动记忆化还是 React Compiler 的记忆化，都会破坏用户的代码。

例如，一种不兼容的模式是“内部可变性”（interior mutability）。内部可变性是指某个对象或函数保有自己的隐藏状态，这个状态会随时间变化，而对象或函数的引用却保持不变。你可以把它想象成一个外表始终不变、却在暗中重新排列内部物品的盒子。React 无法判断其内容发生了变化，因为它只会检查你是否给了它一个不同的盒子，而不会检查盒子的内部。这会破坏记忆化，因为当值的一部分发生变化时，React 依赖外层对象（或函数）的引用也随之变化。

在设计 React API 时，可以遵循这样一个经验原则：想一想使用 `useMemo` 会不会破坏它：

```js
function Component() {
  const { someFunction } = useLibrary();
  // it should always be safe to memoize functions like this
  const result = useMemo(() => someFunction(), [someFunction]);
}
```

请改为设计返回不可变状态，并使用显式更新函数的 API：

```js
// ✅ Good: Return immutable state that changes reference when updated
function Component() {
  const { field, updateField } = useLibrary();
  // this is always safe to memo
  const greeting = useMemo(() => `Hello, ${field.name}!`, [field.name]);

  return (
    <div>
      <input
        value={field.name}
        onChange={(e) => updateField('name', e.target.value)}
      />
      <p>{greeting}</p>
    </div>
  );
}
```

:::

### 不正确的用法 {#invalid}

以下是违反这条规则的代码示例：

```js
// ❌ react-hook-form `watch`
function Component() {
  const {watch} = useForm();
  const value = watch('field'); // Interior mutability
  return <div>{value}</div>;
}

// ❌ TanStack Table `useReactTable`
function Component({data}) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });
  // table instance uses interior mutability
  return <Table table={table} />;
}
```

:::warning[陷阱]

#### MobX {#mobx}

MobX 中的 `observer` 等模式同样会破坏记忆化的假设，但 lint 检查器尚无法检测到它们。如果你依赖 MobX，并发现应用无法与 React Compiler 一同正常工作，可能需要使用 `"use no memo"` 指令。

```js
// ❌ MobX `observer`
const Component = observer(() => {
  const [timer] = useState(() => new Timer());
  return <span>Seconds passed: {timer.secondsPassed}</span>;
});
```

:::

### 正确的用法 {#valid}

以下是符合这条规则的代码示例：

```js
// ✅ For react-hook-form, use `useWatch`:
function Component() {
  const {register, control} = useForm();
  const watchedValue = useWatch({
    control,
    name: 'field'
  });

  return (
    <>
      <input {...register('field')} />
      <div>Current value: {watchedValue}</div>
    </>
  );
}
```

还有一些库尚未提供与 React 的记忆化模型兼容的替代 API。如果 lint 检查器没有自动跳过调用这些 API 的组件或 Hook，请[提交一个 issue](https://github.com/react/react/issues)，以便我们将其添加到 lint 检查器中。
