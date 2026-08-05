function pickAddressPart(...values) {
    for (const value of values) {
        if (value && String(value).trim()) {
            return String(value).trim();
        }
    }
    return '';
}

function normalizePart(value, compareWith = []) {
    const normalized = String(value || '').trim();
    if (!normalized) return '';

    const lower = normalized.toLowerCase();
    const isDuplicate = compareWith.some(
        (item) => item && item.trim().toLowerCase() === lower
    );

    return isDuplicate ? '' : normalized;
}

export function parseTurkishAddress(address = {}) {
    const il = pickAddressPart(address.province, address.state, address.city);
    const ilce = pickAddressPart(
        address.city_district,
        address.town,
        address.county,
        address.municipality
    );

    let mahalle = pickAddressPart(
        address.neighbourhood,
        address.quarter,
        address.suburb,
        address.residential,
        address.hamlet,
        address.village
    );

    mahalle = normalizePart(mahalle, [il, ilce]);

    if (!mahalle) {
        mahalle = pickAddressPart(address.suburb, address.city_district);
        mahalle = normalizePart(mahalle, [il, ilce]);
    }

    const sokak = pickAddressPart(
        address.road,
        address.street,
        address.pedestrian,
        address.footway,
        address.path
    );

    const binaNo = pickAddressPart(address.house_number);

    return {
        il,
        ilce,
        mahalle,
        sokak,
        binaNo,
        displayName: '',
    };
}

export async function reverseGeocode(lat, lng) {
    const url = new URL('https://nominatim.openstreetmap.org/reverse');
    url.searchParams.set('format', 'json');
    url.searchParams.set('lat', String(lat));
    url.searchParams.set('lon', String(lng));
    url.searchParams.set('addressdetails', '1');
    url.searchParams.set('accept-language', 'tr');

    const response = await fetch(url.toString(), {
        headers: {
            'Accept-Language': 'tr',
        },
    });

    if (!response.ok) {
        throw new Error('Adres bilgisi alınamadı.');
    }

    const data = await response.json();
    const parsed = parseTurkishAddress(data.address || {});

    return {
        ...parsed,
        displayName: data.display_name || '',
    };
}

export function buildAddressText({ il, ilce, mahalle, sokak, binaNo }) {
    const parts = [];

    if (il?.trim()) parts.push(il.trim());
    if (ilce?.trim()) parts.push(ilce.trim());
    if (mahalle?.trim()) parts.push(mahalle.trim());
    if (sokak?.trim()) parts.push(sokak.trim());
    if (binaNo?.trim()) parts.push(`No: ${binaNo.trim()}`);

    return parts.join(', ');
}
