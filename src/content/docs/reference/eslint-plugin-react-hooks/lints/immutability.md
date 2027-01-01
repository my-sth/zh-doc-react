---
title: "immutability"
slug: "reference/eslint-plugin-react-hooks/lints/immutability"
original: "https://react.dev/reference/eslint-plugin-react-hooks/lints/immutability"
sourceHash: "afeedcd7e750ee767510e03f0f0f11a1626f4a0950348f16851d0a1f3d3bc6ba"
---

<span id="immutability"></span>

检查是否修改了 props、state 和其他[不可变的值](/zh-doc-react/reference/rules/components-and-hooks-must-be-pure/#props-and-state-are-immutable)。

## 规则详情 {#rule-details}

组件的 props 和 state 都是不可变的快照，绝不能直接修改它们。你应该传递新的 props，并使用 `useState` 提供的更新函数。

## 常见违规情况 {#common-violations}

### 不正确的用法 {#invalid}

```js
// ❌ Array push mutation
function Component() {
  const [items, setItems] = useState([1, 2, 3]);

  const addItem = () => {
    items.push(4); // Mutating!
    setItems(items); // Same reference, no re-render
  };
}

// ❌ Object property assignment
function Component() {
  const [user, setUser] = useState({name: 'Alice'});

  const updateName = () => {
    user.name = 'Bob'; // Mutating!
    setUser(user); // Same reference
  };
}

// ❌ Sort without spreading
function Component() {
  const [items, setItems] = useState([3, 1, 2]);

  const sortItems = () => {
    setItems(items.sort()); // sort mutates!
  };
}
```

### 正确的用法 {#valid}

```js
// ✅ Create new array
function Component() {
  const [items, setItems] = useState([1, 2, 3]);

  const addItem = () => {
    setItems([...items, 4]); // New array
  };
}

// ✅ Create new object
function Component() {
  const [user, setUser] = useState({name: 'Alice'});

  const updateName = () => {
    setUser({...user, name: 'Bob'}); // New object
  };
}
```

## 故障排查 {#troubleshooting}

### 我需要向数组中添加元素 {#add-items-array}

使用 `push()` 等方法直接修改数组不会触发重新渲染：

```js
// ❌ Wrong: Mutating the array
function TodoList() {
  const [todos, setTodos] = useState([]);

  const addTodo = (id, text) => {
    todos.push({id, text});
    setTodos(todos); // Same array reference!
  };

  return (
    <ul>
      {todos.map(todo => <li key={todo.id}>{todo.text}</li>)}
    </ul>
  );
}
```

请改为创建一个新数组：

```js
// ✅ Better: Create a new array
function TodoList() {
  const [todos, setTodos] = useState([]);

  const addTodo = (id, text) => {
    setTodos([...todos, {id, text}]);
    // Or: setTodos(todos => [...todos, {id: Date.now(), text}])
  };

  return (
    <ul>
      {todos.map(todo => <li key={todo.id}>{todo.text}</li>)}
    </ul>
  );
}
```

### 我需要更新嵌套对象 {#update-nested-objects}

直接修改嵌套属性不会触发重新渲染：

```js
// ❌ Wrong: Mutating nested object
function UserProfile() {
  const [user, setUser] = useState({
    name: 'Alice',
    settings: {
      theme: 'light',
      notifications: true
    }
  });

  const toggleTheme = () => {
    user.settings.theme = 'dark'; // Mutation!
    setUser(user); // Same object reference
  };
}
```

请在每个需要更新的层级使用展开语法：

```js
// ✅ Better: Create new objects at each level
function UserProfile() {
  const [user, setUser] = useState({
    name: 'Alice',
    settings: {
      theme: 'light',
      notifications: true
    }
  });

  const toggleTheme = () => {
    setUser({
      ...user,
      settings: {
        ...user.settings,
        theme: 'dark'
      }
    });
  };
}
```
