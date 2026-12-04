const requestFilePattern = /(?:^|\/)(?:page|layout|route|default|opengraph-image|twitter-image|icon|apple-icon)\.[cm]?[jt]sx?$/;

function keyName(key) {
  return key?.type === 'Identifier' ? key.name : key?.type === 'Literal' ? String(key.value) : null;
}

function isPromiseType(typeAnnotation) {
  const type = typeAnnotation?.typeAnnotation;
  return type?.type === 'TSTypeReference' && type.typeName?.type === 'Identifier' && type.typeName.name === 'Promise';
}

const removedImportSources = new Map([
  ['next/amp', 'next/amp was removed in Next.js 16.'],
  ['next/legacy/image', 'next/legacy/image is deprecated; import Image from next/image.'],
  ['next/config', 'Runtime configuration was removed in Next.js 16; use environment variables.'],
]);

const removedImportNames = new Map([
  ['unstable_cacheLife', 'cacheLife is stable in Next.js 16; remove the unstable_ prefix.'],
  ['unstable_cacheTag', 'cacheTag is stable in Next.js 16; remove the unstable_ prefix.'],
  ['unstable_rootParams', 'unstable_rootParams was removed in Next.js 16.'],
]);

const removedConfigKeys = new Map([
  ['amp', 'AMP support was removed in Next.js 16.'],
  ['serverRuntimeConfig', 'serverRuntimeConfig was removed in Next.js 16; use environment variables.'],
  ['publicRuntimeConfig', 'publicRuntimeConfig was removed in Next.js 16; use NEXT_PUBLIC_ environment variables.'],
  ['eslint', 'The next.config eslint option was removed in Next.js 16; run ESLint directly.'],
  ['skipMiddlewareUrlNormalize', 'middleware was renamed to proxy in Next.js 16; use skipProxyUrlNormalize.'],
]);

const removedExperimentalKeys = new Map([
  ['dynamicIO', 'experimental.dynamicIO was removed in Next.js 16; use cacheComponents.'],
  ['turbo', 'experimental.turbo was removed in Next.js 16; use top-level turbopack config.'],
  ['turbopack', 'experimental.turbopack moved to top-level turbopack config in Next.js 16.'],
  ['ppr', 'experimental.ppr was removed in Next.js 16; use cacheComponents.'],
]);

const removedDevIndicatorKeys = new Set(['appIsrStatus', 'buildActivity', 'buildActivityPosition']);

export const rules = {
  'no-removed-apis': {
    meta: {
      type: 'problem',
      docs: { description: 'disallow Next.js APIs and configuration removed or deprecated in Next.js 16' },
      schema: [],
    },
    create(context) {
      const filename = context.filename.replaceAll('\\', '/');
      const isNextConfig = /(?:^|\/)next\.config\.[cm]?[jt]s$/.test(filename);
      return {
        ImportDeclaration(node) {
          const source = node.source.value;
          if (removedImportSources.has(source)) {
            context.report({ node: node.source, message: removedImportSources.get(source) });
          }
          for (const specifier of node.specifiers) {
            const imported = specifier.type === 'ImportSpecifier' ? specifier.imported.name : specifier.local.name;
            if (removedImportNames.has(imported)) {
              context.report({ node: specifier, message: removedImportNames.get(imported) });
            }
          }
        },
        ExportNamedDeclaration(node) {
          const declarations = node.declaration?.declarations ?? [];
          if (declarations.some((d) => d.id?.name === 'experimental_ppr')) {
            context.report({ node, message: 'experimental_ppr route config was removed in Next.js 16; use cacheComponents.' });
          }
        },
        Property(node) {
          if (!isNextConfig) return;
          const key = keyName(node.key);
          if (removedConfigKeys.has(key)) context.report({ node: node.key, message: removedConfigKeys.get(key) });
          const parentKey = node.parent?.type === 'ObjectExpression' ? keyName(node.parent.parent?.key) : null;
          if (parentKey === 'experimental' && removedExperimentalKeys.has(key)) {
            context.report({ node: node.key, message: removedExperimentalKeys.get(key) });
          }
          if (parentKey === 'devIndicators' && removedDevIndicatorKeys.has(key)) {
            context.report({ node: node.key, message: `devIndicators.${key} was removed in Next.js 16.` });
          }
          if (parentKey === 'images' && key === 'domains') {
            context.report({ node: node.key, message: 'images.domains is deprecated in Next.js 16; use images.remotePatterns.' });
          }
        },
      };
    },
  },

  'no-deprecated-middleware': {
    meta: {
      type: 'suggestion',
      docs: { description: 'require the Next.js 16 proxy convention instead of deprecated middleware' },
      schema: [],
    },
    create(context) {
      const filename = context.filename.replaceAll('\\', '/');
      return {
        Program(node) {
          if (/(?:^|\/)(?:src\/)?middleware\.[cm]?[jt]s$/.test(filename)) {
            context.report({ node, message: 'middleware.ts is deprecated in Next.js 16; use proxy.ts and export proxy.' });
          }
        },
        ExportNamedDeclaration(node) {
          const name = node.declaration?.id?.name ?? node.declaration?.declarations?.[0]?.id?.name;
          if (name === 'middleware') {
            context.report({ node, message: 'The middleware export is deprecated in Next.js 16; export proxy instead.' });
          }
        },
      };
    },
  },

  'no-sync-request-types': {
    meta: {
      type: 'problem',
      docs: { description: 'require Next.js 16 request values to be typed as Promises in App Router files' },
      schema: [],
    },
    create(context) {
      const filename = context.filename.replaceAll('\\', '/');
      const isRequestFile = /\/app\//.test(filename) && requestFilePattern.test(filename);
      return {
        TSTypeLiteral(node) {
          if (!isRequestFile) return;
          for (const member of node.members ?? []) {
            if (member.type !== 'TSPropertySignature') continue;
            const prop = keyName(member.key);
            if (!['params', 'searchParams', 'id'].includes(prop)) continue;
            if (!isPromiseType(member.typeAnnotation)) {
              context.report({
                node: member.key,
                message: `Next.js 16 ${prop} is asynchronous; type it as Promise<...> or use PageProps/LayoutProps/RouteContext.`,
              });
            }
          }
        },
      };
    },
  },
};

export default { rules };
