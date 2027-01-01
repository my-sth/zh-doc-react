---
title: "logger"
slug: "reference/react-compiler/logger"
original: "https://react.dev/reference/react-compiler/logger"
sourceHash: "16f7c5948628dffb1d790b595c6bd54310d806acbb4d8b0df0ec84682af08933"
---

<span id="react-logger-title"></span>

`logger` 选项为 React Compiler 编译期间发生的事件提供自定义日志记录功能。

```js
{
  logger: {
    logEvent(filename, event) {
      console.log(`[Compiler] ${event.kind}: ${filename}`);
    }
  }
}
```

## 参考 {#reference}

### `logger` {#logger}

配置自定义日志，用于跟踪编译器行为和调试问题。

#### 类型 {#type}

```
{
  logEvent: (filename: string | null, event: LoggerEvent) => void;
} | null
```

#### 默认值 {#default-value}

`null`

#### 方法 {#methods}

- **`logEvent`**：每次产生编译器事件时调用，并传入文件名和事件详情。

#### 事件类型 {#event-types}

- **`CompileSuccess`**：函数编译成功。
- **`CompileError`**：由于错误，跳过该函数。
- **`CompileDiagnostic`**：非致命的诊断信息。
- **`CompileSkip`**：由于其他原因，跳过该函数。
- **`PipelineError`**：意外的编译错误。
- **`Timing`**：性能耗时信息。

#### 注意事项 {#caveats}

- 事件结构可能随版本变化。
- 大型代码库会生成大量日志条目。

## 用法 {#usage}

### 基础日志记录 {#basic-logging}

跟踪编译成功和失败的情况：

```js
{
  logger: {
    logEvent(filename, event) {
      switch (event.kind) {
        case 'CompileSuccess': {
          console.log(`✅ Compiled: ${filename}`);
          break;
        }
        case 'CompileError': {
          console.log(`❌ Skipped: ${filename}`);
          break;
        }
        default: {}
      }
    }
  }
}
```

### 详细错误日志 {#detailed-error-logging}

获取编译失败的具体信息：

```js
{
  logger: {
    logEvent(filename, event) {
      if (event.kind === 'CompileError') {
        console.error(`\nCompilation failed: ${filename}`);
        console.error(`Reason: ${event.detail.reason}`);

        if (event.detail.description) {
          console.error(`Details: ${event.detail.description}`);
        }

        if (event.detail.loc) {
          const { line, column } = event.detail.loc.start;
          console.error(`Location: Line ${line}, Column ${column}`);
        }

        if (event.detail.suggestions) {
          console.error('Suggestions:', event.detail.suggestions);
        }
      }
    }
  }
}
```
