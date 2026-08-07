import { Navbar } from './Navbar';

interface LayoutProps {
    children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
    return (
        <div className="min-h-screen bg-dark text-white flex flex-col">
            <Navbar />
            <main className="flex-grow container mx-auto px-4 py-8">
                {children}
            </main>
            <footer className="border-t border-white/10 py-8 bg-dark-lighter">
                <div className="container mx-auto px-4 text-center text-gray-400">
                    <p>&copy; 2024 Pitch Perfect Slots. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
