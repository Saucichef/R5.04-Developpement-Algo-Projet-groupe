module.exports = {
  root: true,

  env: {
    browser: true,
    node: true,
    jest: true,
    es2022: true
  },

  parser: '@typescript-eslint/parser',

  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true
    }
  },

  plugins: ['react', 'react-hooks', 'jsx-a11y', 'perfectionist'],

  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'plugin:jsx-a11y/recommended',
    'prettier'
  ],

  settings: {
    react: {
      version: 'detect'
    }
  },

  ignorePatterns: ['node_modules/', 'build/', 'coverage/', 'dist/'],

  rules: {
    'no-console': 'off',
    'no-undef': 'off',
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',

    'react/jsx-filename-extension': ['warn', { extensions: ['.jsx', '.tsx'] }],

    'react/function-component-definition': 'off',

    'jsx-a11y/no-static-element-interactions': 'off',
    'jsx-a11y/click-events-have-key-events': 'off',

    'perfectionist/sort-imports': 'warn',
    'perfectionist/sort-objects': 'warn'
  }
};
