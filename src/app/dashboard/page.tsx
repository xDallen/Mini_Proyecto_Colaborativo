import JornadaControl from '@/components/JornadaControl'
import HistorialTabla from '@/components/HistorialTabla'

export default function DashboardPage() {
    return (
        <div className="space-y-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Panel de Control</h1>
                <p className="text-gray-500 mt-2">Gestiona tu tiempo y revisa tu actividad reciente.</p>
            </header>

            <JornadaControl />
            <HistorialTabla />
        </div>
    )
}
