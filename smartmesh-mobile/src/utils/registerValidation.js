const NAME_REGEX = /^[a-zA-ZçÇğĞıİöÖşŞüÜ\s'-]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,64}$/;

export function isValidTurkishPhone(value) {
  const digits = String(value || '').replace(/\D/g, '');

  return (
    (digits.length === 10 && digits.startsWith('5')) ||
    (digits.length === 11 && digits.startsWith('05')) ||
    (digits.length === 12 && digits.startsWith('905'))
  );
}

export function formatPhoneDisplay(value) {
  let digits = String(value || '').replace(/\D/g, '');

  if (digits.startsWith('90')) {
    digits = digits.slice(2);
  }
  if (digits.length === 10 && digits.startsWith('5')) {
    digits = `0${digits}`;
  }

  if (digits.length <= 4) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 4)} ${digits.slice(4)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }

  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9, 11)}`;
}

function formatPhoneForApi(value) {
  const digits = String(value || '').replace(/\D/g, '');

  if (digits.length === 11 && digits.startsWith('05')) {
    return digits;
  }
  if (digits.length === 10 && digits.startsWith('5')) {
    return `0${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('905')) {
    return `0${digits.slice(2)}`;
  }

  return digits;
}

export function validateRegisterForm(form) {
  const errors = {};
  const name = form.name.trim();
  const email = form.email.trim().toLowerCase();
  const tcNo = form.tcNo.trim();
  const phone = form.phone.trim();

  if (!name) {
    errors.name = 'Ad soyad zorunludur.';
  } else if (name.length < 3) {
    errors.name = 'Ad soyad en az 3 karakter olmalıdır.';
  } else if (!NAME_REGEX.test(name)) {
    errors.name = 'Ad soyad yalnızca harf içermelidir.';
  } else if (name.split(/\s+/).filter(Boolean).length < 2) {
    errors.name = 'Lütfen ad ve soyadınızı birlikte girin.';
  }

  if (!tcNo) {
    errors.tcNo = 'T.C. kimlik numarası zorunludur.';
  } else if (!/^\d{11}$/.test(tcNo)) {
    errors.tcNo = 'T.C. kimlik numarası 11 haneli olmalıdır.';
  }

  if (!phone) {
    errors.phone = 'Telefon numarası zorunludur.';
  } else if (!isValidTurkishPhone(phone)) {
    errors.phone = 'Geçerli bir cep telefonu girin (ör. 05XX XXX XX XX).';
  }

  if (!email) {
    errors.email = 'E-posta adresi zorunludur.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Geçerli bir e-posta adresi girin.';
  }

  if (!form.password) {
    errors.password = 'Şifre zorunludur.';
  } else if (!PASSWORD_REGEX.test(form.password)) {
    errors.password = 'Şifre en az 8 karakter, bir büyük harf, bir küçük harf ve bir rakam içermelidir.';
  }

  if (!form.termsAccepted) {
    errors.termsAccepted = 'Kullanım koşullarını kabul etmelisiniz.';
  }

  return errors;
}

export function buildRegisterPayload(form, role) {
  return {
    name: form.name.trim(),
    tcNo: form.tcNo.trim(),
    phone: formatPhoneForApi(form.phone),
    email: form.email.trim().toLowerCase(),
    password: form.password,
    termsAccepted: form.termsAccepted,
    role,
  };
}
