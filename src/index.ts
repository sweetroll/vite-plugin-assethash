import type { Plugin } from 'vite';
import fastGlob from 'fast-glob';
import generateFileMap from './generate-file-map.js';

type Props = {
    inputs: string[];
};

export default function assetHashPlugin(options: Props): Plugin {
    const { inputs } = options;

    if (!inputs || !Array.isArray(inputs)) {
        throw new Error("The 'inputs' option must be an array.");
    }

    return {
        name: 'vite-plugin-assethash',
        config(userConfig) {
            const fileMap = generateFileMap(fastGlob.sync(inputs));
            if (Object.keys(fileMap).length === 0) return;

            // Return only the new entries: Vite merges them into the user's input (objects deep-merge, arrays concat).
            // Vite 8 reads rollupOptions as an alias of rolldownOptions, so this works on 6, 7 and 8.
            const existing = userConfig.build?.rolldownOptions?.input ?? userConfig.build?.rollupOptions?.input;
            const input = typeof existing === 'string' || Array.isArray(existing) ? Object.values(fileMap) : fileMap;

            return { build: { rollupOptions: { input } } };
        }
    };
}
