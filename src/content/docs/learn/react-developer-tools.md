---
title: "React Developer Tools"
slug: "learn/react-developer-tools"
original: "https://react.dev/learn/react-developer-tools"
sourceHash: "3cfcd84e2d2dd382b7db50069f9f75d02d3bf6ae26c9bd2ed361f0991c7a8eec"
---

使用 React Developer Tools 检查 React [组件](/zh-doc-react/learn/your-first-component/)、编辑 [props](/zh-doc-react/learn/passing-props-to-a-component/) 和 [state](/zh-doc-react/learn/state-a-components-memory/)，以及识别性能问题。

:::info[你将学到]
* 如何安装 React Developer Tools
:::

## 浏览器扩展 {#browser-extension}

调试使用 React 构建的网站，最简单的方式是安装 React Developer Tools 浏览器扩展。它适用于多种流行的浏览器：

* [安装到 **Chrome**](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi?hl=en)
* [安装到 **Firefox**](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/)
* [安装到 **Edge**](https://microsoftedge.microsoft.com/addons/detail/react-developer-tools/gpphkfbcpidddadnkolkpfckpihlkkil)

现在，如果访问一个**使用 React 构建的网站**，你将看到 *Components* 和 *Profiler* 面板。

![React Developer Tools 浏览器扩展](/zh-doc-react/images/react-devtools-extension.png)

### Safari 和其他浏览器 {#safari-and-other-browsers}

对于其他浏览器（例如 Safari），请安装 [`react-devtools`](https://www.npmjs.com/package/react-devtools) npm 包：

```bash
# Yarn
yarn global add react-devtools

# Npm
npm install -g react-devtools
```

接下来，从终端打开开发者工具：

```bash
react-devtools
```

然后，通过在网站的 `<head>` 开头添加以下 `<script>` 标签，使网站连接到开发者工具：

```html {3}
<html>
  <head>
    <script src="http://localhost:8097"></script>
```

现在重新加载浏览器中的网站，即可在开发者工具中查看它。

![独立版 React Developer Tools](/zh-doc-react/images/react-devtools-standalone.png)

## 移动端（React Native） {#mobile-react-native}

要检查使用 [React Native](https://reactnative.dev/) 构建的应用，可以使用 [React Native DevTools](https://reactnative.dev/docs/react-native-devtools)。这是深度集成了 React Developer Tools 的内置调试器。其所有功能的工作方式都与浏览器扩展一致，包括原生元素的高亮与选择。

[进一步了解 React Native 调试。](https://reactnative.dev/docs/debugging)

> 对于低于 0.76 的 React Native 版本，请按照上面[Safari 和其他浏览器](#safari-and-other-browsers)中的指南，使用独立版 React DevTools。
