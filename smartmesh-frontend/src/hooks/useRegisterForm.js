import { useState } from 'react';
import {
    formatPhoneDisplay,
    validateRegisterForm,
    buildRegisterPayload,
} from '../utils/registerValidation';

const INITIAL_FORM = {
    name: '',
    tcNo: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    termsAccepted: false,
};

export function useRegisterForm(role) {
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [fieldErrors, setFieldErrors] = useState({});
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const clearFieldError = (field) => {
        setFieldErrors((prev) => {
            if (!prev[field]) return prev;
            const next = { ...prev };
            delete next[field];
            return next;
        });
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        let nextValue = type === 'checkbox' ? checked : value;

        if (name === 'tcNo') {
            nextValue = value.replace(/\D/g, '').slice(0, 11);
        }

        if (name === 'phone') {
            nextValue = formatPhoneDisplay(value.replace(/[^\d\s]/g, ''));
        }

        setFormData((prev) => ({ ...prev, [name]: nextValue }));
        clearFieldError(name);
        if (message) setMessage('');
    };

    const handleBlur = (field) => {
        const errors = validateRegisterForm(formData);
        if (errors[field]) {
            setFieldErrors((prev) => ({ ...prev, [field]: errors[field] }));
        }
    };

    const validateAndBuildPayload = () => {
        const errors = validateRegisterForm(formData);
        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            setMessage('Lütfen formdaki hataları düzeltin.');
            return null;
        }

        return buildRegisterPayload(formData, role);
    };

    return {
        formData,
        fieldErrors,
        message,
        submitting,
        setMessage,
        setSubmitting,
        handleChange,
        handleBlur,
        validateAndBuildPayload,
    };
}
