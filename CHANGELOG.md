# Changelog

All notable changes to this plugin. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

Add each change under **Unreleased** as you make it, then rename that heading to the version and date when you publish.

## [Unreleased]

## [1.1.0] - 2026-12-04

### Added

- Support for Vite 7 and Vite 8. The `vite` peer dependency is now `^6 || ^7 || ^8`.
- On Vite 8, inputs set in `build.rolldownOptions.input` are read as well as `build.rollupOptions.input`.

### Changed

- The plugin is typed as Vite's `Plugin`, so its type declarations refer to the Vite version the project has installed.
- The plugin returns only the files it adds and lets Vite merge them into the project's own `input`. It no longer returns the project's `rollupOptions` to be merged into themselves.
- The published package holds only `dist/`, the README and `package.json`. Earlier versions also shipped the source, tests and config files.
- CI runs on Node 22 with the pinned pnpm, checks that the lockfile is up to date, and runs lint and the type check as well as the tests.

### Removed

- The `typescript` peer dependency. The plugin only imports Vite's types, so TypeScript isn't needed to use it.

### Fixed

- Type-checking failed on Vite 6 and 7 with `skipLibCheck` off (`Cannot find module 'rolldown'`).
- An `input` set as a string or an array was split into one entry per character. It is now kept, and the plugin's files are added to it.
- With no matching files, the plugin no longer replaces the project's `input` with an empty object.

## [1.0.6] - 2026-11-17

### Removed

- The `fs` placeholder package from `dependencies`. The plugin uses Node's built-in `fs`.

## [1.0.5] - 2024-12-10

### Fixed

- `fast-glob` is now listed in `dependencies`. 1.0.4 imported it without declaring it, so it failed to load unless the project happened to have `fast-glob` installed.

## [1.0.4] - 2024-12-02

### Changed

- **Breaking:** `inputs` takes glob patterns (`./assets/**/*`, `./images/*.{jpg,png}`) instead of directory paths.
- **Breaking:** manifest keys are the file's full path relative to the project, so files with the same name in different folders no longer overwrite each other.

### Added

- Tests and a GitHub Actions workflow that runs them.

## [1.0.3] - 2024-11-29

### Changed

- The `vite` and `typescript` peer dependencies accept any `^6` and `^5` version.

## [1.0.2] - 2024-11-29

### Fixed

- Type declarations (`dist/*.d.ts`) are published again. 1.0.1 shipped without them.

## [1.0.1] - 2024-11-29

### Changed

- `vite` and `typescript` moved from `dependencies` to `peerDependencies`.
- Source moved to `src/`, compiled for Node ESM (`NodeNext`).

### Fixed

- The built `dist/index.js` imported `./generate-file-map` without its `.js` extension, which fails under Node ESM.

## [1.0.0] - 2024-11-29

### Added

- First release: adds every file in the given directories to Vite's build input, so each is hashed and listed in the manifest.

[Unreleased]: https://github.com/sweetroll/vite-plugin-assethash/compare/1.1.0...HEAD
[1.1.0]: https://github.com/sweetroll/vite-plugin-assethash/compare/1.0.6...1.1.0
[1.0.6]: https://github.com/sweetroll/vite-plugin-assethash/compare/1.0.4...1.0.6
[1.0.5]: https://www.npmjs.com/package/@sweetroll/vite-plugin-assethash/v/1.0.5
[1.0.4]: https://github.com/sweetroll/vite-plugin-assethash/compare/1.0.3...1.0.4
[1.0.3]: https://github.com/sweetroll/vite-plugin-assethash/releases/tag/1.0.3
[1.0.2]: https://www.npmjs.com/package/@sweetroll/vite-plugin-assethash/v/1.0.2
[1.0.1]: https://www.npmjs.com/package/@sweetroll/vite-plugin-assethash/v/1.0.1
[1.0.0]: https://www.npmjs.com/package/@sweetroll/vite-plugin-assethash/v/1.0.0
