import { Trophy, Globe, Heart } from 'lucide-react';

export function About() {
    return (
        <div className="space-y-12 py-12 animate-in fade-in duration-500">
            <div className="text-center max-w-2xl mx-auto space-y-4">
                <h1 className="text-4xl font-bold text-white">About Pitch Perfect</h1>
                <p className="text-gray-400 text-lg">
                    We are on a mission to make sports accessible to everyone. Whether you're a weekend warrior or a pro in the making, we connect you with the best turfs in town.
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                <Card
                    icon={<Globe className="h-8 w-8 text-primary" />}
                    title="Wide Network"
                    description="Access hundreds of premium turfs across the city with real-time availability."
                />
                <Card
                    icon={<Trophy className="h-8 w-8 text-secondary" />}
                    title="Competitive Play"
                    description="Track your stats, climb leaderboards, and organize tournaments with ease."
                />
                <Card
                    icon={<Heart className="h-8 w-8 text-accent" />}
                    title="Community First"
                    description="Join a vibrant community of sports enthusiasts. Find teammates and opponents."
                />
            </div>
        </div>
    );
}

function Card({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
    return (
        <div className="p-8 rounded-xl bg-dark-lighter border border-white/5 text-center hover:border-primary/30 transition-colors">
            <div className="inline-flex p-4 rounded-full bg-white/5 mb-4">{icon}</div>
            <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
            <p className="text-gray-400">{description}</p>
        </div>
    );
}
