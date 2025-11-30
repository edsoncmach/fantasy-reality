import { supabase } from '../../lib/supabase'

function getMedal(index: number) {
    if (index === 0) return '🥇'
    if (index === 1) return '🥈'
    if (index === 2) return '🥉'
    return `${index + 1}º`
}

export default async function RankingPage() {
    const { data: teams, error } = await supabase
        .from('user_teams')
        .select('*')
        .order('total_points', { ascending: false })
        .limit(50)

    if (error) {
        return <div className="text-red-500 p-10">Erro ao carregar ranking.</div>
    }

    return (
        <main className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
            <div className="max-w-3xl mx-auto">
                <h1 className="text-3xl font-bold text-center mb-8 text-yellow-400">
                    Ranking Global 🌍
                </h1>

                <div className="bg-gray-800 rounded-xl overflow-hidden shadow-2xl border border-gray-700">

                    <div className="grid grid-cols-12 bg-gray-900/50 p-4 text-gray-400 text-sm font-bold uppercase tracking-wider">
                        <div className="col-span-2 text-center">Pos</div>
                        <div className="col-span-7">Time / Dono</div>
                        <div className="col-span-3 text-right">Pontos</div>
                    </div>

                    {teams?.map((team, index) => (
                        <div
                            key={team.id}
                            className={`
                grid grid-cols-12 p-4 border-t border-gray-700 items-center hover:bg-white/5 transition
                ${index === 0 ? 'bg-yellow-900/20' : ''} 
              `}
                        >
                            <div className="col-span-2 text-center font-bold text-xl">
                                {getMedal(index)}
                            </div>

                            <div className="col-span-7 flex items-center gap-3">

                                {/* Avatar do Time (Gerado pelo nome do time) */}
                                <img
                                    src={`https://api.dicebear.com/7.x/identicon/svg?seed=${team.owner_name}`}
                                    alt="Avatar"
                                    className="w-10 h-10 rounded bg-gray-700"
                                />

                                <div className="overflow-hidden">
                                    <p className="font-bold text-lg text-white truncate">{team.owner_name}</p>
                                    <p className="text-xs text-gray-500">ID: {team.id}</p>
                                </div>
                            </div>

                            <div className="col-span-3 text-right">
                                <span className="bg-gray-900 text-yellow-400 px-3 py-1 rounded-full font-bold shadow-inner">
                                    {team.total_points}
                                </span>
                            </div>
                        </div>
                    ))}

                    {teams?.length === 0 && (
                        <div className="p-10 text-center text-gray-500">
                            Nenhum time escalado ainda. Seja o primeiro!
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}