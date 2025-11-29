'use client'

import { useState } from 'react'
import { supabase } from '../lib/supabase'

type Participant = {
    id: number
    name: string
    price: number
    avatar_url: string | null
    status: string
}

export default function Marketplace({ players }: { players: Participant[] }) {
    const [myTeam, setMyTeam] = useState<Participant[]>([])
    const [budget, setBudget] = useState(1000)
    const [ownerName, setOwnerName] = useState('')
    const [isSaving, setIsSaving] = useState(false)

    function togglePlayer(player: Participant) {
        const isSelected = myTeam.find((p) => p.id === player.id)

        if (isSelected) {
            setMyTeam(myTeam.filter((p) => p.id !== player.id))
            setBudget(budget + player.price)
        } else {
            if (myTeam.length >= 5) {
                alert('Seu time já está cheio (Máx 5)!')
                return
            }

            if (budget < player.price) {
                alert('Você não tem estalecas suficientes!')
                return
            }

            setMyTeam([...myTeam, player])
            setBudget(budget - player.price)
        }
    }

    async function handleSaveTeam() {
        if (!ownerName.trim()) {
            alert('Digite o nome do seu time/dono!')
            return
        }

        setIsSaving(true)

        const { error } = await supabase.from('user_teams').insert({
            owner_name: ownerName,
            slot1: myTeam[0].id,
            slot2: myTeam[1].id,
            slot3: myTeam[2].id,
            slot4: myTeam[3].id,
            slot5: myTeam[4].id,
            total_points: 0
        })

        if (error) {
            console.error(error)
            alert('Erro ao salvar time. Veja o console.')
        } else {
            alert('TIME ESCALADO COM SUCESSO! 🚀')
            setMyTeam([])
            setBudget(1000)
            setOwnerName('')
        }

        setIsSaving(false)
    }

    return (
        <div className="max-w-4xl mx-auto pb-20">

            <div className="sticky top-0 bg-gray-900/95 backdrop-blur border-b border-gray-700 p-4 mb-6 z-10 rounded-b-xl shadow-lg flex flex-col gap-4">

                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-gray-400 text-xs uppercase tracking-wide">Patrimônio</h2>
                        <p className="text-2xl font-bold text-yellow-400">C$ {budget}</p>
                    </div>
                    <div className="text-right">
                        <h2 className="text-gray-400 text-xs uppercase tracking-wide">Escalados</h2>
                        <p className={`text-2xl font-bold ${myTeam.length === 5 ? 'text-green-400' : 'text-white'}`}>
                            {myTeam.length}/5
                        </p>
                    </div>
                </div>

                {myTeam.length === 5 && (
                    <div className="flex gap-2 animate-pulse-once">
                        <input
                            type="text"
                            placeholder="Nome do seu Time..."
                            value={ownerName}
                            onChange={(e) => setOwnerName(e.target.value)}
                            className="flex-1 bg-gray-800 border border-gray-600 rounded px-4 py-2 text-white focus:outline-none focus:border-yellow-400"
                        />
                        <button
                            onClick={handleSaveTeam}
                            disabled={isSaving}
                            className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded font-bold transition disabled:opacity-50"
                        >
                            {isSaving ? 'Salvando...' : 'CONFIRMAR'}
                        </button>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {players.map((player) => {
                    const isSelected = myTeam.find((p) => p.id === player.id);

                    return (
                        <div
                            key={player.id}
                            onClick={() => togglePlayer(player)}
                            className={`
                cursor-pointer p-4 rounded-lg border transition relative select-none
                ${isSelected
                                    ? 'bg-green-900/30 border-green-500 ring-1 ring-green-500'
                                    : 'bg-gray-800 border-gray-700 hover:border-gray-500'
                                }
              `}
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="font-bold text-lg">{player.name}</h2>
                                    <p className="text-sm text-gray-400">Preço: C$ {player.price}</p>
                                </div>
                                {isSelected && (
                                    <span className="bg-green-500 text-black text-[10px] font-bold px-2 py-0.5 rounded-full">
                                        ESCALADO
                                    </span>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}