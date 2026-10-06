const NAME_REGEX = /^[a-zA-ZçÇğĞıİöÖşŞüÜ\s'-]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,64}$/;

function isValidTcKimlik(tc) {
    if (!/^\d{11}$/.test(tc) || tc[0] === '0') {
        return false;
    }

    const digits = tc.split('').map(Number);
    const oddSum = digits[0] + digits[2] + digits[4] + digits[6] + digits[8];
    const evenSum = digits[1] + digits[3] + digits[5] + digits[7];
    const digit10 = (oddSum * 7 - evenSum) % 10;

    if (digit10 !== digits[9]) {
        return false;
    }

    const firstTenSum = digits.slice(0, 10).reduce((total, value) => total + value, 0);
    return firstTenSum % 10 === digits[10];
}

function normalizePhoneDigits(value) {
    return String(value || '').replace(/\D/g, '');
}

function normalizePhone(value) {
    const digits = normalizePhoneDigits(value);

    if (digits.length === 10 && digits.startsWith('5')) {
        return `0${digits}`;
    }

    if (digits.length === 11 && digits.startsWith('05')) {
        return digits;
    }

    if (digits.length === 12 && digits.startsWith('905')) {
        return `0${digits.slice(2)}`;
    }

    return null;
}

function isValidTurkishPhone(value) {
    return normalizePhone(value) !== null;
}

function validateRegisterPayload(data = {}) {
    const errors = [];
    const trimmedName = String(data.name || '').trim();
    const trimmedEmail = String(data.email || '').trim().toLowerCase();
    const trimmedTcNo = String(data.tcNo || '').trim();
    const password = String(data.password || '');

    if (!trimmedName || trimmedName.length < 3) {
        errors.push('Ad soyad en az 3 karakter olmalıdır.');
    } else if (!NAME_REGEX.test(trimmedName)) {
        errors.push('Ad soyad yalnızca harf içermelidir.');
    } else if (trimmedName.split(/\s+/).filter(Boolean).length < 2) {
        errors.push('Lütfen ad ve soyadınızı birlikte girin.');
    }

    if (!trimmedEmail) {
        errors.push('E-posta adresi zorunludur.');
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
        errors.push('Geçerli bir e-posta adresi girin.');
    }

    if (!trimmedTcNo || !/^\d{11}$/.test(trimmedTcNo)) {
        errors.push('T.C. kimlik numarası 11 haneli olmalıdır.');
    }

    if (!isValidTurkishPhone(data.phone)) {
        errors.push('Geçerli bir cep telefonu numarası girin (05XX XXX XX XX).');
    }

    if (!password) {
        errors.push('Şifre zorunludur.');
    } else if (!PASSWORD_REGEX.test(password)) {
        errors.push('Şifre en az 8 karakter, bir büyük harf, bir küçük harf ve bir rakam içermelidir.');
    }

    if (data.confirmPassword !== undefined && password !== String(data.confirmPassword)) {
        errors.push('Şifreler eşleşmiyor.');
    }

    if (data.termsAccepted !== true) {
        errors.push('Kullanım koşullarını kabul etmelisiniz.');
    }

    const safeRole = data.role === 'worker' ? 'worker' : 'citizen';
    if (data.role && !['citizen', 'worker'].includes(data.role)) {
        errors.push('Geçersiz kayıt türü.');
    }

    if (errors.length > 0) {
        const error = new Error(errors[0]);
        error.details = errors;
        throw error;
    }

    return {
        name: trimmedName,
        email: trimmedEmail,
        tcNo: trimmedTcNo,
        phone: normalizePhone(data.phone),
        password,
        role: safeRole,
    };
}

module.exports = {
    validateRegisterPayload,
    normalizePhone,
    isValidTcKimlik,
    isValidTurkishPhone,
};
