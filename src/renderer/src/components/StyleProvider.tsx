import { createGlobalStyle, ThemeProvider } from 'styled-components';

const theme = {
  color: {
    blue500: '#3b82f6',
    blue600: '#2563eb',
    blue50: '#eff6ff',
    blue100: '#dbeafe',
    blue200: '#bfdbfe',
    gray50: '#f9fafb',
    gray100: '#f3f4f6',
    gray200: '#e5e7eb',
    gray300: '#d1d5db',
    gray400: '#9ca3af',
    gray500: '#6b7280',
    gray600: '#4b5563',
    gray700: '#374151',
    gray800: '#1f2937',
    gray900: '#111827',
    green100: '#dcfce7',
    green700: '#15803d',
    red50: '#fef2f2',
    red100: '#fee2e2',
    red300: '#fca5a5',
    red500: '#ef4444',
    red600: '#dc2626',
    orange50: '#fff7ed',
    orange500: '#f97316',
    white: '#ffffff',
  },

  font: {
    kr: "'Noto Sans KR', sans-serif",
    en: "'Inter', sans-serif",
  },
} as const;

type Theme = typeof theme;

// styled 컴포넌트의 props.theme이 위 theme의 타입을 갖도록 styled-components의 기본 테마 타입을 넓힌다.
declare module 'styled-components' {
  export interface DefaultTheme extends Theme {}
}

const Style = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
    padding: 0;
    margin: 0;
  }

  html,
  body,
  #root {
    height: 100%;
  }

  body {
    font-family: ${({ theme }) => theme.font.kr};
    color: ${({ theme }) => theme.color.gray900};
  }

  ul,
  ol {
    list-style: none;
  }

  button {
    font-family: inherit;
  }
`;

const StyleProvider = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <ThemeProvider theme={theme}>
    <Style />
    {children}
  </ThemeProvider>
);

export default StyleProvider;
