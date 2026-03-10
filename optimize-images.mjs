// Image optimization script - converts PNG/JPEG to WebP and resizes oversized images
import sharp from 'sharp';
import { readdir, stat } from 'fs/promises';
import { join, extname, basename, dirname } from 'path';

const PUBLIC_DIR = './public';
const QUALITY = { webp: 82, jpeg: 82 };
const MAX_WIDTH = 1200; // max width for project screenshots
const PORTRAIT_MAX_WIDTH = 600; // max width for portrait photos

async function getAllImages(dir) {
    const files = [];
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
        const fullPath = join(dir, entry.name);
        if (entry.isDirectory()) {
            files.push(...await getAllImages(fullPath));
        } else {
            const ext = extname(entry.name).toLowerCase();
            if (['.png', '.jpg', '.jpeg'].includes(ext)) {
                files.push(fullPath);
            }
        }
    }
    return files;
}

async function formatSize(bytes) {
    return (bytes / 1024).toFixed(1) + ' KB';
}

const images = await getAllImages(PUBLIC_DIR);
let totalSaved = 0;

for (const imgPath of images) {
    const originalStat = await stat(imgPath);
    const ext = extname(imgPath).toLowerCase();
    const dir = dirname(imgPath);
    const nameWithoutExt = basename(imgPath, ext);
    const webpPath = join(dir, nameWithoutExt + '.webp');

    // Determine max width based on path
    const isPortrait = imgPath.includes('pasfoto');
    const maxW = isPortrait ? PORTRAIT_MAX_WIDTH : MAX_WIDTH;

    try {
        const img = sharp(imgPath);
        const meta = await img.metadata();

        await img
            .resize({ width: Math.min(meta.width, maxW), withoutEnlargement: true })
            .webp({ quality: QUALITY.webp, effort: 6 })
            .toFile(webpPath);

        const newStat = await stat(webpPath);
        const saved = originalStat.size - newStat.size;
        totalSaved += Math.max(0, saved);
        console.log(`✅ ${imgPath.replace('./public/', '')}`);
        console.log(`   ${await formatSize(originalStat.size)} → ${await formatSize(newStat.size)} (saved ${await formatSize(Math.max(0, saved))})`);
    } catch (err) {
        console.error(`❌ Failed: ${imgPath} — ${err.message}`);
    }
}

console.log(`\n🎉 Total saved: ${(totalSaved / 1024 / 1024).toFixed(2)} MB`);
