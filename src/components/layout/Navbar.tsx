import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Menu, X, Trophy } from 'lucide-react';
import { useState } from 'react';
import { SignedIn, SignedOut, UserButton } from '@clerk/clerk-react';

export function Navbar() {
    const { isOwner } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <nav className="border-b border-white/10 bg-dark/80 backdrop-blur-md sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="flex items-center space-x-2">
                    <Trophy className="h-8 w-8 text-primary" />
                    <span className="text-xl font-bold tracking-tight text-white">
                        PITCH<span className="text-primary">PERFECT</span>
                    </span>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center space-x-8">
                    <Link to="/turfs" className="text-gray-300 hover:text-primary transition-colors font-medium">
                        Find Turfs
                    </Link>
                    <Link to="/about" className="text-gray-300 hover:text-primary transition-colors font-medium">
                        About
                    </Link>

                    <SignedIn>
                        <div className="flex items-center space-x-4">
                            <Link to={isOwner ? "/owner/dashboard" : "/player/dashboard"}>
                                <Button variant="ghost">Dashboard</Button>
                            </Link>
                            <UserButton afterSignOutUrl="/" />
                        </div>
                    </SignedIn>
                    <SignedOut>
                        <div className="flex items-center space-x-4">
                            <Link to="/login">
                                <Button variant="ghost">Login</Button>
                            </Link>
                            <Link to="/signup">
                                <Button>Sign Up</Button>
                            </Link>
                        </div>
                    </SignedOut>
                </div>

                {/* Mobile Menu Toggle */}
                <div className="md:hidden">
                    <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white">
                        {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden bg-dark border-t border-white/10 p-4 space-y-4">
                    <Link to="/turfs" className="block text-gray-300 hover:text-primary" onClick={() => setIsMenuOpen(false)}>
                        Find Turfs
                    </Link>
                    <SignedIn>
                        <Link
                            to={isOwner ? "/owner/dashboard" : "/player/dashboard"}
                            className="block text-gray-300 hover:text-primary"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Dashboard
                        </Link>
                        <div className="pt-2">
                            <UserButton afterSignOutUrl="/" />
                        </div>
                    </SignedIn>
                    <SignedOut>
                        <Link to="/login" className="block text-gray-300" onClick={() => setIsMenuOpen(false)}>Login</Link>
                        <Link to="/signup" className="block text-primary" onClick={() => setIsMenuOpen(false)}>Sign Up</Link>
                    </SignedOut>
                </div>
            )}
        </nav>
    );
}
