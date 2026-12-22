import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { promisify } from 'node:util';

const run = promisify(execFile);
const port = Number(process.env.PORT || 8787);
const bindAddress = process.env.HOST || '127.0.0.1';
const pagesOrigin = process.env.PAGES_ORIGIN;
let downloads = 0;

async function download(track, response) {
    const controller = new AbortController();
    response.on('close', () => controller.abort());
    const directory = await mkdtemp(join(tmpdir(), 'mediasave-'));
    try {
        await run('yt-dlp', [
            '--ignore-config', '--use-extractors', 'soundcloud', '--no-playlist', '--no-progress',
            '-x', '--audio-format', 'mp3', '--audio-quality', '0',
            '--embed-thumbnail', '--embed-metadata', '-o', 'track.%(ext)s', '--', track.href
        ], { cwd: directory, signal: controller.signal, timeout: 600000 });
        const file = join(directory, 'track.mp3');
        const size = (await stat(file)).size;
        response.writeHead(200, {
            'Content-Type': 'audio/mpeg',
            'Content-Length': size,
            'Content-Disposition': 'attachment; filename="' + track.pathname.split('/').filter(Boolean).pop() + '.mp3"'
        });
        await pipeline(createReadStream(file), response);
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
}

createServer(async (request, response) => {
    try {
        if (bindAddress === '127.0.0.1' && ![bindAddress + ':' + port, 'localhost:' + port].includes(request.headers.host)) {
            return response.writeHead(403).end();
        }
        const url = new URL(request.url, 'http://localhost');
        if (request.method === 'GET' && ['/', '/index.html'].includes(url.pathname)) {
            const page = await readFile(new URL('./index.html', import.meta.url), 'utf8');
            return response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
                .end(page.replace('<html lang="vi">', '<html lang="vi" data-soundcloud-api>'));
        }
        if (url.pathname === '/api/soundcloud' && request.headers.origin) {
            const origin = request.headers.origin;
            response.setHeader('Vary', 'Origin');
            if (origin === pagesOrigin) {
                response.setHeader('Access-Control-Allow-Origin', pagesOrigin);
                response.setHeader('Access-Control-Allow-Methods', 'POST');
                response.setHeader('Access-Control-Allow-Headers', 'X-MediaSave');
            } else if (!['http://', 'https://'].some(scheme => origin === scheme + request.headers.host)) {
                return response.writeHead(403).end();
            }
            if (request.method === 'OPTIONS') return response.writeHead(204).end();
        }
        if (request.method !== 'POST' || url.pathname !== '/api/soundcloud') {
            return response.writeHead(404).end();
        }
        if (request.headers['x-mediasave'] !== 'download') return response.writeHead(403).end();
        const value = url.searchParams.get('url');
        if (!value || !URL.canParse(value)) return response.writeHead(400).end();
        const track = new URL(value);
        if (track.origin !== 'https://soundcloud.com' || track.username || track.password ||
            !/^\/[\w-]+\/[\w-]+\/?$/.test(track.pathname)) return response.writeHead(400).end();
        if (downloads >= 2) return response.writeHead(429).end();
        downloads++;
        try {
            await download(track, response);
        } finally {
            downloads--;
        }
    } catch (error) {
        if (!response.headersSent && !response.destroyed) {
            response.writeHead(error.code === 'ENOENT' ? 503 : 502).end();
        }
    }
}).listen(port, bindAddress, () => console.log('MediaSave listening on ' + bindAddress + ':' + port));
