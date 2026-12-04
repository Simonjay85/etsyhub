import test from 'node:test';
import assert from 'node:assert/strict';
import { Linter } from 'eslint';
import tsParser from '@typescript-eslint/parser';
import plugin from '../eslint-rules/next16.mjs';

function lint(code, filename, rules) {
  const linter = new Linter();
  return linter.verify(code, {
    files: ['**'],
    languageOptions: { parser: tsParser, ecmaVersion: 'latest', sourceType: 'module', parserOptions: { jsx: true } },
    plugins: { next16: plugin },
    rules,
  }, filename);
}

test('removed imports are rejected', () => {
  const messages = lint("import Image from 'next/legacy/image'; import { unstable_cacheTag } from 'next/cache';", 'src/app/x.ts', {
    'next16/no-removed-apis': 'error',
  });
  assert.equal(messages.length, 2);
});

test('middleware filename and export are rejected', () => {
  const messages = lint('export function middleware() {}', 'src/middleware.ts', {
    'next16/no-deprecated-middleware': 'error',
  });
  assert.equal(messages.length, 2);
});

test('synchronous params object type is rejected in app pages', () => {
  const messages = lint('export default function Page({ params }: { params: { slug: string } }) { return null }', 'src/app/blog/[slug]/page.tsx', {
    'next16/no-sync-request-types': 'error',
  });
  assert.equal(messages.length, 1);
});

test('promise params object type is accepted in app pages', () => {
  const messages = lint('export default async function Page({ params }: { params: Promise<{ slug: string }> }) { await params; return null }', 'src/app/blog/[slug]/page.tsx', {
    'next16/no-sync-request-types': 'error',
  });
  assert.equal(messages.length, 0);
});

test('same object shape outside app router files is not rejected', () => {
  const messages = lint('export function x({ params }: { params: { slug: string } }) { return params }', 'src/lib/x.ts', {
    'next16/no-sync-request-types': 'error',
  });
  assert.equal(messages.length, 0);
});
