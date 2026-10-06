const { Op } = require('sequelize');
const { Issue, sequelize } = require('../models');

const RADIUS_METERS = 120;
const MIN_SHARED_TOKENS = 2;
const MIN_SIMILARITY = 0.28;

const STOP_WORDS = new Set([
    'bir', 'bu', 'su', 've', 'ile', 'icin', 'var', 'yok', 'olan', 'olarak',
    'lutfen', 'acil', 'cok', 'daha', 'gibi', 'kadar', 'mahalle', 'sokak',
    'cadde', 'no', 'numara', 'samsun', 'atakum', 'ilkadim', 'canik',
]);

function normalize(value) {
    return String(value || '')
        .replace(/İ/g, 'i')
        .replace(/I/g, 'ı')
        .toLowerCase()
        .replace(/ç/g, 'c')
        .replace(/ğ/g, 'g')
        .replace(/ı/g, 'i')
        .replace(/ö/g, 'o')
        .replace(/ş/g, 's')
        .replace(/ü/g, 'u');
}

function tokens(value) {
    return new Set(
        normalize(value)
            .split(/[^a-z0-9]+/)
            .filter((word) => word.length > 2 && !STOP_WORDS.has(word))
    );
}

function similarity(left, right) {
    if (!left.size || !right.size) return { score: 0, shared: 0 };
    let shared = 0;
    for (const token of left) {
        if (right.has(token)) shared += 1;
    }
    const union = left.size + right.size - shared;
    return { score: union ? shared / union : 0, shared };
}

function raisePriority(current, supportCount) {
    if (supportCount >= 3) return 'high';
    if (supportCount >= 2 && current === 'low') return 'medium';
    return current;
}

async function findSimilarOpenIssue({ title, description, latitude, longitude }) {
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

    const candidates = await Issue.findAll({
        where: {
            status: { [Op.ne]: 'resolved' },
            duplicateOfId: { [Op.is]: null },
            [Op.and]: sequelize.literal(
                `ST_DWithin("location"::geography, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography, ${RADIUS_METERS})`
            ),
        },
        order: [['createdAt', 'DESC']],
        limit: 20,
    });

    const incoming = tokens(`${title} ${description}`);
    let best = null;

    for (const candidate of candidates) {
        const compared = similarity(incoming, tokens(`${candidate.title} ${candidate.description}`));
        if (compared.shared < MIN_SHARED_TOKENS || compared.score < MIN_SIMILARITY) continue;
        if (!best || compared.score > best.score) {
            best = { issue: candidate, score: compared.score, shared: compared.shared };
        }
    }

    return best;
}

module.exports = {
    findSimilarOpenIssue,
    raisePriority,
};
