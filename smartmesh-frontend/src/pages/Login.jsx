import { useState } from 'react';
import API from '../services/api';

export default function Login() {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await API.post('/auth/login', formData);
            setMessage('Giriş başarılı!');
            // Backend'den dönen JWT Token'ı localStorage'a kaydediyoruz
            localStorage.setItem('token', response.data.token);
            console.log('Token kaydedildi:', response.data.token);
        } catch (error) {
            setMessage(error.response?.data?.hata || 'Giriş yapılırken bir hata oluştu.');
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
            <h2>Giriş Yap</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input type="email" name="email" placeholder="E-posta" value={formData.email} onChange={handleChange} required />
                <input type="password" name="password" placeholder="Şifre" value={formData.password} onChange={handleChange} required />
                
                <button type="submit" style={{ padding: '10px', background: '#28a745', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Giriş Yap
                </button>
            </form>
            {message && <p style={{ marginTop: '15px', color: message.includes('başarılı') ? 'green' : 'red' }}>{message}</p>}
        </div>
    );
}