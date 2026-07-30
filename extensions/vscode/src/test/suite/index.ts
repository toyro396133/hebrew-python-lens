/**
 * Hebrew Python Lens — E2E Test Suite Entry Point
 *
 * Loads and runs all `.test.js` files in the `suite` directory
 * inside the VS Code extension host process.
 */
import path from 'path'
import fs from 'fs'
import Mocha from 'mocha'

export async function run(): Promise<void> {
  const mocha = new Mocha({
    ui: 'tdd',
    color: true,
    timeout: 30000,
    slow: 5000,
  })

  const testsRoot = path.resolve(__dirname, '.')

  const files = fs.readdirSync(testsRoot).filter((f: string) => f.endsWith('.test.js'))

  for (const f of files) {
    mocha.addFile(path.resolve(testsRoot, f))
  }

  return new Promise<void>((resolve, reject) => {
    try {
      mocha.run((failures: number) => {
        if (failures > 0) {
          reject(new Error(`${failures} tests failed.`))
        } else {
          resolve()
        }
      })
    } catch (err) {
      reject(err)
    }
  })
}
