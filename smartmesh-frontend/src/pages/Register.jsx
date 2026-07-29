import { useState } from 'react';
import API from '../services/api';


export default function Register() {
    const [formData, setFormData] = useState({
        name: '',
        username: '',
        email: '',
        password: '',
        role: 'citizen'
    });

    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await API.post('/auth/register', formData);
            setMessage('Kayıt başarılı! Giriş sayfasına geçebilirsiniz.');
            console.log(response.data);
        } catch (error) {
            setMessage(error.response?.data?.hata || 'Kayıt sırasında bir hata oluştu.');
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
            <h2>Kayıt Ol</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input type="text" name="name" placeholder="Ad Soyad" value={formData.name} onChange={handleChange} required />
                <input type="text" name="username" placeholder="Kullanıcı Adı" value={formData.username} onChange={handleChange} required />
                <input type="email" name="email" placeholder="E-posta" value={formData.email} onChange={handleChange} required />
                <input type="password" name="password" placeholder="Şifre" value={formData.password} onChange={handleChange} required />
                
                <select name="role" value={formData.role} onChange={handleChange}>
                    <option value="citizen">Vatandaş (Citizen)</option>
                    <option value="admin">Admin</option>
                </select>

                <button type="submit" style={{ padding: '10px', background: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Kayıt Ol
                </button>
            </form>
            {message && <p style={{ marginTop: '15px', color: message.includes('başarılı') ? 'green' : 'red' }}>{message}</p>}
        </div>
    );
}