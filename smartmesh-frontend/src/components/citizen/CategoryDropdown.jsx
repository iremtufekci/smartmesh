import { useEffect, useRef, useState } from 'react';
import './CategoryDropdown.css';

export default function CategoryDropdown({
    categories,
    value,
    onChange,
    loading = false,
    error = '',
    disabled = false,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);

    const selectedCategory = categories.find((cat) => String(cat.id) === String(value));

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (categoryId) => {
        onChange(String(categoryId));
        setIsOpen(false);
    };

    const isDisabled = disabled || loading || categories.length === 0;

    return (
        <div className="category-dropdown" ref={wrapperRef}>
            <button
                type="button"
                className={`category-dropdown-trigger${isOpen ? ' open' : ''}${isDisabled ? ' disabled' : ''}`}
                onClick={() => !isDisabled && setIsOpen((prev) => !prev)}
                disabled={isDisabled}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
            >
                <span>
                    {loading
                        ? 'Kategoriler yükleniyor...'
                        : selectedCategory?.name || 'Kategori Seçiniz'}
                </span>
                <span className="category-dropdown-arrow" aria-hidden="true">▾</span>
            </button>

            {isOpen && categories.length > 0 && (
                <ul className="category-dropdown-menu" role="listbox">
                    {categories.map((cat) => (
                        <li key={cat.id}>
                            <button
                                type="button"
                                role="option"
                                aria-selected={String(cat.id) === String(value)}
                                className={`category-dropdown-option${String(cat.id) === String(value) ? ' selected' : ''}`}
                                onClick={() => handleSelect(cat.id)}
                            >
                                {cat.name}
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {error && <p className="category-dropdown-error">{error}</p>}
        </div>
    );
}
