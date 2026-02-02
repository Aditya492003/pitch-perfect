import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Menu, X, Trophy, LogOut } from 'lucide-react';
import { useState } from 'react';

export function Navbar() {
    const { user, logout, isAuthenticated, isOwner } = useAuth();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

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

                    {isAuthenticated ? (
                        <div className="flex items-center space-x-4">
                            <Link to={isOwner ? "/owner/dashboard" : "/player/dashboard"}>
                                <Button variant="ghost" className="flex items-center space-x-2">
                                    {user?.avatar && (
                                        <img src={user.avatar} alt={user.name} className="h-6 w-6 rounded-full border border-primary" />
                                    )}
                                    <span>{user?.name}</span>
                                </Button>
                            </Link>
                            <Button variant="outline" size="sm" onClick={handleLogout}>
                                <LogOut className="h-4 w-4" />
                            </Button>
                        </div>
                    ) : (
                        <div className="flex items-center space-x-4">
                            <Link to="/login">
                                <Button variant="ghost">Login</Button>
                            </Link>
                            <Link to="/signup">
                                <Button>Sign Up</Button>
                            </Link>
                        </div>
                    )}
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
                    {isAuthenticated ? (
                        <>
                            <Link
                                to={isOwner ? "/owner/dashboard" : "/player/dashboard"}
                                className="block text-gray-300 hover:text-primary"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Dashboard
                            </Link>
                            <button onClick={() => { handleLogout(); setIsMenuOpen(false); }} className="block text-red-400">
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="block text-gray-300" onClick={() => setIsMenuOpen(false)}>Login</Link>
                            <Link to="/signup" className="block text-primary" onClick={() => setIsMenuOpen(false)}>Sign Up</Link>
                        </>
                    )}
                </div>
            )}
        </nav>
    );
}
