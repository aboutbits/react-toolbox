import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: 'src/index.ts',
  format: 'esm',
  platform: 'neutral',
  // set explicitly, otherwise tsdown derives a Node target from engines.node
  target: 'es2025',
  dts: true,
  exports: true,
  unbundle: true,
})
