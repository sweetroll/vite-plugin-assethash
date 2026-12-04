import { describe, it, expect, vi } from 'vitest';
import assetHashPlugin from '../src/index.js';
import generateFileMap from '../src/generate-file-map.js';

// Mock the `generateFileMap` function
vi.mock('../src/generate-file-map.js', () => ({
    default: vi.fn()
}));

// Mock `fast-glob` for glob handling
vi.mock('fast-glob', () => ({
    default: {
        sync: vi.fn()
    }
}));

import fastGlob from 'fast-glob';
import type { UserConfig } from 'vite';

// config is typed as a Vite hook (function or {handler}); this plugin always uses the plain function form.
const runConfig = (plugin: ReturnType<typeof assetHashPlugin>, userConfig: UserConfig) =>
    (plugin.config as (config: UserConfig) => UserConfig | undefined)(userConfig);

describe('vite-plugin-assethash', () => {
    it('should have the correct plugin name', () => {
        const plugin = assetHashPlugin({ inputs: [] });
        expect(plugin.name).toBe('vite-plugin-assethash');
    });

    it('should resolve glob patterns and generate file map for all resolved paths', () => {
        const mockFileMap = {
            '/path/to/file1.jpg': '/path/to/file1.jpg',
            '/path/to/file2.png': '/path/to/file2.png'
        };

        (fastGlob.sync as ReturnType<typeof vi.fn>).mockImplementation((patterns) => {
            if (patterns.includes('./src/**/*')) {
                return ['src/file1.jpg', 'src/file2.png'];
            }
            return [];
        });

        (generateFileMap as ReturnType<typeof vi.fn>).mockImplementation((resolvedPaths) => {
            if (JSON.stringify(resolvedPaths) === JSON.stringify(['src/file1.jpg', 'src/file2.png'])) {
                return mockFileMap;
            }
            return {};
        });

        const plugin = assetHashPlugin({ inputs: ['./src/**/*'] });
        const userConfig = {
            build: {
                rollupOptions: {
                    input: {
                        existing: '/path/to/existing.js'
                    }
                }
            }
        };

        const resultConfig = runConfig(plugin, userConfig);

        expect(fastGlob.sync).toHaveBeenCalledWith(['./src/**/*']);
        expect(generateFileMap).toHaveBeenCalledWith(['src/file1.jpg', 'src/file2.png']);
        // Vite merges these into the user's input object
        expect(resultConfig?.build?.rollupOptions?.input).toEqual({
            '/path/to/file1.jpg': '/path/to/file1.jpg',
            '/path/to/file2.png': '/path/to/file2.png'
        });
    });

    it('should handle empty glob patterns without modifying the config', () => {
        (fastGlob.sync as ReturnType<typeof vi.fn>).mockImplementation(() => []);

        const plugin = assetHashPlugin({ inputs: ['./empty-pattern/**/*'] });
        const userConfig = {
            build: {
                rollupOptions: {
                    input: {
                        existing: '/path/to/existing.js'
                    }
                }
            }
        };

        const resultConfig = runConfig(plugin, userConfig);

        expect(fastGlob.sync).toHaveBeenCalledWith(['./empty-pattern/**/*']);
        expect(generateFileMap).toHaveBeenCalledWith([]);
        expect(resultConfig).toBeUndefined();
    });

    it('should initialize rollupOptions.input if not defined and resolve globs', () => {
        const mockFileMap = {
            file1: '/path/to/file1.js'
        };

        (fastGlob.sync as ReturnType<typeof vi.fn>).mockImplementation(() => ['src/file1.js']);
        (generateFileMap as ReturnType<typeof vi.fn>).mockImplementation((resolvedPaths) => {
            if (JSON.stringify(resolvedPaths) === JSON.stringify(['src/file1.js'])) {
                return mockFileMap;
            }
            return {};
        });

        const plugin = assetHashPlugin({ inputs: ['./src/**/*.js'] });
        const userConfig = {
            build: {
                rollupOptions: {}
            }
        };

        const resultConfig = runConfig(plugin, userConfig);

        expect(fastGlob.sync).toHaveBeenCalledWith(['./src/**/*.js']);
        expect(generateFileMap).toHaveBeenCalledWith(['src/file1.js']);
        expect(resultConfig?.build?.rollupOptions?.input).toEqual({
            file1: '/path/to/file1.js'
        });
    });

    it('should throw if generateFileMap fails', () => {
        (fastGlob.sync as ReturnType<typeof vi.fn>).mockImplementation(() => ['src/file1.js']);
        (generateFileMap as ReturnType<typeof vi.fn>).mockImplementation(() => {
            throw new Error('Failed to generate file map');
        });

        const plugin = assetHashPlugin({ inputs: ['./src/**/*.js'] });
        const userConfig = {
            build: {}
        };

        expect(() => runConfig(plugin, userConfig)).toThrow('Failed to generate file map');
    });

    it.each([
        ['a string', 'index.html'],
        ['an array', ['index.html']],
        ['a Vite 8 rolldownOptions array', undefined]
    ])('should return an array of paths when the user input is %s', (_label, input) => {
        (fastGlob.sync as ReturnType<typeof vi.fn>).mockImplementation(() => ['src/file1.png']);
        (generateFileMap as ReturnType<typeof vi.fn>).mockImplementation(() => ({ 'src/file1.png': 'src/file1.png' }));

        const plugin = assetHashPlugin({ inputs: ['./src/*'] });
        const build =
            input === undefined ? { rolldownOptions: { input: ['index.html'] } } : { rollupOptions: { input } };

        expect(runConfig(plugin, { build })?.build?.rollupOptions?.input).toEqual(['src/file1.png']);
    });
});
