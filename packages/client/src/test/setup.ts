import '@testing-library/jest-dom/vitest';

// 抑制 antd 的 React 18 兼容性 warning（React 19 下部分内部 API 触发）
const originalWarn = console.warn;
console.warn = (...args: unknown[]) => {
  if (
    typeof args[0] === 'string' &&
    (args[0].includes('ReactDOMTestUtils.act') || args[0].includes('findDOMNode'))
  ) {
    return;
  }
  originalWarn(...args);
};

// jsdom 缺失的 DOM API
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

// 抑制 antd 中废弃 findDOMNode 的 warning（React 19 StrictMode 下会报）
const originalError = console.error;
console.error = (...args: unknown[]) => {
  if (typeof args[0] === 'string' && args[0].includes('findDOMNode')) {
    return;
  }
  originalError(...args);
};
