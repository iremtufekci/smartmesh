const fs = require('fs');
const path = require('path');

const SMARTMESH_AI_URL = (process.env.SMARTMESH_AI_URL || 'http://localhost:8001').replace(/\/$/, '');
const NAME = 'SmartMesh AI';

function resolvePhotoPath(photoUrl) {
    if (!photoUrl) return null;

    const filename = path.basename(String(photoUrl).replace(/^\/uploads\//, ''));
    if (!filename) return null;

    const absolutePath = path.join(__dirname, '..', 'uploads', filename);
    return fs.existsSync(absolutePath) ? absolutePath : null;
}

function imageMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === '.png') return 'image/png';
    if (ext === '.webp') return 'image/webp';
    if (ext === '.gif') return 'image/gif';
    return 'image/jpeg';
}

function readImageFromFile(imageFile) {
    if (imageFile?.buffer?.length) {
        return {
            imageBase64: imageFile.buffer.toString('base64'),
            imageMimeType: imageFile.mimetype || 'image/jpeg',
        };
    }

    if (imageFile?.path && fs.existsSync(imageFile.path)) {
        return {
            imageBase64: fs.readFileSync(imageFile.path).toString('base64'),
            imageMimeType: imageMimeType(imageFile.path) || imageFile.mimetype || 'image/jpeg',
        };
    }

    return { imageBase64: null, imageMimeType: null };
}

function readImageBase64(photoUrl) {
    const photoPath = resolvePhotoPath(photoUrl);
    if (!photoPath) return { imageBase64: null, imageMimeType: null };

    return {
        imageBase64: fs.readFileSync(photoPath).toString('base64'),
        imageMimeType: imageMimeType(photoPath),
    };
}

/**
 * smartmesh-ai FastAPI servisine istek atar (Groq bu servisin içindedir).
 */
async function analyzeIssue({ title, description, adressText, photoUrl, categories = [], imageFile = null }) {
    if (!categories.length) {
        console.warn('[SmartMesh AI Client] Kategori listesi boş.');
        return null;
    }

    const fromUpload = readImageFromFile(imageFile);
    const fromDisk = fromUpload.imageBase64 ? fromUpload : readImageBase64(photoUrl);
    const { imageBase64, imageMimeType: mime } = fromDisk;

    if (!imageBase64) {
        console.warn('[SmartMesh AI Client] Görsel AI analizine gönderilemedi:', photoUrl || imageFile?.path);
    } else {
        console.info('[SmartMesh AI Client] Görsel AI analizine gönderildi, boyut (base64):', imageBase64.length);
    }

    const plainCategories = categories.map((category) => ({
        id: category.id ?? category.dataValues?.id,
        name: category.name ?? category.dataValues?.name,
        description: category.description ?? category.dataValues?.description ?? null,
    }));

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 120000);

        const response = await fetch(`${SMARTMESH_AI_URL}/api/v1/analyze/issue`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title,
                description,
                adressText,
                categories: plainCategories,
                imageBase64,
                imageMimeType: mime,
            }),
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            const errText = await response.text();
            console.error('[SmartMesh AI Client] Servis hatası:', response.status, errText);
            return null;
        }

        const data = await response.json();
        return {
            ...data,
            aiCategory: data.aiCategory || data.category || null,
            aiPriority: data.aiPriority || data.priority || 'medium',
            categoryId: data.categoryId ?? null,
        };
    } catch (error) {
        if (error.name === 'AbortError') {
            console.error('[SmartMesh AI Client] Zaman aşımı (120s). smartmesh-ai yanıt vermedi.');
        } else {
            console.error('[SmartMesh AI Client] Bağlantı hatası:', error.message);
            console.error('[SmartMesh AI Client] smartmesh-ai çalışıyor mu? URL:', SMARTMESH_AI_URL);
        }
        return null;
    }
}

module.exports = {
    NAME,
    analyzeIssue,
};
