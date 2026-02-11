import { createClient } from '@/utils/supabase/server'

export default async function HistorialTabla() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return null

    const { data: jornadas } = await supabase
        .from('jornadas')
        .select('*')
        .eq('user_id', user.id)
        .order('fecha', { ascending: false })
        .order('hora_inicio', { ascending: false })
        .limit(10)

    const formatDate = (dateString: string) => {
        if (!dateString) return '-'
        return new Date(dateString).toLocaleDateString()
    }

    const formatTime = (timeString: string | null) => {
        if (!timeString) return '-'
        if (timeString.includes('T')) {
            return new Date(timeString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
        return timeString.substring(0, 5)
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-800">Historial Reciente</h2>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                    <thead className="bg-gray-50 text-xs uppercase font-medium text-gray-500">
                        <tr>
                            <th className="px-6 py-3">Fecha</th>
                            <th className="px-6 py-3">Proyecto</th>
                            <th className="px-6 py-3">Entrada</th>
                            <th className="px-6 py-3">Salida</th>
                            <th className="px-6 py-3">Estado</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {jornadas?.map((jornada) => (
                            <tr key={jornada.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="px-6 py-4 font-medium text-gray-900">{formatDate(jornada.fecha)}</td>
                                <td className="px-6 py-4">{jornada.proyecto || '-'}</td>
                                <td className="px-6 py-4">{formatTime(jornada.hora_inicio)}</td>
                                <td className="px-6 py-4">{formatTime(jornada.hora_fin)}</td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
                    ${jornada.estado === 'finalizado' ? 'bg-green-100 text-green-800' :
                                            jornada.estado === 'activo' ? 'bg-blue-100 text-blue-800' :
                                                'bg-amber-100 text-amber-800'}`}>
                                        {jornada.estado}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {!jornadas?.length && (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                                    No hay registros recientes
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
