import { defineConfig } from 'eslint/config';
import tseslint from '@electron-toolkit/eslint-config-ts';
import eslintConfigPrettier from '@electron-toolkit/eslint-config-prettier';
import eslintPluginImport from 'eslint-plugin-import';
import eslintPluginReact from 'eslint-plugin-react';
import eslintPluginReactHooks from 'eslint-plugin-react-hooks';
import eslintPluginReactRefresh from 'eslint-plugin-react-refresh';
import pluginSecurity from 'eslint-plugin-security';
import stylistic from '@stylistic/eslint-plugin';
import path from 'node:path';

// Airbnb 7.12: 호출한 객체를 바꾸는 메서드. 배열(push 등)과 Map·Set(set, delete 등)의 메서드다.
const mutatingMethodNames = [
  'push',
  'pop',
  'shift',
  'unshift',
  'splice',
  'sort',
  'reverse',
  'fill',
  'copyWithin',
  'set',
  'delete',
  'clear',
  'add',
];

// 이름이 가리키는 변수를 안쪽 스코프부터 바깥쪽으로 찾는다. 전역에도 없으면 undefined를 돌려준다.
const findVariable = (scope, name) => {
  if (scope === null) {
    return undefined;
  }

  return scope.set.get(name) ?? findVariable(scope.upper, name);
};

/**
 * Airbnb 7.12: 매개변수를 변경 메서드로 바꾸지 못하게 막는다. (errorMessages.push(message))
 * no-param-reassign은 대입과 delete만 보고 메서드 호출은 잡지 않아 직접 만든다.
 * 매개변수를 직접 부른 호출만 보고, 매개변수를 다른 변수에 담아 부른 호출은 잡지 않는다.
 */
const noParamMethodMutation = {
  meta: {
    type: 'problem',
    messages: {
      mutateParam:
        '매개변수 {{name}}를 {{method}}()로 바꾸지 말고 복사본을 만들어 쓰세요. (Airbnb 7.12)',
    },
  },
  create: (context) => ({
    CallExpression: (node) => {
      const { callee } = node;

      if (
        callee.type !== 'MemberExpression' ||
        callee.object.type !== 'Identifier' ||
        !mutatingMethodNames.includes(callee.property.name)
      ) {
        return;
      }

      const { name } = callee.object;
      const variable = findVariable(context.sourceCode.getScope(node), name);

      if (variable?.defs.some((definition) => definition.type === 'Parameter')) {
        context.report({
          node,
          messageId: 'mutateParam',
          data: { name, method: callee.property.name },
        });
      }
    },
  }),
};

// /* eslint-disable */ 같은 지시문 주석. 블록 주석으로만 쓸 수 있다.
const directiveCommentPattern = /^\s*(eslint|global|globals|exported)\b/;

/**
 * Airbnb 18.2: 한 줄 주석을 블록 주석으로 쓰지 못하게 막는다. 주석은 AST 노드가 아니라 선택자로 잡을 수 없어 직접 만든다.
 * JSX 안은 //를 쓸 수 없고 지시문은 블록으로만 쓸 수 있어 제외한다. *로 시작하는 한 줄 JSDoc은 허용한다.
 */
const noSingleLineBlockComment = {
  meta: {
    type: 'suggestion',
    messages: { useLineComment: '한 줄 주석은 /* */ 대신 //를 쓰세요. (Airbnb 18.2)' },
  },
  create: (context) => ({
    Program: () => {
      const { sourceCode } = context;

      sourceCode
        .getAllComments()
        .filter((comment) => comment.type === 'Block')
        .filter((comment) => comment.loc.start.line === comment.loc.end.line)
        .filter((comment) => !comment.value.startsWith('*'))
        .filter((comment) => !directiveCommentPattern.test(comment.value))
        .filter(
          (comment) =>
            !['JSXExpressionContainer', 'JSXEmptyExpression'].includes(
              sourceCode.getNodeByRangeIndex(comment.range[0])?.type ?? '',
            ),
        )
        .forEach((comment) => context.report({ loc: comment.loc, messageId: 'useLineComment' }));
    },
  }),
};

/**
 * Airbnb 18.3: 여러 줄 블록 주석의 안쪽 줄도 * 뒤에 공백을 둔다.
 * spaced-comment는 주석 시작(/*, /**)과 끝만 보고 안쪽 줄은 보지 않아 직접 만든다.
 */
const spacedBlockCommentLine = {
  meta: {
    type: 'layout',
    messages: { missingSpace: "블록 주석 줄의 '*' 뒤에 공백을 두세요. (Airbnb 18.3)" },
  },
  create: (context) => ({
    Program: () => {
      context.sourceCode
        .getAllComments()
        .filter((comment) => comment.type === 'Block')
        .forEach((comment) => {
          comment.value.split('\n').forEach((line, index) => {
            if (index > 0 && /^\s*\*[^\s/*]/.test(line)) {
              context.report({
                loc: { line: comment.loc.start.line + index, column: 0 },
                messageId: 'missingSpace',
              });
            }
          });
        });
    },
  }),
};

// 본문이 { } 블록인 함수. 메서드, getter/setter, 블록 본문 화살표 함수가 해당한다.
const isBlockBodyFunction = (node) =>
  ['FunctionExpression', 'ArrowFunctionExpression'].includes(node?.type) &&
  node.body.type === 'BlockStatement';

/**
 * Airbnb 19.7: 객체·배열에서 블록으로 끝나는 함수 멤버 뒤에는 빈 줄을 둔다.
 * 멤버는 문장이 아니라서 padding-line-between-statements가 보지 않고, 맞는 규칙이 없어 직접 만든다.
 * 다음 멤버 앞에 주석이 있으면 주석 시작 줄을 기준으로 본다.
 */
const blankLineAfterBlockMember = {
  meta: {
    type: 'layout',
    messages: { blankLine: '블록으로 끝나는 멤버 뒤에는 빈 줄을 두세요. (Airbnb 19.7)' },
  },
  create: (context) => {
    const checkMembers = (members) =>
      members.forEach((member, index) => {
        const next = members[index + 1];
        const value = member?.type === 'Property' ? member.value : member;

        if (next === undefined || next === null || !isBlockBodyFunction(value)) {
          return;
        }

        const [firstComment] = context.sourceCode.getCommentsBefore(next);
        const nextStartLine = (firstComment ?? next).loc.start.line;

        if (nextStartLine - member.loc.end.line === 1) {
          context.report({ node: next, messageId: 'blankLine' });
        }
      });

    return {
      ObjectExpression: (node) => checkMembers(node.properties),
      ArrayExpression: (node) => checkMembers(node.elements),
    };
  },
};

// 파일명에서 앞의 _와 첫 . 뒤(.test, .fixture, 확장자)를 뺀 이름. (_sellerItemsHTML.fixture.ts → sellerItemsHTML)
const getBaseFileName = (filePath) => path.basename(filePath).split('.')[0].replace(/^_/, '');

/**
 * export default 뒤의 이름. memo(ProductTableRow)처럼 감싸서 내보내면 첫 인자의 이름을 본다.
 * 이름이 없으면 undefined를 돌려주고, 그 경우는 import/no-anonymous-default-export가 막는다.
 */
const getDefaultExportName = (declaration) => {
  if (declaration.type === 'Identifier') {
    return declaration.name;
  }

  if (declaration.type === 'CallExpression') {
    const [firstArgument] = declaration.arguments;

    return firstArgument?.type === 'Identifier' ? firstArgument.name : undefined;
  }

  return declaration.id?.name;
};

/**
 * 상대 경로 중 svg, css 같은 자산을 뺀 것을 모듈로 본다. 자산은 export 이름이 없어 비교하지 않는다.
 * ./x.fixture처럼 확장자를 생략한 경로도 있어 허용 목록이 아니라 자산 목록으로 거른다.
 */
const isRelativeModulePath = (source) =>
  source.startsWith('.') && !/\.(svg|png|jpe?g|gif|webp|ico|css|json|html)$/.test(source);

/**
 * Airbnb 23.6: default export 이름, 가져오는 쪽의 이름, 파일명을 같게 맞춘다.
 * 23.6을 검사하는 ESLint 규칙이 없어 export하는 쪽과 상대 경로로 가져오는 쪽을 직접 비교한다.
 */
const defaultExportMatchesFilename = {
  meta: {
    type: 'suggestion',
    messages: {
      exportName: 'default export 이름({{name}})을 파일명({{fileName}})과 맞추세요. (Airbnb 23.6)',
      importName: '가져오는 이름({{name}})을 파일명({{fileName}})과 맞추세요. (Airbnb 23.6)',
    },
  },
  create: (context) => ({
    ExportDefaultDeclaration: (node) => {
      const name = getDefaultExportName(node.declaration);
      const fileName = getBaseFileName(context.filename);

      if (name !== undefined && name !== fileName) {
        context.report({ node, messageId: 'exportName', data: { name, fileName } });
      }
    },

    ImportDefaultSpecifier: (node) => {
      const source = node.parent.source.value;
      const fileName = getBaseFileName(source);

      if (isRelativeModulePath(source) && node.local.name !== fileName) {
        context.report({
          node,
          messageId: 'importName',
          data: { fileName, name: node.local.name },
        });
      }
    },
  }),
};

// Airbnb 23.9: 첫 글자만 대문자인 약어(Api, Url) 뒤에 다른 단어가 오거나 이름이 끝나는 표기.
const mixedCaseAcronymPattern = '(Api|Ipc|Url|Uri|Html|Http|Json|Xml|Css|Sql|Dom|Ui)([A-Z0-9_]|$)';

// Airbnb 23.10: 대문자 스네이크(UPPER_KEY)나 대문자만으로 된 이름(FREE).
const upperSnakeCasePattern = '^[A-Z][A-Z0-9]*(_[A-Z0-9]+)+$|^[A-Z]{2,}$';

export default defineConfig([
  pluginSecurity.configs.recommended,

  /**
   * 1. 검사 제외 대상 (무시할 폴더들)
   * 외부 라이브러리(node_modules)나 빌드 결과물(dist, out) 폴더는 소스 코드가 아니므로 감시하지 않습니다.
   */
  {
    ignores: [
      '**/node_modules',
      '**/dist',
      '**/out',
      '**/rateLimitTest',
      '**/coverage',
      '**/config',
      '**/benchmark',
    ],
  },

  /**
   * 2. TypeScript 권장 규칙 적용
   * Electron 툴킷에서 제공하는 타입스크립트용 기본 표준 규칙들을 가져와 적용합니다.
   * 툴킷 설정이 @eslint/js recommended와 browser·node 전역을 모든 파일(.js 포함)에 함께 켜므로 따로 넣지 않는다.
   */
  tseslint.configs.recommended,

  /**
   * 3. React 기본 권장 규칙 적용
   * 리액트 컴포넌트를 올바르게 작성했는지 검사하는 가장 대중적인 규칙들을 켭니다.
   */
  eslintPluginReact.configs.flat.recommended,

  /**
   * 4. React 새 런타임 규칙 적용
   * React 17 버전부터는 파일 상단에 'import React from "react"'를 생략해도 되는데,
   * 이를 에러로 잡지 않고 정상으로 인식하게 해주는 설정입니다.
   */
  eslintPluginReact.configs.flat['jsx-runtime'],

  // 5. React 버전 자동 감지
  {
    settings: {
      react: {
        // 내 프로젝트에 설치된 리액트 버전을 알아서 감지해서 그 버전에 맞는 규칙을 적용하라는 뜻입니다.
        version: 'detect',
      },
    },
  },

  // 6. TypeScript 및 React 전용 세부 플러그인과 규칙(Rules) 설정
  {
    // 대상 지정: .ts 나 .tsx 확장자를 가진 파일들에게 아래 규칙들을 적용합니다.
    files: ['**/*.{ts,tsx}'],

    // 사용할 추가 플러그인들 등록
    plugins: {
      // 리액트 훅(useState, useEffect 등)의 사용 규칙을 검사
      'react-hooks': eslintPluginReactHooks,

      // 맨 처음 배운 '핫 리로딩(HMR)'이 정상 동작하도록 코드를 감시
      'react-refresh': eslintPluginReactRefresh,
    },

    // 상세 규칙 커스텀 (구체적으로 어떻게 잡을 것인가)
    rules: {
      // 리액트 훅의 규칙(예: 루프나 조건문 안에서 훅을 쓰면 안 됨)을 엄격하게 적용합니다.
      ...eslintPluginReactHooks.configs.recommended.rules,

      // Vite 환경에서 리액트 컴포넌트가 정상적으로 핫 리로딩되도록 보장하는 규칙을 적용합니다.
      ...eslintPluginReactRefresh.configs.vite.rules,

      // HTML 문자열을 이스케이프 없이 넣는 dangerouslySetInnerHTML을 막는다. 꼭 필요하면 그 줄에서만 끈다.
      'react/no-danger': 'error',

      // href 등에 javascript: URL을 넣어 스크립트를 실행하지 못하게 막는다.
      'react/jsx-no-script-url': 'error',
    },
  },

  /**
   * 6-1. 테스트 파일은 반환 타입 명시 규칙 제외
   * 테스트 콜백(it/test 등)까지 매번 반환 타입을 적으면 번거로우므로 .test.ts(x) 파일만 예외로 끈다.
   */
  {
    files: ['**/*.test.ts', '**/*.test.tsx'],
    rules: {
      '@typescript-eslint/explicit-function-return-type': 'off',
    },
  },

  /**
   * 7. Prettier와의 충돌 방지 설정 (★마지막에 두는 것이 중요!)
   * 코드 감시관(ESLint)과 코드 정렬원(Prettier)이 서로 싸우지 않도록 만듭니다.
   * Prettier가 정렬해 줄 띄어쓰기나 괄호 관련 문법 규칙들은 ESLint가 간섭하지 않고 눈감아주게 만듭니다.
   */
  eslintConfigPrettier,

  {
    plugins: {
      import: eslintPluginImport,
      '@stylistic': stylistic,
      local: {
        rules: {
          'no-param-method-mutation': noParamMethodMutation,
          'no-single-line-block-comment': noSingleLineBlockComment,
          'spaced-block-comment-line': spacedBlockCommentLine,
          'blank-line-after-block-member': blankLineAfterBlockMember,
          'default-export-matches-filename': defaultExportMatchesFilename,
        },
      },
    },
    settings: {
      /**
       * eslint-plugin-import가 확장자 없는 상대 경로('./x')를 x.ts, x.tsx 파일로 풀게 한다.
       * 없으면 import/extensions가 './x'를 풀지 못해 확장자가 빠졌다고 보고한다.
       * 상대 경로로 import하는 .js 파일이 없어 .js는 넣지 않는다. 패키지 경로는 풀리지 않아도 이름으로 패키지라고 판정한다.
       */
      'import/resolver': { node: { extensions: ['.ts', '.tsx'] } },
    },
    rules: {
      // 툴킷 설정이 warn으로 켜므로, 포맷이 어긋나면 lint와 CI가 실패하도록 error로 올린다.
      'prettier/prettier': 'error',

      // Airbnb 3.1: 객체는 new Object() 대신 리터럴로 만든다. 코어 no-new-object는 deprecated라 대체 규칙을 쓴다.
      'no-object-constructor': 'error',

      /**
       * Airbnb 3.3, 3.4: 메서드와 속성은 단축 문법으로 쓴다.
       * 따옴표가 필요한 키('Content-Type')는 단축할 수 없어 avoidQuotes로 긴 문법을 허용한다.
       */
      'object-shorthand': ['error', 'always', { avoidQuotes: true }],

      // Airbnb 3.8: 얕은 복사는 Object.assign 대신 객체 스프레드를 쓴다.
      'prefer-object-spread': 'error',
      'no-restricted-properties': [
        'error',
        {
          object: 'Object',
          property: 'assign',
          message: 'Airbnb 3.8: 객체 스프레드({ ...obj })를 쓴다.',
        },
      ],

      // Airbnb 4.7: 배열 메서드 콜백은 값을 반환한다. 옵션은 eslint-config-airbnb-base와 같다.
      'array-callback-return': ['error', { allowImplicit: true }],

      /**
       * Airbnb 6.1: 문자열은 작은따옴표로 쓴다. 보간이 없는 템플릿 리터럴도 작은따옴표로 바꾼다.
       * Prettier는 백틱을 바꾸지 않아서 ESLint로 검사한다. 작은따옴표가 든 문자열은 큰따옴표를 허용한다.
       * 코어 quotes는 deprecated라 @stylistic 규칙을 쓴다. eslint-config-prettier가 끄는 규칙이라 그 뒤인 여기에서 켠다.
       */
      '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],

      // Airbnb 6.3: 문자열을 이어 붙일 때는 + 대신 템플릿 리터럴을 쓴다.
      'prefer-template': 'error',

      // Airbnb 6.4: 문자열을 코드로 실행하는 eval()을 쓰지 않는다.
      'no-eval': 'error',

      // Airbnb 7.1: 함수 선언 대신 함수 표현식(화살표 함수 포함)을 쓴다. 선언은 호이스팅돼 정의 전에 호출할 수 있기 때문이다.
      'func-style': ['error', 'expression'],

      /**
       * Airbnb 7.1: 함수 표현식에는 이름을 붙인다. 화살표 함수는 검사하지 않는다.
       * eslint-config-airbnb-base는 'warn'이지만 다른 규칙과 같이 'error'로 둔다.
       */
      'func-names': 'error',

      // Airbnb 7.3: 반복문 안에서 바깥 변수를 참조하는 함수를 만들지 않는다.
      'no-loop-func': 'error',

      // Airbnb 7.9: 기본값이 있는 매개변수는 맨 뒤에 둔다. TS 선택 매개변수(a?: T)도 함께 보는 typescript-eslint 규칙을 쓴다.
      '@typescript-eslint/default-param-last': 'error',

      // Airbnb 7.10: 문자열로 함수를 만드는 new Function()을 쓰지 않는다.
      'no-new-func': 'error',

      /**
       * Airbnb 7.12, 7.13: 매개변수를 다시 할당하거나 속성을 바꾸지 않는다. props는 eslint-config-airbnb-base와 같다.
       * airbnb-base의 예외 이름 목록(ignorePropertyModificationsFor: acc, req 등)은 이 프로젝트에서 쓰지 않아 뺐다.
       * arr.push()처럼 메서드로 바꾸는 것은 이 규칙이 잡지 않아 local/no-param-method-mutation이 맡는다.
       */
      'no-param-reassign': ['error', { props: true }],

      // Airbnb 7.12: 매개변수를 push, splice, set 같은 변경 메서드로 바꾸지 않는다.
      'local/no-param-method-mutation': 'error',

      /**
       * Airbnb 8.1: 익명 콜백은 화살표 함수로 쓴다. 옵션은 eslint-config-airbnb-base와 같다.
       * eslint-config-prettier가 prettier/prettier와 함께 쓰면 --fix가 충돌할 수 있다고 끄는 규칙이라 그 뒤인 여기에서 켠다.
       */
      'prefer-arrow-callback': ['error', { allowNamedFunctions: false, allowUnboundThis: true }],

      /**
       * Airbnb 8.2: 값을 반환하기만 하는 화살표 함수는 중괄호와 return을 생략한다. 옵션은 eslint-config-airbnb-base와 같다.
       * eslint-config-prettier가 prettier/prettier와 함께 쓰면 --fix가 충돌할 수 있다고 끄는 규칙이라 그 뒤인 여기에서 켠다.
       */
      'arrow-body-style': ['error', 'as-needed', { requireReturnForObjectLiteral: false }],

      // Airbnb 8.2: 화살표 함수가 대입을 암묵적으로 반환하지 않게 한다. Prettier가 괄호를 씌우므로 always로 켠다.
      'no-return-assign': ['error', 'always'],

      // Airbnb 9.5: 빈 생성자나 부모에게 그대로 넘기기만 하는 생성자를 두지 않는다. TS 매개변수 프로퍼티를 아는 규칙을 쓴다.
      '@typescript-eslint/no-useless-constructor': 'error',

      /**
       * Airbnb 9.7: this를 쓰지 않는 메서드는 static이나 함수로 뺀다.
       * 외부 API를 흉내 낸 메서드처럼 바꿀 수 없으면 그 줄에서만 끄고 이유를 적는다.
       */
      '@typescript-eslint/class-methods-use-this': 'error',

      // Airbnb 10.1: require, module.exports 대신 import/export를 쓴다.
      'import/no-commonjs': 'error',

      // Airbnb 10.2: import * as x 같은 와일드카드 import를 쓰지 않는다.
      'import/no-namespace': 'error',

      /**
       * Airbnb 10.4: 같은 경로는 한 번만 import한다. README가 연결한 no-duplicate-imports 대신
       * eslint-config-airbnb-base가 켜는 이 규칙을 쓴다. 경로를 풀어서 비교하고 import type은 따로 센다.
       */
      'import/no-duplicates': 'error',

      // Airbnb 10.5: let처럼 바뀔 수 있는 바인딩은 export하지 않는다.
      'import/no-mutable-exports': 'error',

      // Airbnb 10.7: import는 다른 문장보다 위에 둔다.
      'import/first': 'error',

      // Airbnb 10.9: import 경로에 webpack 로더 문법(style!css!...)을 쓰지 않는다.
      'import/no-webpack-loader-syntax': 'error',

      /**
       * Airbnb 10.10: 상대 경로 import에 .ts, .tsx 확장자를 쓰지 않는다.
       * 패키지 import와 .json, .png?asset 같은 자산은 검사하지 않는다.
       * airbnb-base의 js, mjs, jsx: 'never'는 넣지 않는다. 리졸버가 .ts, .tsx만 찾아 './x.js'를 풀지 못하므로
       * 이 규칙으로는 .js를 잡을 수 없고, no-restricted-syntax 선택자가 대신 막는다.
       */
      'import/extensions': ['error', 'ignorePackages', { ts: 'never', tsx: 'never' }],

      // Airbnb 12.1: 속성 이름이 정해져 있으면 obj['key'] 대신 점 표기법을 쓴다. 옵션은 eslint-config-airbnb-base와 같다.
      'dot-notation': ['error', { allowKeywords: true }],

      // Airbnb 12.3: 거듭제곱은 Math.pow 대신 ** 연산자를 쓴다.
      'prefer-exponentiation-operator': 'error',

      // Airbnb 13.2: 변수마다 const나 let을 따로 쓴다. (const a = 1, b = 2 금지)
      'one-var': ['error', 'never'],

      // Airbnb 13.5: a = b = c처럼 대입을 이어 쓰지 않는다.
      'no-multi-assign': 'error',

      // Airbnb 13.6: ++, -- 대신 += 1, -= 1을 쓴다. 세미콜론 자동 삽입에 따라 결과가 달라질 수 있기 때문이다.
      'no-plusplus': 'error',

      /**
       * Airbnb 13.8: 안 쓰는 변수를 두지 않는다. 나머지(...rest)로 키를 빼는 구조 분해의 형제 변수는 허용한다.
       * typescript-eslint recommended가 켠 규칙에 airbnb-base의 ignoreRestSiblings만 더한다.
       */
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],

      /**
       * Airbnb 14.5: 변수, 클래스, 함수는 정의한 뒤에 쓴다.
       * 진입 함수를 보조 함수보다 위에 두려고 airbnb-base와 달리 variables를 끈다. 함수 안에서 아래쪽 const를
       * 쓰는 것만 허용되고, 같은 스코프에서 정의 전에 바로 쓰는 것은 계속 에러다.
       * TS 타입·enum을 구분하는 typescript-eslint 규칙을 쓴다. 코어 규칙과 함께 켜지 않는다.
       */
      '@typescript-eslint/no-use-before-define': [
        'error',
        { functions: true, classes: true, variables: false },
      ],

      /**
       * Airbnb 15.1: ==, != 대신 ===, !==를 쓴다. 옵션은 eslint-config-airbnb-base와 같다.
       * null 비교는 undefined까지 함께 거르는 == null을 허용한다.
       */
      eqeqeq: ['error', 'always', { null: 'ignore' }],

      // Airbnb 15.6: 삼항 연산자를 중첩하지 않는다.
      'no-nested-ternary': 'error',

      /**
       * Airbnb 15.7: x ? true : false처럼 필요 없는 삼항을 쓰지 않는다.
       * x ? x : y도 x || y로 쓰도록 airbnb-base처럼 defaultAssignment를 끈다.
       */
      'no-unneeded-ternary': ['error', { defaultAssignment: false }],

      /**
       * Airbnb 16.1: 본문이 두 줄로 나뉘면 중괄호로 감싼다. 한 줄 if (test) return false;는 허용한다.
       * eslint-config-prettier가 끄는 규칙이라 그 뒤인 여기에서 켠다. 100자를 넘는 한 줄 if는
       * Prettier가 중괄호 없이 두 줄로 나누는데, multi-line이 이 경우를 잡아 중괄호를 넣게 한다.
       */
      curly: ['error', 'multi-line'],

      // Airbnb 16.3: if 블록이 return으로 끝나면 else를 쓰지 않는다. else if도 airbnb-base처럼 막는다.
      'no-else-return': ['error', { allowElseIf: false }],

      // Airbnb 17.2: &&, ||, 삼항을 if 대신 쓰지 않는다. 툴킷이 허용한 두 옵션을 끈다.
      '@typescript-eslint/no-unused-expressions': [
        'error',
        { allowShortCircuit: false, allowTernary: false, allowTaggedTemplates: true },
      ],

      /**
       * Airbnb 18.1: 여러 줄 주석은 줄마다 *를 붙인 블록 주석으로 쓴다. 이어 쓴 //와 * 없는 블록 주석을 잡는다.
       * eslint-disable-next-line 같은 지시문은 다음 줄에만 걸려 //로 써야 하므로 묶음에서 빼고 센다.
       * 코어 규칙은 deprecated라 @stylistic 규칙을 쓴다.
       */
      '@stylistic/multiline-comment-style': ['error', 'starred-block'],

      // Airbnb 18.2: 한 줄 주석은 //로 쓴다.
      'local/no-single-line-block-comment': 'error',

      // Airbnb 18.2: 주석은 줄 끝에 붙이지 않고 대상 위 줄에 둔다.
      'no-inline-comments': 'error',

      /**
       * Airbnb 18.2: 주석 앞에는 빈 줄을 둔다. 블록, 객체, 배열, 클래스의 첫 줄이면 빈 줄 없이 쓸 수 있다.
       * 코어 규칙은 interface, type, enum 본문 첫 줄을 블록 시작으로 보지 않아 @stylistic 규칙을 쓴다.
       * eslint-disable 같은 지시문 주석은 기본 무시 패턴(applyDefaultIgnorePatterns)으로 빠진다.
       */
      '@stylistic/lines-around-comment': [
        'error',
        {
          beforeLineComment: true,
          beforeBlockComment: true,
          allowBlockStart: true,
          allowObjectStart: true,
          allowArrayStart: true,
          allowClassStart: true,
          allowInterfaceStart: true,
          allowTypeStart: true,
          allowEnumStart: true,
          allowModuleStart: true,
        },
      ],

      /**
       * Airbnb 18.3: 주석 기호(//, /*) 뒤에는 공백을 둔다. 코어 규칙은 deprecated라 @stylistic 규칙을 쓴다.
       * /// <reference>는 이 규칙이 따로 건너뛰어 airbnb-base의 markers 옵션은 넣지 않는다.
       */
      '@stylistic/spaced-comment': ['error', 'always'],

      // Airbnb 18.3: 여러 줄 블록 주석의 안쪽 줄도 * 뒤에 공백을 둔다.
      'local/spaced-block-comment-line': 'error',

      /**
       * Airbnb 19.7: 블록 뒤에는 빈 줄을 두고 다음 문장을 쓴다. airbnb-base는 이 규칙을 꺼 두어 README 예시에 맞춰 직접 켠다.
       * README의 const obj = { ... } 예시를 잡으려고 여러 줄 const/let도 넣는다. 줄바꿈된 함수 호출로 끝나는 const도 함께 잡힌다.
       * 객체·배열의 메서드 멤버 사이 빈 줄은 문장이 아니라서 이 규칙이 보지 않아 아래 local 규칙이 맡는다.
       */
      '@stylistic/padding-line-between-statements': [
        'error',
        {
          blankLine: 'always',
          prev: ['block-like', 'multiline-const', 'multiline-let'],
          next: '*',
        },
      ],

      // Airbnb 19.7: 객체·배열의 블록 함수 멤버 뒤 빈 줄. 위 규칙이 보지 않는 멤버 사이를 맡는다.
      'local/blank-line-after-block-member': 'error',

      /**
       * Airbnb 19.13: 한 줄은 100자를 넘기지 않는다. 옵션은 eslint-config-airbnb-base와 같다.
       * 긴 문자열·URL은 쪼개지 않으므로 제외하고, 주석은 검사한다. Prettier printWidth(100)와 맞춘다.
       * 코어 max-len은 deprecated라 @stylistic 규칙을 쓴다. eslint-config-prettier가 끄는 규칙이라 그 뒤인 여기에서 켠다.
       */
      '@stylistic/max-len': [
        'error',
        {
          code: 100,
          tabWidth: 2,
          ignoreUrls: true,
          ignoreComments: false,
          ignoreRegExpLiterals: true,
          ignoreStrings: true,
          ignoreTemplateLiterals: true,
        },
      ],

      /**
       * Airbnb 19.19: 줄 끝에 공백을 남기지 않는다. 옵션은 eslint-config-airbnb-base와 같다.
       * Prettier는 블록 주석 안의 줄 끝 공백을 지우지 않아 ESLint로 검사한다.
       * 코어 규칙은 deprecated라 @stylistic 규칙을 쓴다. eslint-config-prettier가 끄는 규칙이라 그 뒤인 여기에서 켠다.
       */
      '@stylistic/no-trailing-spaces': ['error', { skipBlankLines: false, ignoreComments: false }],

      // Airbnb 22.2: new String(x)은 원시 문자열이 아니라 객체를 만든다.
      'no-new-wrappers': 'error',

      /**
       * Airbnb 22.2·22.3: x + ''·+x처럼 변환 의도가 드러나지 않는 변환을 막고 String(x)·Number(x)를 쓴다.
       * 불리언 변환(!!x)은 22.6이 best로 권하고, 템플릿 리터럴은 22.2 범위가 아니라서 끈다.
       */
      'no-implicit-coercion': [
        'error',
        { boolean: false, number: true, string: true, disallowTemplateShorthand: false },
      ],

      // Airbnb 22.3: parseInt에는 진법(radix)을 함께 넘긴다.
      radix: 'error',

      /**
       * Airbnb 22.4: 비트 연산을 쓰지 않는다. README는 성능 때문에 쓸 때 이유 주석을 요구하므로,
       * 꼭 필요하면 그 줄에서만 끄고 이유를 적는다.
       */
      'no-bitwise': 'error',

      /**
       * Airbnb 23.1: 한 글자 이름 대신 무엇을 담는지 드러나는 이름을 쓴다.
       * 안 쓰는 매개변수 자리를 표시하는 _와, Electron Rectangle의 x·y처럼 외부가 정한 속성 이름은 허용한다.
       */
      'id-length': ['error', { min: 2, properties: 'never', exceptions: ['_'] }],

      /**
       * Airbnb 23.2: 객체, 함수, 인스턴스 이름은 camelCase로 쓴다.
       * client_id처럼 외부 API가 정한 속성 이름은 airbnb-base처럼 검사하지 않는다(properties: 'never').
       * @googleapis/sheets가 정한 타입 이름 sheets_v4는 바꿀 수 없어 허용한다.
       */
      camelcase: ['error', { properties: 'never', allow: ['^sheets_v4$'] }],

      /**
       * Airbnb 23.3: new로 부르는 생성자는 PascalCase로 쓴다.
       * StealthPlugin()처럼 라이브러리가 PascalCase로 정한 함수를 new 없이 부르는 것은 airbnb-base처럼 허용한다.
       */
      'new-cap': ['error', { capIsNew: false }],

      /**
       * Airbnb 23.4: 이름 앞뒤에 _를 붙이지 않는다. README가 메서드도 함께 말해 airbnb-base처럼 메서드 이름까지 검사한다.
       * 이름이 _ 하나뿐인 안 쓰는 매개변수 자리는 이 규칙이 검사하지 않는다.
       */
      'no-underscore-dangle': ['error', { enforceInMethodNames: true }],

      /**
       * Airbnb 29.1, 29.2: 전역 isNaN, isFinite는 인자를 숫자로 바꾼 뒤 검사하므로
       * Number.isNaN, Number.isFinite를 쓴다.
       * airbnb-base가 함께 넣는 confusing-browser-globals 목록은 README 항목이 아니라 넣지 않는다.
       */
      'no-restricted-globals': [
        'error',
        { name: 'isNaN', message: 'isNaN 대신 Number.isNaN을 쓰세요. (Airbnb 29.1)' },
        { name: 'isFinite', message: 'isFinite 대신 Number.isFinite를 쓰세요. (Airbnb 29.2)' },
      ],

      /**
       * 해당 ESLint 규칙이 없는 Airbnb 항목을 선택자로 막는다.
       * 같은 규칙을 다른 블록에서 다시 쓰면 옵션 배열이 통째로 바뀌므로, 선택자를 더할 때는 이 배열에 추가한다.
       */
      'no-restricted-syntax': [
        'error',
        {
          /**
           * Airbnb 3.5: 단축 속성은 객체 맨 앞에 모은다. 일반 속성(메서드 포함) 뒤에 온 단축 속성을 잡는다.
           * 스프레드는 속성이 아니라서 { ...x, a, b: 1 }처럼 스프레드 뒤에 모은 것은 통과한다.
           */
          selector: 'ObjectExpression > Property[shorthand=false] ~ Property[shorthand=true]',
          message: '단축 속성은 객체 맨 앞에 모으세요. (Airbnb 3.5)',
        },
        {
          /**
           * Airbnb 4.2: 배열에 항목을 더할 때 arr[arr.length] = x 대신 push를 쓴다.
           * esquery는 두 노드의 이름이 같은지 비교할 수 없어 인덱스가 .length인 대입을 모두 잡는다.
           */
          selector:
            "AssignmentExpression > MemberExpression.left[computed=true][property.property.name='length']",
          message: 'arr[arr.length] = x 대신 push를 쓰세요. (Airbnb 4.2)',
        },
        {
          // Airbnb 4.6: [...x].map은 중간 배열을 한 번 더 만들므로 Array.from(iterable, fn)을 쓴다.
          selector:
            "CallExpression[callee.property.name='map'][callee.object.type='ArrayExpression'][callee.object.elements.length=1][callee.object.elements.0.type='SpreadElement']",
          message: '[...iterable].map(fn) 대신 Array.from(iterable, fn)을 사용하세요. (Airbnb 4.6)',
        },
        {
          // Airbnb 4.6: Array.from(x).map도 같은 이유로 Array.from(iterable, fn)을 쓴다.
          selector:
            "CallExpression[callee.property.name='map'][callee.object.callee.object.name='Array'][callee.object.callee.property.name='from'][callee.object.arguments.length=1]",
          message:
            'Array.from(iterable).map(fn) 대신 Array.from(iterable, fn)을 사용하세요. (Airbnb 4.6)',
        },
        {
          // Airbnb 7.8: 매개변수 기본값에서 b++나 b = 1처럼 바깥 변수를 바꾸지 않는다.
          selector:
            'AssignmentPattern > UpdateExpression, AssignmentPattern > AssignmentExpression',
          message: '매개변수 기본값에서 값을 바꾸지 마세요. (Airbnb 7.8)',
        },
        {
          // Airbnb 9.1: prototype에 직접 대입하지 않고 class를 쓴다. (Foo.prototype.bar = ...)
          selector:
            "AssignmentExpression > MemberExpression.left[object.property.name='prototype'], AssignmentExpression > MemberExpression.left[property.name='prototype']",
          message: 'prototype을 직접 바꾸지 말고 class를 쓰세요. (Airbnb 9.1)',
        },
        {
          // Airbnb 9.2: inherits()로 상속하지 않고 extends를 쓴다.
          selector:
            "CallExpression[callee.name='inherits'], CallExpression[callee.property.name='inherits']",
          message: 'inherits() 대신 extends를 쓰세요. (Airbnb 9.2)',
        },
        {
          // Airbnb 10.3: import한 것을 export ... from으로 바로 내보내지 않고, import한 뒤 따로 export한다.
          selector: 'ExportNamedDeclaration[source], ExportAllDeclaration',
          message: 'export ... from 대신 import한 뒤 export하세요. (Airbnb 10.3)',
        },
        {
          // Airbnb 11.1: for-in은 프로토타입 체인까지 돌므로 Object.keys/values/entries로 배열을 만들어 고차 함수로 돈다.
          selector: 'ForInStatement',
          message: 'for-in 대신 Object.keys/values/entries와 고차 함수를 사용하세요. (Airbnb 11.1)',
        },
        {
          /**
           * Airbnb 11.1: for-of 대신 고차 함수를 쓴다. for await...of도 같은 노드라 함께 잡힌다.
           * 순서대로 await하거나 break해야 하는 루프는 그 줄에서만 끄고 이유를 적는다.
           */
          selector: 'ForOfStatement',
          message: 'for-of 대신 map, filter, reduce 같은 고차 함수를 사용하세요. (Airbnb 11.1)',
        },
        {
          // Airbnb 11.1: README 예시의 인덱스 for도 막는다. airbnb-base에는 없는 선택자다.
          selector: 'ForStatement',
          message: '인덱스 for 대신 map, filter, reduce 같은 고차 함수를 사용하세요. (Airbnb 11.1)',
        },
        {
          // Airbnb 11.2: 제너레이터(function*)는 쓰지 않는다. async function*도 같은 노드라 함께 잡힌다.
          selector: 'FunctionDeclaration[generator=true], FunctionExpression[generator=true]',
          message: '제너레이터 대신 배열과 고차 함수를 사용하세요. (Airbnb 11.2)',
        },
        {
          /**
           * Airbnb 22.2: 인자 없는 toString()은 문자열을 보장하지 않으므로 String()을 쓴다.
           * 타입을 볼 수 없어 대상과 상관없이 잡는다. Buffer 디코딩은 toString('utf-8')처럼 인코딩을 적는다.
           */
          selector: "CallExpression[callee.property.name='toString'][arguments.length=0]",
          message: 'toString() 대신 String()을 쓰세요. (Airbnb 22.2)',
        },
        {
          /**
           * Airbnb 24.2: getter/setter는 값을 읽고 쓰는 것처럼 보여 부수 효과가 드러나지 않는다.
           * 객체 리터럴(Property)과 클래스(MethodDefinition)의 get/set을 모두 잡는다.
           */
          selector:
            "Property[kind='get'], Property[kind='set'], MethodDefinition[kind='get'], MethodDefinition[kind='set']",
          message: 'getter/setter 대신 getVal()/setVal() 함수를 쓰세요. (Airbnb 24.2)',
        },
        {
          /**
           * Airbnb 10.10: 상대 경로의 .js 확장자를 막는다. import/extensions가 풀지 못하는 경로를 대신 잡는다.
           * import/export 문, 동적 import(), vi.mock·vi.importActual 같은 vi 호출의 경로를 본다.
           * esquery 정규식에는 /를 쓸 수 없어 "점으로 시작하고 .js로 끝나는 경로"로 상대 경로를 가린다.
           */
          selector: [
            'ImportDeclaration',
            'ExportNamedDeclaration',
            'ExportAllDeclaration',
            'ImportExpression',
          ]
            .map((type) => `${type}[source.value=/^\\..*\\.js$/]`)
            .concat("CallExpression[callee.object.name='vi'][arguments.0.value=/^\\..*\\.js$/]")
            .join(', '),
          message: '상대 경로 import에 .js 확장자를 쓰지 마세요. (Airbnb 10.10)',
        },
      ],
    },
  },

  /**
   * default export 이름 규칙. 설정 파일(eslint.config.js 등)은 도구가 이름 없는 default export를 요구하므로 src만 검사한다.
   */
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      // Airbnb 10.6: export가 하나뿐인 파일은 default export를 쓴다. 타입을 export하는 파일은 규칙이 검사하지 않는다.
      'import/prefer-default-export': 'error',

      // Airbnb 23.6: 이름 없는 default export는 파일명과 비교할 수 없으므로 막는다. memo(X) 같은 호출은 기본값대로 허용한다.
      'import/no-anonymous-default-export': 'error',

      // Airbnb 23.6: default export 이름과 상대 경로로 가져오는 이름을 파일명과 맞춘다.
      'local/default-export-matches-filename': 'error',
    },
  },

  /**
   * 타입 정보가 필요한 규칙. projectService가 파일마다 가장 가까운 tsconfig를 찾아 타입을 계산한다.
   * 어떤 tsconfig에도 포함되지 않은 TS 파일은 lint가 실패하므로, 새 폴더나 설정 파일을 만들면 tsconfig include에 넣는다.
   */
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      /**
       * Airbnb 5.1, 5.2: 객체 속성과 배열 항목을 꺼내 선언할 때는 구조 분해를 쓴다.
       * eslint-config-airbnb-base는 선언의 배열 인덱스(const first = arr[0])를 검사하지 않지만,
       * README 5.2가 이 형태를 막아 VariableDeclarator.array를 켠다. 대입문은 airbnb-base 옵션과 같다.
       * 타입 정보가 필요한 typescript-eslint 규칙이라 이 블록에 둔다. 그래서 .js 설정 파일은 검사하지 않는다.
       */
      '@typescript-eslint/prefer-destructuring': [
        'error',
        {
          VariableDeclarator: { array: true, object: true },
          AssignmentExpression: { array: true, object: false },
        },
      ],

      /**
       * Airbnb 15.3: 불리언만 짧게 쓰고 문자열과 숫자는 명시적으로 비교한다. (if (name) → if (name !== ''))
       * 객체는 null이 아니면 항상 참이라 짧게 써도 헷갈리지 않아 허용한다. boolean | undefined도 불리언 단축으로 본다.
       */
      '@typescript-eslint/strict-boolean-expressions': [
        'error',
        {
          allowString: false,
          allowNumber: false,
          allowNullableObject: true,
          allowNullableBoolean: true,
        },
      ],

      // Airbnb 15.3: 불리언을 true·false와 비교하지 않고 그대로 쓴다. (isValid === true → isValid)
      '@typescript-eslint/no-unnecessary-boolean-literal-compare': 'error',

      /**
       * 이름 규칙. 한 이름에는 가장 구체적인 선택자 하나만 적용되므로,
       * 23.10 선택자에도 23.9 정규식을 함께 넣어 약어 검사가 빠지지 않게 한다.
       */
      '@typescript-eslint/naming-convention': [
        'error',
        {
          /**
           * Airbnb 23.9: 약어는 전부 대문자(catalogURL)나 전부 소문자(htmlText)로 쓴다. Api처럼 섞인 표기를 막는다.
           * 목록에 있는 약어 뒤에 대문자·숫자·_가 오거나 이름이 끝날 때만 잡는다. Domain, Uint8Array는 통과한다.
           * 복수형(catalogUrls), 소문자로 붙여 쓴 약어(exposeapi), 목록에 없는 약어는 점검 세션에서 판단한다.
           * Id는 약어로 보지 않는다(naverId). import한 외부 이름(IpcMainInvokeEvent)은 선언이 아니라 검사하지 않는다.
           */
          selector: ['variableLike', 'typeLike', 'memberLike'],
          format: null,
          custom: { regex: mixedCaseAcronymPattern, match: false },
        },
        {
          // Airbnb 23.10: 대문자 이름은 export하는 상수에만 쓴다. export하지 않는 최상위 const는 대문자로 쓰지 않는다.
          selector: 'variable',
          modifiers: ['const', 'global'],
          format: null,
          custom: { regex: `${upperSnakeCasePattern}|${mixedCaseAcronymPattern}`, match: false },
        },
        {
          // export하는 최상위 const(default export 포함)는 대문자를 허용하고 23.9 검사만 한다.
          selector: 'variable',
          modifiers: ['const', 'global', 'exported'],
          format: null,
          custom: { regex: mixedCaseAcronymPattern, match: false },
        },
        {
          /**
           * Airbnb 23.10: export한 객체도 대문자는 맨 위 이름에만 쓰고 하위 키는 camelCase로 쓴다.
           * (ERROR_MESSAGE.unknownError)
           * client_id, 'Content-Type'처럼 외부 API가 정한 키는 대문자 스네이크가 아니라 통과한다.
           */
          selector: 'objectLiteralProperty',
          format: null,
          custom: { regex: `${upperSnakeCasePattern}|${mixedCaseAcronymPattern}`, match: false },
        },
        {
          /**
           * Airbnb 24.3: 불리언 변수·매개변수·타입 속성은 is/has로 시작한다.
           * styled-components transient prop은 $is/$has를 쓴다.
           * 외부 API가 정한 객체 키(headless, openAtLogin)는 바꿀 수 없어 객체 리터럴은 검사하지 않는다.
           * 불리언을 반환하는 함수 이름은 타입으로 검사할 수 없어 점검 세션에서 판단한다.
           * 이 선택자가 더 구체적이라 23.9 정규식을 함께 넣는다.
           */
          selector: ['variable', 'parameter', 'typeProperty'],
          types: ['boolean'],
          format: null,
          prefix: ['is', 'has', '$is', '$has'],
          custom: { regex: mixedCaseAcronymPattern, match: false },
        },
      ],
    },
  },
]);
