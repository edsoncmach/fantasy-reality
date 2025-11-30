'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type Participant = {
    id: number
    name: string
    price: number
    avatar_url: string | null
    status: string
}

type SavedTeam = {
    id: number
    owner_name: string
    total_points: number
    slot1: number
    slot2: number
    slot3: number
    slot4: number
    slot5: number
}

export default function Marketplace({ players }: { players: Participant[] }) {
    // Estados de criação
    const [myTeam, setMyTeam] = useState<Participant[]>([])
    const [budget, setBudget] = useState(1000)
    const [ownerName, setOwnerName] = useState('')
    const [isSaving, setIsSaving] = useState(false)

    // Estados de visualização
    const [existingTeam, setExistingTeam] = useState<SavedTeam | null>(null)
    const [loadingTeam, setLoadingTeam] = useState(true)

    // Verifica se já existe time salvo
    useEffect(() => {
        checkExistingTeam()
    }, [])

    async function checkExistingTeam() {
        const savedId = localStorage.getItem('fantasy_team_id')

        if (savedId) {
            const { data } = await supabase
                .from('user_teams')
                .select('*')
                .eq('id', savedId)
                .single()

            if (data) {
                setExistingTeam(data)
            }
        }

        setLoadingTeam(false)
    }

    function togglePlayer(player: Participant) {
        if (existingTeam) return

        const isSelected = myTeam.find((p) => p.id === player.id)

        if (isSelected) {
            setMyTeam(myTeam.filter((p) => p.id !== player.id))
            setBudget(budget + player.price)
        } else {
            if (myTeam.length >= 5) { alert('Time!'); return }
            if (budget < player.price) { alert('Sem grana!'); return }

            setMyTeam([...myTeam, player])
            setBudget(budget - player.price)
        }
    }

    async function handleSaveTeam() {
        if (!ownerName.trim()) { alert('Digite o nome!'); return }
        setIsSaving(true)

        const { data, error } = await supabase.from('user_teams').insert({
            owner_name: ownerName,
            slot1: myTeam[0].id,
            slot2: myTeam[1].id,
            slot3: myTeam[2].id,
            slot4: myTeam[3].id,
            slot5: myTeam[4].id,
            total_points: 0
        }).select().single()

        if (error) {
            alert('Erro ao salvar.')
        } else {
            localStorage.setItem('fantasy_team_id', data.id)
            setExistingTeam(data)
            alert('Time salvo! Agora compartilhe com a galera.')
        }

        setIsSaving(false)
    }

    function shareOnWhatsapp() {
        if (!existingTeam) return

        const text = `Fala galera! Criei meu time "${existingTeam.owner_name}" no BBB Fantasy. Já estou com ${existingTeam.total_points} pontos! 🏆 Crie o seu também:`
        const url = `https://wa.me/?text=${encodeURIComponent(text + ' ' + window.location.href)}`

        window.open(url, '_blank')
    }

    if (loadingTeam) return <div className="text-center p-10 text-white">Carregando seu time...</div>

    return (
        <div className="max-w-4xl mx-auto pb-20">

            <div className="sticky top-0 bg-gray-900/95 backdrop-blur border-b border-gray-700 p-4 mb-6 z-10 rounded-b-xl shadow-lg">

                {existingTeam ? (
                    <div className="text-center">
                        <h2 className="text-gray-400 text-sm uppercase">Você está no comando do:</h2>
                        <h1 className="text-2xl font-bold text-yellow-400 mb-2">{existingTeam.owner_name}</h1>
                        <div className="inline-block bg-gray-800 px-4 py-1 rounded-full border border-gray-600 mb-4">
                            Pontuação Total: <span className="text-white font-bold">{existingTeam.total_points}</span>
                        </div>

                        <button
                            onClick={shareOnWhatsapp}
                            className="block w-full md:w-auto mx-auto bg-green-500 hover:bg-green-600 text-black font-bold py-2 px-6 rounded-full transition flex items-center justify-center gap-2"
                        >
                            📲 Compartilhar no Zap
                        </button>
                    </div>
                ) : (
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-gray-400 text-xs uppercase">Patrimônio</h2>
                            <p className="text-2xl font-bold text-yellow-400">C$ {budget}</p>
                        </div>
                        {myTeam.length === 5 && (
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Nome do Time..."
                                    value={ownerName}
                                    onChange={(e) => setOwnerName(e.target.value)}
                                    className="w-32 md:w-48 bg-gray-800 border border-gray-600 rounded px-2 text-white"
                                />
                                <button
                                    onClick={handleSaveTeam}
                                    disabled={isSaving}
                                    className="bg-green-600 text-white px-4 py-1 rounded font-bold text-sm"
                                >
                                    {isSaving ? '...' : 'SALVAR'}
                                </button>
                            </div>
                        )}
                        <div className="text-right">
                            <h2 className="text-gray-400 text-xs uppercase">Escalados</h2>
                            <p className="text-white font-bold">{myTeam.length}/5</p>
                        </div>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {players.map((player) => {
                    let isSelected = false;

                    if (existingTeam) {
                        const slots = [existingTeam.slot1, existingTeam.slot2, existingTeam.slot3, existingTeam.slot4, existingTeam.slot5];
                        isSelected = slots.includes(player.id);
                    } else {
                        isSelected = !!myTeam.find((p) => p.id === player.id);
                    }

                    return (
                        <div
                            key={player.id}
                            onClick={() => togglePlayer(player)}
                            className={`
                p-4 rounded-lg border transition relative select-none
                ${isSelected
                                    ? 'bg-green-900/30 border-green-500 ring-1 ring-green-500'
                                    : existingTeam ? 'opacity-50 grayscale' : 'bg-gray-800 border-gray-700 cursor-pointer hover:border-gray-500'
                                }
              `}
                        >
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <img
                                        // MÁGICA AQUI: Usamos o nome do jogador como 'semente' para gerar o desenho
                                        src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${player.name}&backgroundColor=b6e3f4,c0aede,d1d4f9`}
                                        alt={player.name}
                                        className={`
      w-16 h-16 rounded-full object-cover border-2 bg-gray-700
      ${isSelected ? 'border-green-400' : 'border-gray-600'}
    `}
                                    />

                                    {isSelected && (
                                        <div className="absolute -bottom-1 -right-1 bg-green-500 text-black text-[10px] p-1 rounded-full border border-gray-900">
                                            ✅
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <h2 className="font-bold text-lg">{player.name}</h2>
                                    <p className="text-sm text-gray-400">C$ {player.price}</p>
                                </div>
                                {isSelected && (
                                    <div className="absolute top-2 right-2 bg-green-500 text-black text-[10px] font-bold px-2 py-1 rounded-full shadow-lg shadow-green-900/50">
                                        ESCALADO
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}