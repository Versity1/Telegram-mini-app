import { Outlet } from 'react-router-dom';
import TopNav from './TopNav';
import BottomNav from './BottomNav';

export default function Layout() {
    return (
        <div className="min-h-screen flex flex-col max-w-lg mx-auto bg-[var(--bg-primary)]">
            <TopNav />

            <main className="flex-1 px-4 py-4 pb-24 overflow-y-auto">
                <Outlet />
            </main>

            <BottomNav />
        </div>
    );
}
