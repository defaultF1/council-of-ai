import { Menu, X } from 'lucide-react';
import './Header.css';

interface HeaderProps {
    title?: string;
    subtitle?: string;
    showMobileMenu?: boolean;
    onMobileMenuToggle?: () => void;
    isMobileMenuOpen?: boolean;
}

export function Header({
    title,
    subtitle,
    showMobileMenu = false,
    onMobileMenuToggle,
    isMobileMenuOpen
}: HeaderProps) {
    return (
        <header className="header">
            <div className="header-content">
                {showMobileMenu && (
                    <button className="mobile-menu-btn" onClick={onMobileMenuToggle}>
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                )}

                <div className="header-title-section">
                    {title && <h1 className="header-title">{title}</h1>}
                    {subtitle && <p className="header-subtitle">{subtitle}</p>}
                </div>
            </div>
        </header>
    );
}
