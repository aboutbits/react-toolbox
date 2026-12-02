import jest from '@aboutbits/eslint-config/configs/jest'
import react from '@aboutbits/eslint-config/configs/react'
import ts from '@aboutbits/eslint-config/configs/ts'
import { defineConfig } from 'eslint/config'

export default defineConfig([
  ts,
  react,
  jest,
  {
    ignores: ['node_modules', 'dist'],
  },
])
