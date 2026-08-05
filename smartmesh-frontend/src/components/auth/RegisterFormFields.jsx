import { getPasswordChecks } from '../../utils/registerValidation';
import './RegisterFormFields.css';

export default function RegisterFormFields({
    formData,
    fieldErrors,
    onChange,
    onBlur,
    termsLabel,
}) {
    const passwordChecks = getPasswordChecks(formData.password);

    const renderError = (field) =>
        fieldErrors[field] ? <span className="field-error">{fieldErrors[field]}</span> : null;

    return (
        <>
            <div className={`input-group ${fieldErrors.name ? 'has-error' : ''}`}>
                <label htmlFor="name">AD SOYAD</label>
                <input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="Ahmet Yılmaz"
                    value={formData.name}
                    onChange={onChange}
                    onBlur={() => onBlur('name')}
                    autoComplete="name"
                />
                {renderError('name')}
            </div>

            <div className={`input-group ${fieldErrors.tcNo ? 'has-error' : ''}`}>
                <label htmlFor="tcNo">T.C. KİMLİK NUMARASI</label>
                <input
                    id="tcNo"
                    type="text"
                    name="tcNo"
                    inputMode="numeric"
                    placeholder="12345678901"
                    maxLength={11}
                    value={formData.tcNo}
                    onChange={onChange}
                    onBlur={() => onBlur('tcNo')}
                    autoComplete="off"
                />
                {renderError('tcNo')}
            </div>

            <div className={`input-group ${fieldErrors.phone ? 'has-error' : ''}`}>
                <label htmlFor="phone">TELEFON NUMARASI</label>
                <input
                    id="phone"
                    type="tel"
                    name="phone"
                    inputMode="numeric"
                    placeholder="05XX XXX XX XX"
                    maxLength={14}
                    value={formData.phone}
                    onChange={onChange}
                    onBlur={() => onBlur('phone')}
                    autoComplete="tel"
                />
                {renderError('phone')}
                <span className="field-hint">Cep telefonu 05 ile başlamalıdır.</span>
            </div>

            <div className={`input-group ${fieldErrors.email ? 'has-error' : ''}`}>
                <label htmlFor="email">E-POSTA ADRESİ</label>
                <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="ornek@email.com"
                    value={formData.email}
                    onChange={onChange}
                    onBlur={() => onBlur('email')}
                    autoComplete="email"
                />
                {renderError('email')}
            </div>

            <div className={`input-group ${fieldErrors.password ? 'has-error' : ''}`}>
                <label htmlFor="password">ŞİFRE</label>
                <input
                    id="password"
                    type="password"
                    name="password"
                    placeholder="En az 8 karakter"
                    value={formData.password}
                    onChange={onChange}
                    onBlur={() => onBlur('password')}
                    autoComplete="new-password"
                />
                {renderError('password')}
                <ul className="password-checklist">
                    <li className={passwordChecks.length ? 'ok' : ''}>En az 8 karakter</li>
                    <li className={passwordChecks.upper ? 'ok' : ''}>En az bir büyük harf</li>
                    <li className={passwordChecks.lower ? 'ok' : ''}>En az bir küçük harf</li>
                    <li className={passwordChecks.digit ? 'ok' : ''}>En az bir rakam</li>
                </ul>
            </div>

            <div className={`input-group ${fieldErrors.confirmPassword ? 'has-error' : ''}`}>
                <label htmlFor="confirmPassword">ŞİFRE TEKRAR</label>
                <input
                    id="confirmPassword"
                    type="password"
                    name="confirmPassword"
                    placeholder="Şifrenizi tekrar girin"
                    value={formData.confirmPassword}
                    onChange={onChange}
                    onBlur={() => onBlur('confirmPassword')}
                    autoComplete="new-password"
                />
                {renderError('confirmPassword')}
            </div>

            <div className={`terms-group ${fieldErrors.termsAccepted ? 'has-error' : ''}`}>
                <input
                    id="termsAccepted"
                    type="checkbox"
                    name="termsAccepted"
                    checked={formData.termsAccepted}
                    onChange={onChange}
                />
                <label htmlFor="termsAccepted">{termsLabel}</label>
            </div>
            {renderError('termsAccepted')}
        </>
    );
}
