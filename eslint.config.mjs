import tseslint from '@typescript-eslint/eslint-plugin';
import tsparser from '@typescript-eslint/parser';

export default [
	{
		files: ['**/*.ts'],
		languageOptions: {
			parser: tsparser,
			parserOptions: {
				ecmaVersion: 'latest',
				sourceType: 'module',
				project: './tsconfig.json'
			}
		},
		plugins: {
			'@typescript-eslint': tseslint
		},
		rules: {
			// ============================================
			// TypeScript Specific Rules (Comprehensive)
			// ============================================
			'@typescript-eslint/adjacent-overload-signatures': 'error',
			'@typescript-eslint/array-type': ['error', { default: 'array-simple' }],
			'@typescript-eslint/await-thenable': 'error',
			'@typescript-eslint/ban-ts-comment': 'error',
			'@typescript-eslint/ban-tslint-comment': 'error',
			'@typescript-eslint/class-literal-property-style': ['error', 'getters'],
			'@typescript-eslint/consistent-generic-constructors': ['error', 'constructor'],
			'@typescript-eslint/consistent-indexed-object-style': ['error', 'record'],
			'@typescript-eslint/consistent-type-assertions': ['error', {
				assertionStyle: 'as',
				objectLiteralTypeAssertions: 'never'
			}],
			'@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
			'@typescript-eslint/consistent-type-exports': 'off',
			'@typescript-eslint/consistent-type-imports': 'off',
			'@typescript-eslint/default-param-last': 'error',
			'@typescript-eslint/dot-notation': 'error',
			'@typescript-eslint/explicit-function-return-type': 'off',
			'@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
			'@typescript-eslint/explicit-module-boundary-types': 'off',
			'@typescript-eslint/method-signature-style': ['error', 'property'],
			'@typescript-eslint/no-array-constructor': 'error',
			'@typescript-eslint/no-base-to-string': 'error',
			'@typescript-eslint/no-confusing-non-null-assertion': 'error',
			'@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
			'@typescript-eslint/no-duplicate-enum-values': 'error',
			'@typescript-eslint/no-duplicate-type-constituents': 'error',
			'@typescript-eslint/no-dynamic-delete': 'error',
			'@typescript-eslint/no-empty-function': 'error',
			'@typescript-eslint/no-empty-interface': 'error',
			'@typescript-eslint/no-explicit-any': 'off',
			'@typescript-eslint/no-extra-non-null-assertion': 'error',
			'@typescript-eslint/no-extraneous-class': 'error',
			'@typescript-eslint/no-floating-promises': 'off',
			'@typescript-eslint/no-for-in-array': 'error',
			'@typescript-eslint/no-implied-eval': 'error',
			'@typescript-eslint/no-import-type-side-effects': 'error',
			'@typescript-eslint/no-inferrable-types': 'error',
			'@typescript-eslint/no-invalid-void-type': 'error',
			'@typescript-eslint/no-loop-func': 'error',
			'@typescript-eslint/no-loss-of-precision': 'error',
			'@typescript-eslint/no-meaningless-void-operator': 'error',
			'@typescript-eslint/no-misused-new': 'error',
			'@typescript-eslint/no-misused-promises': 'off',
			'@typescript-eslint/no-namespace': 'error',
			'@typescript-eslint/no-non-null-asserted-nullish-coalescing': 'error',
			'@typescript-eslint/no-non-null-asserted-optional-chain': 'error',
			'@typescript-eslint/no-non-null-assertion': 'error',
			'@typescript-eslint/no-redundant-type-constituents': 'error',
			'@typescript-eslint/no-require-imports': 'error',
			'@typescript-eslint/no-this-alias': 'error',
			'@typescript-eslint/no-unnecessary-type-assertion': 'error',
			'@typescript-eslint/no-unnecessary-type-constraint': 'error',
			'@typescript-eslint/no-unsafe-argument': 'off',
			'@typescript-eslint/no-unsafe-assignment': 'off',
			'@typescript-eslint/no-unsafe-call': 'off',
			'@typescript-eslint/no-unsafe-declaration-merging': 'error',
			'@typescript-eslint/no-unsafe-enum-comparison': 'error',
			'@typescript-eslint/no-unsafe-member-access': 'off',
			'@typescript-eslint/no-unsafe-return': 'off',
			'@typescript-eslint/no-useless-constructor': 'error',
			'@typescript-eslint/no-useless-empty-export': 'error',
			'@typescript-eslint/non-nullable-type-assertion-style': 'error',
			'@typescript-eslint/prefer-as-const': 'error',
			'@typescript-eslint/prefer-for-of': 'error',
			'@typescript-eslint/prefer-function-type': 'error',
			'@typescript-eslint/prefer-includes': 'error',
			'@typescript-eslint/prefer-literal-enum-member': 'error',
			'@typescript-eslint/prefer-namespace-keyword': 'error',
			'@typescript-eslint/prefer-nullish-coalescing': 'off',
			'@typescript-eslint/prefer-optional-chain': 'error',
			'@typescript-eslint/prefer-readonly': 'error',
			'@typescript-eslint/prefer-reduce-type-parameter': 'error',
			'@typescript-eslint/prefer-regexp-exec': 'error',
			'@typescript-eslint/prefer-return-this-type': 'error',
			'@typescript-eslint/prefer-string-starts-ends-with': 'error',
			'@typescript-eslint/promise-function-async': 'error',
			'@typescript-eslint/require-array-sort-compare': ['error', { ignoreStringArrays: true }],
			'@typescript-eslint/restrict-plus-operands': 'error',
			'@typescript-eslint/return-await': ['error', 'always'],
			'@typescript-eslint/space-before-function-paren': 'off',
			'@typescript-eslint/strict-boolean-expressions': 'off',
			'@typescript-eslint/triple-slash-reference': 'error',
			'@typescript-eslint/unbound-method': 'error',
			'@typescript-eslint/unified-signatures': 'error',
			'@typescript-eslint/naming-convention': [
				'error',
				{
					selector: 'variable',
					format: ['camelCase', 'snake_case', 'UPPER_CASE', 'PascalCase']
				}
			],

			// ============================================
			// ESLint Core Rules - Best Practices
			// ============================================
			'accessor-pairs': 'error',
			'array-callback-return': 'error',
			'block-scoped-var': 'error',
			'complexity': ['error', 15],
			'consistent-return': 'error',
			'curly': ['error', 'all'],
			'default-case': 'error',
			'default-case-last': 'error',
			'dot-notation': 'off', // Using @typescript-eslint/dot-notation
			'eqeqeq': ['error', 'always', { null: 'ignore' }],
			'grouped-accessor-pairs': ['error', 'getBeforeSet'],
			'guard-for-in': 'error',
			'max-classes-per-file': ['error', 1],
			'no-alert': 'error',
			'no-array-constructor': 'off', // Using @typescript-eslint/no-array-constructor
			'no-caller': 'error',
			'no-case-declarations': 'error',
			'no-constructor-return': 'error',
			'no-div-regex': 'error',
			'no-else-return': ['error', { allowElseIf: false }],
			'no-empty-function': 'off', // Using @typescript-eslint/no-empty-function
			'no-empty-static-block': 'error',
			'no-eq-null': 'off', // Handled by eqeqeq
			'no-eval': 'error',
			'no-extend-native': 'error',
			'no-extra-bind': 'error',
			'no-extra-label': 'error',
			'no-floating-decimal': 'error',
			'no-implicit-coercion': 'error',
			'no-implicit-globals': 'error',
			'no-implied-eval': 'off', // Using @typescript-eslint/no-implied-eval
			'no-invalid-this': 'off',
			'no-iterator': 'error',
			'no-label-var': 'error',
			'no-labels': 'error',
			'no-lone-blocks': 'error',
			'no-lonely-if': 'error',
			'no-loop-func': 'off', // Using @typescript-eslint/no-loop-func
			'no-loss-of-precision': 'off', // Using @typescript-eslint/no-loss-of-precision
			'no-multi-str': 'error',
			'no-new': 'error',
			'no-new-func': 'error',
			'no-new-wrappers': 'error',
			'no-nonoctal-decimal-escape': 'error',
			'no-octal-escape': 'error',
			'no-param-reassign': 'error',
			'no-promise-executor-return': 'error',
			'no-proto': 'error',
			'no-return-assign': ['error', 'always'],
			'no-script-url': 'error',
			'no-self-compare': 'error',
			'no-sequences': 'error',
			'no-throw-literal': 'error',
			'no-undef-init': 'error',
			'no-unmodified-loop-condition': 'error',
			'no-unneeded-ternary': 'error',
			'no-unreachable-loop': 'error',
			'no-unused-expressions': 'error',
			'no-useless-call': 'error',
			'no-useless-computed-key': 'error',
			'no-useless-concat': 'error',
			'no-useless-constructor': 'off', // Using @typescript-eslint/no-useless-constructor
			'no-useless-rename': 'error',
			'no-useless-return': 'error',
			'no-void': 'error',
			'operator-assignment': ['error', 'always'],
			'prefer-arrow-callback': 'error',
			'prefer-exponentiation-operator': 'error',
			'prefer-numeric-literals': 'error',
			'prefer-object-has-own': 'error',
			'prefer-object-spread': 'error',
			'prefer-promise-reject-errors': ['error', { allowEmptyReject: true }],
			'prefer-regex-literals': 'error',
			'prefer-rest-params': 'error',
			'prefer-spread': 'error',
			'prefer-template': 'error',
			'require-atomic-updates': 'error',
			'require-await': 'off',
			'require-unicode-regexp': 'error',
			'symbol-description': 'error',
			'yoda': ['error', 'never'],

			// ============================================
			// Variables
			// ============================================
			'no-label-var': 'error',
			'no-shadow': 'off',
			'no-undef': 'off',
			'no-undef-init': 'error',
			'no-unused-vars': 'off',
			'@typescript-eslint/no-unused-vars': ['error', {
				argsIgnorePattern: '^_',
				varsIgnorePattern: '^_',
				caughtErrorsIgnorePattern: '^_'
			}],
			'no-use-before-define': 'off',
			'prefer-const': 'error',
			'no-var': 'error',

			// ============================================
			// Code Style
			// ============================================
			'indent': ['error', 'tab', { SwitchCase: 1 }],
			'quotes': ['error', 'single', { avoidEscape: true }],
			'semi': ['error', 'always'],
			'no-tabs': 'off',
			'quote-props': ['error', 'as-needed'],
			'no-console': 'error',
			'comma-dangle': ['error', 'never'],
			'no-trailing-spaces': 'error',
			'eol-last': ['error', 'always'],
			'object-curly-spacing': ['error', 'always'],
			'array-bracket-spacing': ['error', 'never'],
			'space-before-blocks': 'error',
			'keyword-spacing': 'error',
			'arrow-spacing': 'error',
			'brace-style': ['error', '1tbs', { allowSingleLine: true }],
			'comma-spacing': ['error', { before: false, after: true }],
			'comma-style': ['error', 'last'],
			'computed-property-spacing': ['error', 'never'],
			'func-call-spacing': ['error', 'never'],
			'key-spacing': ['error', { beforeColon: false, afterColon: true }],
			'linebreak-style': ['error', 'unix'],
			'max-len': ['error', {
				code: 300,
				tabWidth: 4,
				ignoreUrls: true,
				ignoreStrings: true,
				ignoreTemplateLiterals: true,
				ignoreRegExpLiterals: true
			}],
			'multiline-ternary': ['error', 'always-multiline'],
			'new-parens': 'error',
			'newline-per-chained-call': ['error', { ignoreChainWithDepth: 3 }],
			'no-mixed-spaces-and-tabs': 'error',
			'no-multi-spaces': 'error',
			'no-multiple-empty-lines': ['error', { max: 1, maxEOF: 0 }],
			'no-whitespace-before-property': 'error',
			'object-curly-newline': ['error', { consistent: true, multiline: true }],
			'object-property-newline': ['error', { allowAllPropertiesOnSameLine: true }],
			'operator-linebreak': ['error', 'before'],
			'padded-blocks': ['error', 'never'],
			'rest-spread-spacing': ['error', 'never'],
			'semi-spacing': ['error', { before: false, after: true }],
			'semi-style': ['error', 'last'],
			'space-before-function-paren': ['error', {
				anonymous: 'always',
				named: 'never',
				asyncArrow: 'always'
			}],
			'space-in-parens': ['error', 'never'],
			'space-infix-ops': 'error',
			'space-unary-ops': ['error', { words: true, nonwords: false }],
			'spaced-comment': ['error', 'always', {
				line: { markers: ['/'] },
				block: { balanced: true }
			}],
			'switch-colon-spacing': ['error', { after: true, before: false }],
			'template-curly-spacing': ['error', 'never'],
			'template-tag-spacing': ['error', 'never'],
			'unicode-bom': ['error', 'never'],
			'wrap-iife': ['error', 'inside'],
			'wrap-regex': 'error',

			// ============================================
			// ES6
			// ============================================
			'arrow-body-style': ['error', 'as-needed'],
			'arrow-parens': ['error', 'always'],
			'constructor-super': 'error',
			'generator-star-spacing': ['error', { before: false, after: true }],
			'no-class-assign': 'error',
			'no-const-assign': 'error',
			'no-dupe-class-members': 'error',
			'no-duplicate-imports': 'error',
			'no-new-symbol': 'error',
			'no-restricted-exports': 'off',
			'no-restricted-imports': 'off',
			'no-this-before-super': 'error',
			'no-useless-computed-key': 'error',
			'no-useless-rename': 'error',
			'object-shorthand': ['error', 'always'],
			'prefer-destructuring': ['error', {
				array: false,
				object: true
			}, {
				enforceForRenamedProperties: false
			}],
			'prefer-numeric-literals': 'error',
			'prefer-rest-params': 'error',
			'prefer-spread': 'error',
			'prefer-template': 'error',
			'require-yield': 'error',
			'rest-spread-spacing': ['error', 'never'],
			'symbol-description': 'error',
			'template-curly-spacing': ['error', 'never'],
			'yield-star-spacing': ['error', { before: false, after: true }]
		}
	},
	{
		files: ['**/*.js'],
		languageOptions: {
			ecmaVersion: 'latest',
			sourceType: 'module'
		},
		rules: {
			'indent': ['error', 'tab'],
			'quotes': ['error', 'single'],
			'semi': ['error', 'always'],
			'no-tabs': 'off',
			'no-console': 'error'
		}
	},
	{
		ignores: [
			'**/tests/**',
			'node_modules/**',
			'eslint.config.mjs',
			'database/**',
			'dist/**',
			'jest.*',
			'coverage/**',
			'storage/**',
			'husky/**',
			'.github/**'
		]
	}
];
