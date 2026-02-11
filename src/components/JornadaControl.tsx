'use client'

import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Play, Pause, Square, FastForward } from 'lucide-react'

type EstadoJornada = 'activo' | 'pausado' | 'finalizado' | null

interface Jornada {
    id: string
    estado: EstadoJornada
}

export default function JornadaControl() {
    const router = useRouter()
    const supabase = createClient()
    const [loading, setLoading] = useState(true)
    const [jornadaActual, setJornadaActual] = useState<Jornada | null>(null)

    // Fetch current active or paused jornada
    useEffect(() => {
        const fetchJornada = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) return

                // Check for jornada today that isn't finished (no end time)
                // Or strictly check state != 'finalizado' if that's more reliable in your logic
                // The prompt says "registro del día de hoy que no tenga hora_fin"
                const today = new Date().toISOString().split('T')[0]

                const { data, error } = await supabase
                    .from('jornadas')
                    .select('id, estado')
                    .eq('user_id', user.id)
                    .eq('fecha', today)
                    .is('hora_fin', null)
                    .maybeSingle()

                if (error && error.code !== 'PGRST116') {
                    console.error('Error fetching jornada:', error)
                }

                if (data) {
                    setJornadaActual(data)
                } else {
                    setJornadaActual(null)
                }
            } catch (error) {
                console.error('Error:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchJornada()
    }, [supabase])

    const handleIniciar = async () => {
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const today = new Date().toISOString().split('T')[0]
        const now = new Date().toLocaleTimeString('it-IT')

        const { data, error } = await supabase
            .from('jornadas')
            .insert({
                user_id: user.id,
                fecha: today,
                hora_inicio: now,
                estado: 'activo'
            })
            .select()
            .single()

        if (error) {
            console.error('Error starting jornada:', error)
            alert('Error al iniciar jornada')
        } else {
            setJornadaActual(data)
            router.refresh()
        }
        setLoading(false)
    }

    const handlePausar = async () => {
        if (!jornadaActual) return
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const nowISO = new Date().toISOString()

        // 1. Update jornada status
        const { error: jornadaError } = await supabase
            .from('jornadas')
            .update({ estado: 'pausado' })
            .eq('id', jornadaActual.id)

        // 2. Insert pause record
        const { error: pausaError } = await supabase
            .from('pausas')
            .insert({
                jornada_id: jornadaActual.id,
                user_id: user.id,
                inicio_pausa: nowISO
            })

        if (jornadaError || pausaError) {
            console.error('Error pausing:', jornadaError || pausaError)
        } else {
            setJornadaActual({ ...jornadaActual, estado: 'pausado' })
            router.refresh()
        }
        setLoading(false)
    }

    const handleReanudar = async () => {
        if (!jornadaActual) return
        setLoading(true)
        setLoading(true)
        const nowISO = new Date().toISOString()

        // 1. Update jornada status
        const { error: jornadaError } = await supabase
            .from('jornadas')
            .update({ estado: 'activo' })
            .eq('id', jornadaActual.id)

        // 2. Close last open pause
        // Find the open pause for this jornada
        const { data: openPause } = await supabase
            .from('pausas')
            .select('id')
            .eq('jornada_id', jornadaActual.id)
            .is('fin_pausa', null)
            .maybeSingle()

        if (openPause) {
            await supabase
                .from('pausas')
                .update({ fin_pausa: nowISO })
                .eq('id', openPause.id)
        }

        if (jornadaError) {
            console.error('Error resuming:', jornadaError)
        } else {
            setJornadaActual({ ...jornadaActual, estado: 'activo' })
            router.refresh()
        }
        setLoading(false)
    }

    const handleFinalizar = async () => {
        if (!jornadaActual) return
        setLoading(true)
        setLoading(true)
        const now = new Date().toLocaleTimeString('it-IT')

        const { error } = await supabase
            .from('jornadas')
            .update({
                estado: 'finalizado',
                hora_fin: now
            })
            .eq('id', jornadaActual.id)

        if (error) {
            console.error('Error finishing:', error)
        } else {
            setJornadaActual(null)
            router.refresh()
        }
        setLoading(false)
    }

    if (loading) return <div className="p-6 bg-white rounded-lg shadow animate-pulse h-24">Cargando...</div>

    return (
        <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100 mb-8">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Control de Jornada</h2>

            {!jornadaActual ? (
                <button
                    onClick={handleIniciar}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-sm"
                >
                    <Play className="w-5 h-5" />
                    Iniciar Jornada
                </button>
            ) : (
                <div className="flex items-center gap-4">
                    <div className="px-4 py-2 rounded-full text-sm font-medium bg-gray-100 border border-gray-200">
                        Estado: <span className={jornadaActual.estado === 'activo' ? 'text-green-600' : 'text-amber-600 uppercase'}>{jornadaActual.estado}</span>
                    </div>

                    {jornadaActual.estado === 'activo' && (
                        <>
                            <button
                                onClick={handlePausar}
                                className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors"
                            >
                                <Pause className="w-4 h-4" />
                                Pausar
                            </button>
                            <button
                                onClick={handleFinalizar}
                                className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 rounded-lg transition-colors"
                            >
                                <Square className="w-4 h-4" />
                                Finalizar
                            </button>
                        </>
                    )}

                    {jornadaActual.estado === 'pausado' && (
                        <button
                            onClick={handleReanudar}
                            className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 hover:bg-green-100 border border-green-200 rounded-lg transition-colors"
                        >
                            <FastForward className="w-4 h-4" />
                            Reanudar
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}
