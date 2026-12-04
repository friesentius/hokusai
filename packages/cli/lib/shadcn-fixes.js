/**
 * Loaded into the bundled shadcn CLI with `node --import`, to fix a bug in it.
 *
 * Outside a React Server Components app (`rsc: false`, as in Vite), shadcn 4.23.1 drops the
 * "use client" directive from each file it installs, testing the file's first statement with a
 * module-level regular expression that has the global flag. `test` on a global expression keeps
 * `lastIndex` after a match, so the file after a stripped one is tested from the wrong offset and
 * keeps its directive. Which files keep it then depends on what else the same command installs,
 * and a later add reads untouched files as changed, asking to overwrite them or, without a
 * terminal, refusing to go on. Starting that one expression's every test at the beginning makes
 * shadcn drop the directive from every file, the same way on every add.
 */
const test = RegExp.prototype.test
const directive = `^["']use client["']$`

/**
 * @this {RegExp}
 * @param {string} input
 */
// oxlint-disable-next-line no-extend-native -- the fix is this override, limited to one expression.
RegExp.prototype.test = function (input) {
  if (this.global && this.source === directive) this.lastIndex = 0
  return test.call(this, input)
}
