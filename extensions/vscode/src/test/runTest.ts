/**
 * Hebrew Python Lens — VS Code Extension Test Runner
 *
 * Uses @vscode/test-electron to download VS Code, install the extension,
 * and run the E2E test suite.
 *
 * Usage:
 *   npm run test:e2e        # Runs once
 *   npm run test:e2e:debug  # Runs with debugger attached (port 9229)
 */
import * as path from 'path'
import { runTests } from '@vscode/test-electron'

async function main() {
  try {
    // The folder containing the Extension Manifest (package.json)
    const extensionDevelopmentPath = path.resolve(__dirname, '../..')

    // The path to the extension test script
    const extensionTestsPath = path.resolve(__dirname, './suite/index')

    // Optional: use a specific workspace for tests
    const testWorkspace = path.resolve(extensionDevelopmentPath, 'test-workspace')

    // Download VS Code, unzip it and run the integration test
    await runTests({
      extensionDevelopmentPath,
      extensionTestsPath,
      launchArgs: [
        testWorkspace,
        '--disable-extensions',
        '--disable-workspace-trust',
      ],
      // Timeout after 2 minutes
      timeout: 120000,
    })

    console.log('✅ E2E tests completed successfully')
  } catch (err) {
    console.error('❌ E2E tests failed:', err)
    process.exit(1)
  }
}

main()
