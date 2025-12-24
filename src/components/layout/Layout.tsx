import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { useHistory } from '../../hooks/useHistory';
import { useSettings } from '../../hooks/useSettings';
import './Layout.css';

export function Layout() {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(true); // Default to collapsed
    const [mobileOpen, setMobileOpen] = useState(false);
    const navigate = useNavigate();
    const { history, deleteSession, activeSessionId, setActiveSessionId } = useHistory();
    const { settings } = useSettings();

    const handleNewDebate = () => {
        setActiveSessionId(undefined);
        navigate('/debate');
    };

    const handleSelectDebate = (id: string) => {
        setActiveSessionId(id);
        navigate('/debate');
    };

    return (
        <div className="app-layout">
            <button
                className="mobile-menu-btn"
                onClick={() => setMobileOpen(true)}
            >
                <Menu size={24} />
            </button>

            <Sidebar
                isCollapsed={sidebarCollapsed}
                onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
                mobileOpen={mobileOpen}
                onMobileToggle={() => setMobileOpen(!mobileOpen)}
                history={history}
                onNewDebate={handleNewDebate}
                onSelectDebate={handleSelectDebate}
                onDeleteDebate={deleteSession}
                activeDebateId={activeSessionId}
                settings={settings}
            />
            <main
                className="main-content"
                style={{
                    marginLeft: sidebarCollapsed ? 72 : 280,
                }}
            >
                <Outlet />
                <footer className="app-footer">
                    Built with ❤️ by Akash Gaurav
                </footer>
            </main>
        </div>
    );
}
