import Link from 'next/link'

export default function Navbar() {
    return (
        <nav className="bg-gray-950 border-b border-gray-800 p-4">
            <div className="max-w-4xl mx-auto flex justify-between items-center">

                <Link href="/" className="text-xl font-bold text-white hover:text-yellow-400 transition">
                    👁️ BBB <span className="text-yellow-400">Fantasy</span>
                </Link>

                <div className="flex gap-6">
                    <Link href="/" className="text-gray-300 hover:text-white font-medium transition">
                        Montar Time
                    </Link>
                    <Link href="/ranking" className="text-gray-300 hover:text-white font-medium transition">
                        Ranking
                    </Link>
                    <Link href="/admin" className="text-red-900 hover:text-red-500 text-xs mt-1 transition">
                        (Admin)
                    </Link>
                </div>
            </div>
        </nav>
    )
}