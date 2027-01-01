/** React independent documentation mirror. */
export default {
  "title": "React 中文文档",
  "site": "https://my-sth.github.io",
  "base": "/zh-doc-react/",
  "social": [
    {
      "icon": "external",
      "label": "英文原版",
      "href": "https://react.dev/"
    }
  ],
  "sidebar": [
    {
      "label": "概览",
      "slug": "index"
    },
    {
      "label": "学习 React",
      "items": [
        {
          "label": "入门",
          "items": [
            {
              "label": "快速上手",
              "slug": "learn",
              "items": [
                {
                  "label": "实战教程：井字棋",
                  "slug": "learn/tutorial-tic-tac-toe"
                },
                {
                  "label": "用 React 的方式思考",
                  "slug": "learn/thinking-in-react"
                }
              ]
            },
            {
              "label": "安装",
              "slug": "learn/installation",
              "items": [
                {
                  "label": "创建 React 应用",
                  "slug": "learn/creating-a-react-app"
                },
                {
                  "label": "从零构建 React 应用",
                  "slug": "learn/build-a-react-app-from-scratch"
                },
                {
                  "label": "在现有项目中引入 React",
                  "slug": "learn/add-react-to-an-existing-project"
                }
              ]
            },
            {
              "label": "开发环境配置",
              "slug": "learn/setup",
              "items": [
                {
                  "label": "编辑器配置",
                  "slug": "learn/editor-setup"
                },
                {
                  "label": "使用 TypeScript",
                  "slug": "learn/typescript"
                },
                {
                  "label": "React 开发者工具",
                  "slug": "learn/react-developer-tools"
                }
              ]
            },
            {
              "label": "React 编译器",
              "slug": "learn/react-compiler",
              "items": [
                {
                  "label": "介绍",
                  "slug": "learn/react-compiler/introduction"
                },
                {
                  "label": "安装",
                  "slug": "learn/react-compiler/installation"
                },
                {
                  "label": "渐进式接入",
                  "slug": "learn/react-compiler/incremental-adoption"
                },
                {
                  "label": "调试与故障排查",
                  "slug": "learn/react-compiler/debugging"
                }
              ]
            }
          ]
        },
        {
          "label": "学习 React",
          "items": [
            {
              "label": "描述用户界面",
              "slug": "learn/describing-the-ui",
              "items": [
                {
                  "label": "编写第一个组件",
                  "slug": "learn/your-first-component"
                },
                {
                  "label": "组件的导入与导出",
                  "slug": "learn/importing-and-exporting-components"
                },
                {
                  "label": "使用 JSX 编写标记",
                  "slug": "learn/writing-markup-with-jsx"
                },
                {
                  "label": "在 JSX 中用大括号嵌入 JavaScript",
                  "slug": "learn/javascript-in-jsx-with-curly-braces"
                },
                {
                  "label": "向组件传递 Props",
                  "slug": "learn/passing-props-to-a-component"
                },
                {
                  "label": "条件渲染",
                  "slug": "learn/conditional-rendering"
                },
                {
                  "label": "列表渲染",
                  "slug": "learn/rendering-lists"
                },
                {
                  "label": "保持组件纯净",
                  "slug": "learn/keeping-components-pure"
                },
                {
                  "label": "从树结构理解 UI",
                  "slug": "learn/understanding-your-ui-as-a-tree"
                }
              ]
            },
            {
              "label": "添加交互",
              "slug": "learn/adding-interactivity",
              "items": [
                {
                  "label": "响应事件",
                  "slug": "learn/responding-to-events"
                },
                {
                  "label": "State：组件的记忆",
                  "slug": "learn/state-a-components-memory"
                },
                {
                  "label": "渲染与提交",
                  "slug": "learn/render-and-commit"
                },
                {
                  "label": "State 是快照",
                  "slug": "learn/state-as-a-snapshot"
                },
                {
                  "label": "为多次 State 更新排队",
                  "slug": "learn/queueing-a-series-of-state-updates"
                },
                {
                  "label": "更新 State 中的对象",
                  "slug": "learn/updating-objects-in-state"
                },
                {
                  "label": "更新 State 中的数组",
                  "slug": "learn/updating-arrays-in-state"
                }
              ]
            },
            {
              "label": "管理 State",
              "slug": "learn/managing-state",
              "items": [
                {
                  "label": "用 State 响应输入",
                  "slug": "learn/reacting-to-input-with-state"
                },
                {
                  "label": "设计 State 的结构",
                  "slug": "learn/choosing-the-state-structure"
                },
                {
                  "label": "在组件之间共享 State",
                  "slug": "learn/sharing-state-between-components"
                },
                {
                  "label": "保留和重置 State",
                  "slug": "learn/preserving-and-resetting-state"
                },
                {
                  "label": "将 State 更新逻辑提取到 Reducer",
                  "slug": "learn/extracting-state-logic-into-a-reducer"
                },
                {
                  "label": "通过 Context 深层传递数据",
                  "slug": "learn/passing-data-deeply-with-context"
                },
                {
                  "label": "借助 Reducer 和 Context 扩展应用",
                  "slug": "learn/scaling-up-with-reducer-and-context"
                }
              ]
            },
            {
              "label": "逃生舱",
              "slug": "learn/escape-hatches",
              "items": [
                {
                  "label": "通过 Ref 引用值",
                  "slug": "learn/referencing-values-with-refs"
                },
                {
                  "label": "使用 Ref 操作 DOM",
                  "slug": "learn/manipulating-the-dom-with-refs"
                },
                {
                  "label": "通过 Effect 实现同步",
                  "slug": "learn/synchronizing-with-effects"
                },
                {
                  "label": "你可能不需要 Effect",
                  "slug": "learn/you-might-not-need-an-effect"
                },
                {
                  "label": "响应式 Effect 的生命周期",
                  "slug": "learn/lifecycle-of-reactive-effects"
                },
                {
                  "label": "将事件与 Effect 分离",
                  "slug": "learn/separating-events-from-effects"
                },
                {
                  "label": "移除 Effect 依赖",
                  "slug": "learn/removing-effect-dependencies"
                },
                {
                  "label": "通过自定义 Hook 复用逻辑",
                  "slug": "learn/reusing-logic-with-custom-hooks"
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "label": "API 参考",
      "items": [
        {
          "label": "react@19.3",
          "items": [
            {
              "label": "总览",
              "slug": "reference/react"
            },
            {
              "label": "Hook",
              "slug": "reference/react/hooks",
              "items": [
                {
                  "label": "useActionState",
                  "slug": "reference/react/useActionState"
                },
                {
                  "label": "useCallback",
                  "slug": "reference/react/useCallback"
                },
                {
                  "label": "useContext",
                  "slug": "reference/react/useContext"
                },
                {
                  "label": "useDebugValue",
                  "slug": "reference/react/useDebugValue"
                },
                {
                  "label": "useDeferredValue",
                  "slug": "reference/react/useDeferredValue"
                },
                {
                  "label": "useEffect",
                  "slug": "reference/react/useEffect"
                },
                {
                  "label": "useEffectEvent",
                  "slug": "reference/react/useEffectEvent"
                },
                {
                  "label": "useId",
                  "slug": "reference/react/useId"
                },
                {
                  "label": "useImperativeHandle",
                  "slug": "reference/react/useImperativeHandle"
                },
                {
                  "label": "useInsertionEffect",
                  "slug": "reference/react/useInsertionEffect"
                },
                {
                  "label": "useLayoutEffect",
                  "slug": "reference/react/useLayoutEffect"
                },
                {
                  "label": "useMemo",
                  "slug": "reference/react/useMemo"
                },
                {
                  "label": "useOptimistic",
                  "slug": "reference/react/useOptimistic"
                },
                {
                  "label": "useReducer",
                  "slug": "reference/react/useReducer"
                },
                {
                  "label": "useRef",
                  "slug": "reference/react/useRef"
                },
                {
                  "label": "useState",
                  "slug": "reference/react/useState"
                },
                {
                  "label": "useSyncExternalStore",
                  "slug": "reference/react/useSyncExternalStore"
                },
                {
                  "label": "useTransition",
                  "slug": "reference/react/useTransition"
                }
              ]
            },
            {
              "label": "内置组件",
              "slug": "reference/react/components",
              "items": [
                {
                  "label": "<Fragment> (<>)",
                  "slug": "reference/react/Fragment"
                },
                {
                  "label": "<Profiler>",
                  "slug": "reference/react/Profiler"
                },
                {
                  "label": "<StrictMode>",
                  "slug": "reference/react/StrictMode"
                },
                {
                  "label": "<Suspense>",
                  "slug": "reference/react/Suspense"
                },
                {
                  "label": "<Activity>",
                  "slug": "reference/react/Activity"
                },
                {
                  "label": "<ViewTransition>",
                  "slug": "reference/react/ViewTransition"
                }
              ]
            },
            {
              "label": "API",
              "slug": "reference/react/apis",
              "items": [
                {
                  "label": "act",
                  "slug": "reference/react/act"
                },
                {
                  "label": "addTransitionType",
                  "slug": "reference/react/addTransitionType"
                },
                {
                  "label": "cache",
                  "slug": "reference/react/cache"
                },
                {
                  "label": "cacheSignal",
                  "slug": "reference/react/cacheSignal"
                },
                {
                  "label": "captureOwnerStack",
                  "slug": "reference/react/captureOwnerStack"
                },
                {
                  "label": "createContext",
                  "slug": "reference/react/createContext"
                },
                {
                  "label": "lazy",
                  "slug": "reference/react/lazy"
                },
                {
                  "label": "memo",
                  "slug": "reference/react/memo"
                },
                {
                  "label": "startTransition",
                  "slug": "reference/react/startTransition"
                },
                {
                  "label": "use",
                  "slug": "reference/react/use"
                },
                {
                  "label": "experimental_taintObjectReference",
                  "slug": "reference/react/experimental_taintObjectReference"
                },
                {
                  "label": "experimental_taintUniqueValue",
                  "slug": "reference/react/experimental_taintUniqueValue"
                }
              ]
            }
          ]
        },
        {
          "label": "react-dom@19.3",
          "items": [
            {
              "label": "Hook",
              "slug": "reference/react-dom/hooks",
              "items": [
                {
                  "label": "useFormStatus",
                  "slug": "reference/react-dom/hooks/useFormStatus"
                }
              ]
            },
            {
              "label": "内置组件",
              "slug": "reference/react-dom/components",
              "items": [
                {
                  "label": "Common (e.g. <div>)",
                  "slug": "reference/react-dom/components/common"
                },
                {
                  "label": "<form>",
                  "slug": "reference/react-dom/components/form"
                },
                {
                  "label": "<input>",
                  "slug": "reference/react-dom/components/input"
                },
                {
                  "label": "<option>",
                  "slug": "reference/react-dom/components/option"
                },
                {
                  "label": "<progress>",
                  "slug": "reference/react-dom/components/progress"
                },
                {
                  "label": "<select>",
                  "slug": "reference/react-dom/components/select"
                },
                {
                  "label": "<textarea>",
                  "slug": "reference/react-dom/components/textarea"
                },
                {
                  "label": "<img>",
                  "slug": "reference/react-dom/components/img"
                },
                {
                  "label": "<link>",
                  "slug": "reference/react-dom/components/link"
                },
                {
                  "label": "<meta>",
                  "slug": "reference/react-dom/components/meta"
                },
                {
                  "label": "<script>",
                  "slug": "reference/react-dom/components/script"
                },
                {
                  "label": "<style>",
                  "slug": "reference/react-dom/components/style"
                },
                {
                  "label": "<title>",
                  "slug": "reference/react-dom/components/title"
                }
              ]
            },
            {
              "label": "API",
              "slug": "reference/react-dom",
              "items": [
                {
                  "label": "browser",
                  "slug": "reference/react-dom/browser"
                },
                {
                  "label": "createPortal",
                  "slug": "reference/react-dom/createPortal"
                },
                {
                  "label": "flushSync",
                  "slug": "reference/react-dom/flushSync"
                },
                {
                  "label": "requestFormReset",
                  "slug": "reference/react-dom/requestFormReset"
                },
                {
                  "label": "preconnect",
                  "slug": "reference/react-dom/preconnect"
                },
                {
                  "label": "prefetchDNS",
                  "slug": "reference/react-dom/prefetchDNS"
                },
                {
                  "label": "preinit",
                  "slug": "reference/react-dom/preinit"
                },
                {
                  "label": "preinitModule",
                  "slug": "reference/react-dom/preinitModule"
                },
                {
                  "label": "preload",
                  "slug": "reference/react-dom/preload"
                },
                {
                  "label": "preloadModule",
                  "slug": "reference/react-dom/preloadModule"
                }
              ]
            },
            {
              "label": "客户端 API",
              "slug": "reference/react-dom/client",
              "items": [
                {
                  "label": "createRoot",
                  "slug": "reference/react-dom/client/createRoot"
                },
                {
                  "label": "hydrateRoot",
                  "slug": "reference/react-dom/client/hydrateRoot"
                }
              ]
            },
            {
              "label": "服务端 API",
              "slug": "reference/react-dom/server",
              "items": [
                {
                  "label": "renderToPipeableStream",
                  "slug": "reference/react-dom/server/renderToPipeableStream"
                },
                {
                  "label": "renderToReadableStream",
                  "slug": "reference/react-dom/server/renderToReadableStream"
                },
                {
                  "label": "renderToStaticMarkup",
                  "slug": "reference/react-dom/server/renderToStaticMarkup"
                },
                {
                  "label": "renderToString",
                  "slug": "reference/react-dom/server/renderToString"
                },
                {
                  "label": "resume",
                  "slug": "reference/react-dom/server/resume"
                },
                {
                  "label": "resumeToPipeableStream",
                  "slug": "reference/react-dom/server/resumeToPipeableStream"
                }
              ]
            },
            {
              "label": "静态 API",
              "slug": "reference/react-dom/static",
              "items": [
                {
                  "label": "prerender",
                  "slug": "reference/react-dom/static/prerender"
                },
                {
                  "label": "prerenderToNodeStream",
                  "slug": "reference/react-dom/static/prerenderToNodeStream"
                },
                {
                  "label": "resumeAndPrerender",
                  "slug": "reference/react-dom/static/resumeAndPrerender"
                },
                {
                  "label": "resumeAndPrerenderToNodeStream",
                  "slug": "reference/react-dom/static/resumeAndPrerenderToNodeStream"
                }
              ]
            }
          ]
        },
        {
          "label": "React 编译器",
          "items": [
            {
              "label": "配置",
              "slug": "reference/react-compiler/configuration",
              "items": [
                {
                  "label": "compilationMode",
                  "slug": "reference/react-compiler/compilationMode"
                },
                {
                  "label": "gating",
                  "slug": "reference/react-compiler/gating"
                },
                {
                  "label": "logger",
                  "slug": "reference/react-compiler/logger"
                },
                {
                  "label": "panicThreshold",
                  "slug": "reference/react-compiler/panicThreshold"
                },
                {
                  "label": "target",
                  "slug": "reference/react-compiler/target"
                }
              ]
            },
            {
              "label": "指令",
              "slug": "reference/react-compiler/directives",
              "items": [
                {
                  "label": "\"use memo\"",
                  "slug": "reference/react-compiler/directives/use-memo"
                },
                {
                  "label": "\"use no memo\"",
                  "slug": "reference/react-compiler/directives/use-no-memo"
                }
              ]
            },
            {
              "label": "Compiling Libraries",
              "slug": "reference/react-compiler/compiling-libraries"
            }
          ]
        },
        {
          "label": "React DevTools",
          "items": [
            {
              "label": "React Performance tracks",
              "slug": "reference/dev-tools/react-performance-tracks"
            },
            {
              "label": "React DevTools for agents",
              "slug": "reference/dev-tools/react-devtools-cdt-mcp"
            }
          ]
        },
        {
          "label": "eslint-plugin-react-hooks",
          "items": [
            {
              "label": "Lints",
              "slug": "reference/eslint-plugin-react-hooks",
              "items": [
                {
                  "label": "exhaustive-deps",
                  "slug": "reference/eslint-plugin-react-hooks/lints/exhaustive-deps"
                },
                {
                  "label": "rules-of-hooks",
                  "slug": "reference/eslint-plugin-react-hooks/lints/rules-of-hooks"
                },
                {
                  "label": "component-hook-factories",
                  "slug": "reference/eslint-plugin-react-hooks/lints/component-hook-factories"
                },
                {
                  "label": "config",
                  "slug": "reference/eslint-plugin-react-hooks/lints/config"
                },
                {
                  "label": "error-boundaries",
                  "slug": "reference/eslint-plugin-react-hooks/lints/error-boundaries"
                },
                {
                  "label": "gating",
                  "slug": "reference/eslint-plugin-react-hooks/lints/gating"
                },
                {
                  "label": "globals",
                  "slug": "reference/eslint-plugin-react-hooks/lints/globals"
                },
                {
                  "label": "immutability",
                  "slug": "reference/eslint-plugin-react-hooks/lints/immutability"
                },
                {
                  "label": "incompatible-library",
                  "slug": "reference/eslint-plugin-react-hooks/lints/incompatible-library"
                },
                {
                  "label": "preserve-manual-memoization",
                  "slug": "reference/eslint-plugin-react-hooks/lints/preserve-manual-memoization"
                },
                {
                  "label": "purity",
                  "slug": "reference/eslint-plugin-react-hooks/lints/purity"
                },
                {
                  "label": "refs",
                  "slug": "reference/eslint-plugin-react-hooks/lints/refs"
                },
                {
                  "label": "set-state-in-effect",
                  "slug": "reference/eslint-plugin-react-hooks/lints/set-state-in-effect"
                },
                {
                  "label": "set-state-in-render",
                  "slug": "reference/eslint-plugin-react-hooks/lints/set-state-in-render"
                },
                {
                  "label": "static-components",
                  "slug": "reference/eslint-plugin-react-hooks/lints/static-components"
                },
                {
                  "label": "unsupported-syntax",
                  "slug": "reference/eslint-plugin-react-hooks/lints/unsupported-syntax"
                },
                {
                  "label": "use-memo",
                  "slug": "reference/eslint-plugin-react-hooks/lints/use-memo"
                }
              ]
            }
          ]
        },
        {
          "label": "React 规则",
          "items": [
            {
              "label": "总览",
              "slug": "reference/rules",
              "items": [
                {
                  "label": "Components and Hooks must be pure",
                  "slug": "reference/rules/components-and-hooks-must-be-pure"
                },
                {
                  "label": "React calls Components and Hooks",
                  "slug": "reference/rules/react-calls-components-and-hooks"
                },
                {
                  "label": "Hook 规则",
                  "slug": "reference/rules/rules-of-hooks"
                }
              ]
            }
          ]
        },
        {
          "label": "React Server Components",
          "items": [
            {
              "label": "Server Components",
              "slug": "reference/rsc/server-components"
            },
            {
              "label": "Server Functions",
              "slug": "reference/rsc/server-functions"
            },
            {
              "label": "指令",
              "slug": "reference/rsc/directives",
              "items": [
                {
                  "label": "'use client'",
                  "slug": "reference/rsc/use-client"
                },
                {
                  "label": "'use server'",
                  "slug": "reference/rsc/use-server"
                }
              ]
            }
          ]
        },
        {
          "label": "旧版 API",
          "items": [
            {
              "label": "Legacy React APIs",
              "slug": "reference/react/legacy",
              "items": [
                {
                  "label": "Children",
                  "slug": "reference/react/Children"
                },
                {
                  "label": "cloneElement",
                  "slug": "reference/react/cloneElement"
                },
                {
                  "label": "Component",
                  "slug": "reference/react/Component"
                },
                {
                  "label": "createElement",
                  "slug": "reference/react/createElement"
                },
                {
                  "label": "createRef",
                  "slug": "reference/react/createRef"
                },
                {
                  "label": "forwardRef",
                  "slug": "reference/react/forwardRef"
                },
                {
                  "label": "isValidElement",
                  "slug": "reference/react/isValidElement"
                },
                {
                  "label": "PureComponent",
                  "slug": "reference/react/PureComponent"
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};
