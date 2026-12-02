// Shared set-up for the every-chart scripts: Plotlay's connector (supabase/functions/mcp/analysis.ts) run against
// in-memory projects, with PNGs made by the connector's own resvg path and the bundled fonts.
import fs from 'node:fs';
import path from 'node:path';

export const BUILD = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export async function setup(REPO) {
    const A = await import(path.join(REPO, 'supabase/functions/mcp/analysis.ts'));
    const PNG = await import(path.join(REPO, 'supabase/functions/mcp/chartpng.ts'));
    const WASM = process.env.RESVG_WASM || path.join(REPO, 'node_modules/@resvg/resvg-wasm/index_bg.wasm');
    const fonts = fs.readdirSync(path.join(REPO, 'assets/fonts')).filter((f) => f.endsWith('.ttf')).map((f) => new Uint8Array(fs.readFileSync(path.join(REPO, 'assets/fonts', f))));
    await PNG.useLocal(fs.readFileSync(WASM), fonts);
    const files = new Map(), projects = new Map(), published = [];
    const ctx = {
        ToolError: Error,
        png: (svg, w) => PNG.svgToPng(svg, w),
        db: { storage: { from: () => ({
            upload: async (pth, blob) => { files.set(pth, new Uint8Array(await blob.arrayBuffer())); return { error: null }; },
            download: async (pth) => (files.has(pth) ? { data: new Blob([files.get(pth)]), error: null } : { data: null, error: { message: 'missing ' + pth } }),
            remove: async () => ({ error: null }),
        }) } },
        load: async (_u, id) => ({ p: structuredClone(projects.get(id)), version: 1 }),
        edit: async (_u, id, fn) => { const q = structuredClone(projects.get(id)); const out = await fn(q); projects.set(id, q); return out; },
        publish: async (_u, _p, name, bytes, type, meta) => { published.push({ name, bytes, type, meta }); return { file: name, ...meta }; },
    };
    const call = (pid, name, a) => A.analysisCall(ctx, { id: 'me' }, name, { project: pid, ...a });
    // a template (templates/<slug>) loaded with its blobs where the connector looks for them
    const loadTemplate = (slug) => {
        const dir = path.join(REPO, 'templates', slug), j = JSON.parse(fs.readFileSync(path.join(dir, 'project.json'), 'utf8'));
        for (const [k, f] of Object.entries(j.blobs || {})) files.set(`${j.project.id}/${k}`, new Uint8Array(fs.readFileSync(path.join(dir, f))));
        projects.set(j.project.id, j.project);
        return j.project;
    };
    const exportPng = async (pid, chart, scale = 2) => { await call(pid, 'export_chart', { chart, format: 'png', scale }); return published.pop(); };
    const exportSvg = async (pid, chart) => { await call(pid, 'export_chart', { chart, format: 'svg' }); return published.pop(); };
    return { A, PNG, ctx, files, projects, published, call, loadTemplate, exportPng, exportSvg };
}
