import { supabase } from '../lib/supabase'
import Marketplace from '../components/Marketplace'

export default async function Home() {
	const { data: participants, error } = await supabase
		.from('participants')
		.select('*')
		.order('price', { ascending: false })

	const players = participants || []

	return (
		<main className="min-h-screen bg-gray-900 text-white p-8">
			<div className="text-center mb-8">
				<h1 className="text-3xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
					BBB Fantasy 🏆
				</h1>
				<p className="text-gray-400 mt-2">Monte seu time com C$ 1000</p>
			</div>

			<Marketplace players={players} />
		</main>
	)
}