import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Calendar, Users, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import { useUser } from '@clerk/clerk-react';
import { Navigate } from 'react-router-dom';

export function Landing() {
    const { isLoaded, isSignedIn, user } = useUser();

    if (isLoaded && isSignedIn) {
        const role = user.publicMetadata?.role as string;
        if (role === 'owner') return <Navigate to="/owner/dashboard" replace />;
        if (role === 'player') return <Navigate to="/player/dashboard" replace />;
        return <Navigate to="/onboarding" replace />;
    }

    return (
        <div className="space-y-20 pb-20">
            {/* Hero Section */}
            <section className="relative flex items-center justify-center py-20 md:py-32">
                <div className="text-center space-y-6 max-w-4xl mx-auto px-4 z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter text-white">
                            BOOK YOUR <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-green-300">TURF</span> <br />
                            OWN THE <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-orange-400">GAME</span>
                        </h1>
                    </motion.div>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="text-xl text-gray-400 max-w-2xl mx-auto"
                    >
                        The ultimate multi-sport booking platform. Find nearby arenas, challenge friends, and track your stats like a pro.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
                    >
                        <Link to="/turfs">
                            <Button size="lg" className="w-full sm:w-auto text-lg">
                                Book a Slot
                            </Button>
                        </Link>
                        <Link to="/signup?role=owner">
                            <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg">
                                List Your Turf
                            </Button>
                        </Link>
                    </motion.div>
                </div>

                {/* Background Decorative Elements */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -z-0 pointer-events-none" />
            </section>

            {/* Features Grid */}
            <section className="grid md:grid-cols-3 gap-8 container mx-auto px-4">
                <FeatureCard
                    icon={<Calendar className="h-10 w-10 text-primary" />}
                    title="Instant Booking"
                    description="Real-time slot availability. Book football, cricket, or badminton courts in seconds."
                />
                <FeatureCard
                    icon={<Activity className="h-10 w-10 text-secondary" />}
                    title="Track Stats"
                    description="Record goals, wins, and matches. Climb the leaderboard and show off your skills."
                />
                <FeatureCard
                    icon={<Users className="h-10 w-10 text-accent" />}
                    title="Community"
                    description="Find opponents, join open games, and build your dream team."
                />
            </section>

            {/* CTA Section */}
            <section className="bg-gradient-to-r from-dark-lighter to-dark p-12 rounded-2xl border border-white/5 text-center mx-4">
                <h2 className="text-3xl font-bold mb-4">Ready to Play?</h2>
                <p className="text-gray-400 mb-8">Join thousands of players and turf owners on Pitch Perfect Slots.</p>
                <Link to="/login">
                    <Button size="lg" variant="secondary">Get Started Now</Button>
                </Link>
            </section>
        </div>
    );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
    return (
        <div className="p-8 rounded-xl bg-white/5 border border-white/10 hover:border-primary/50 transition-colors">
            <div className="mb-4">{icon}</div>
            <h3 className="text-xl font-bold mb-2">{title}</h3>
            <p className="text-gray-400">{description}</p>
        </div>
    );
}
