'use client'

import { createClient } from '@/utils/supabase/client'
import { LogOut, User, LayoutDashboard, Clock } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function Sidebar() {
    const router = useRouter()
    const supabase = createClient()
    const [email, setEmail] = useState<string | null>(null)

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                setEmail(user.email ?? null)
            }
        }
        getUser()
    }, [supabase])

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.push('/login')
        router.refresh()
    }

    return (
        <div className="h-screen w-64 bg-gray-900 text-white flex flex-col">
            <div className="p-6">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Clock className="w-8 h-8 text-blue-500" />
                    Control Horario
                </h1>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-2">
                <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 bg-gray-800 rounded-lg text-blue-400 hover:bg-gray-700 transition-colors">
                    <LayoutDashboard className="w-5 h-5" />
                    Dashboard
                </Link>
                {/* Add more links here */}
            </nav>

            <div className="p-4 border-t border-gray-800">
                <div className="flex items-center gap-3 mb-4 px-2">
                    <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="text-sm overflow-hidden">
                        <p className="text-gray-200 truncate">{email || 'Cargando...'}</p>
                        <p className="text-gray-500 text-xs">Usuario</p>
                    </div>
                </div>

                <button
                    onClick={handleSignOut}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors text-sm font-medium"
                >
                    <LogOut className="w-4 h-4" />
                    Cerrar Sesión
                </button>
            </div>
        </div>
    )
}
