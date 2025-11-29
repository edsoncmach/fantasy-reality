'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'

type Participant = { id: number; name: string; price: number; }
type ScoutRule = { slug: string; label: string; points: number; type: string; }

export default function AdminPage() {
    const [participants, setParticipants] = useState<Participant[]>([])
    const [rules, setRules] = useState<ScoutRule[]>([])

    const [selectedPlayerId, setSelectedPlayerId] = useState<string>('')
    const [selectedRuleSlug, setSelectedRuleSlug] = useState<string>('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        const { data: p } = await supabase.from('participants').select('*').order('name')
        const { data: r } = await supabase.from('scouts_rules').select('*')
        if (p) setParticipants(p)
        if (r) setRules(r)
    }

    async function handleApplyScout() {
        if (!selectedPlayerId || !selectedRuleSlug) {
            alert('Selecione um Jogador e uma Regra!')
            return
        }

        setLoading(true)
        const playerID = parseInt(selectedPlayerId)

        const rule = rules.find(r => r.slug === selectedRuleSlug)
        if (!rule) return

        await supabase.from('match_events').insert({
            participant_id: playerID,
            scout_slug: selectedRuleSlug
        })

        const { data: teamsToUpdate } = await supabase
            .from('user_teams')
            .select('id, total_points')
            .or(`slot1.eq.${playerID},slot2.eq.${playerID},slot3.eq.${playerID},slot4.eq.${playerID},slot5.eq.${playerID}`)

        if (teamsToUpdate && teamsToUpdate.length > 0) {
            for (const team of teamsToUpdate) {
                const newScore = (team.total_points || 0) + rule.points

                await supabase
                    .from('user_teams')
                    .update({ total_points: newScore })
                    .eq('id', team.id)
            }
            alert(`SUCESSO! ${teamsToUpdate.length} times pontuaram com ${rule.points} pts! 🎯`)
        } else {
            alert('Evento salvo, mas ninguém tinha esse jogador escalado. Nenhum ponto somado.')
        }

        setLoading(false)
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8 pb-20">
            <h1 className="text-3xl font-bold text-red-500 mb-8">Painel do Diretor (Admin) 🎬</h1>

            <div className="bg-gray-800 p-6 rounded-xl border border-yellow-500/50 mb-10 shadow-lg shadow-yellow-900/20">
                <h2 className="text-xl font-bold text-yellow-400 mb-4">⚡ Lançar Evento (Pontuação)</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <select
                        className="bg-gray-900 border border-gray-600 p-3 rounded text-white"
                        value={selectedPlayerId}
                        onChange={(e) => setSelectedPlayerId(e.target.value)}
                    >
                        <option value="">Selecione o Jogador...</option>
                        {participants.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>

                    <select
                        className="bg-gray-900 border border-gray-600 p-3 rounded text-white"
                        value={selectedRuleSlug}
                        onChange={(e) => setSelectedRuleSlug(e.target.value)}
                    >
                        <option value="">O que aconteceu?</option>
                        {rules.map(r => (
                            <option key={r.slug} value={r.slug}>
                                {r.label} ({r.points > 0 ? '+' : ''}{r.points} pts)
                            </option>
                        ))}
                    </select>

                    <button
                        onClick={handleApplyScout}
                        disabled={loading}
                        className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold p-3 rounded transition flex justify-center items-center"
                    >
                        {loading ? 'Processando...' : 'CONFIRMAR EVENTO 🚀'}
                    </button>
                </div>
                <p className="text-xs text-gray-400">Isso vai atualizar automaticamente o ranking de todos os usuários que escalaram esse jogador.</p>
            </div>

            <h3 className="text-lg font-bold text-gray-400 mb-4">Gerenciar Preços</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {participants.map((p) => (
                    <div key={p.id} className="flex items-center justify-between bg-gray-800 p-4 rounded border border-gray-700">
                        <div>
                            <p className="font-bold">{p.name}</p>
                            <p className="text-sm text-gray-400">C$ {p.price}</p>
                        </div>

                        <span className="text-xs bg-gray-700 px-2 py-1 rounded">ID: {p.id}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}