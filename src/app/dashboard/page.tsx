'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Dumbbell, 
  Apple, 
  Camera, 
  MessageCircle, 
  TrendingUp, 
  Users, 
  MessageSquare,
  LogOut,
  User,
  Calendar,
  Target
} from 'lucide-react'
import WorkoutTab from './components/WorkoutTab'
import NutritionTab from './components/NutritionTab'
import NutriScanTab from './components/NutriScanTab'
import ChatTab from './components/ChatTab'
import ProgressTab from './components/ProgressTab'
import CommunityTab from './components/CommunityTab'
import FeedbackTab from './components/FeedbackTab'

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [userGoals, setUserGoals] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadUserData()
  }, [])

  const loadUserData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/')
        return
      }

      setUser(user)

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      setProfile(profileData)

      const { data: goalsData } = await supabase
        .from('user_goals')
        .select('*')
        .eq('user_id', user.id)
        .single()

      setUserGoals(goalsData)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="text-center">
          <Dumbbell className="w-16 h-16 text-blue-600 animate-pulse mx-auto mb-4" />
          <p className="text-lg text-gray-600 dark:text-gray-300">Carregando...</p>
        </div>
      </div>
    )
  }

  const goalLabels: Record<string, string> = {
    perda_peso: 'Perda de Peso',
    ganho_massa: 'Ganho de Massa',
    resistencia: 'Resistência'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-xl">
                <Dumbbell className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Fit PRO
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Olá, {profile?.full_name || 'Atleta'}!
                </p>
              </div>
            </div>
            <Button
              onClick={handleSignOut}
              variant="outline"
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* User Info Card */}
      <div className="container mx-auto px-4 py-6">
        <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{profile?.full_name}</h2>
                  <p className="text-blue-100">{user?.email}</p>
                </div>
              </div>
              {userGoals && (
                <div className="flex gap-6">
                  <div className="text-center">
                    <Target className="w-6 h-6 mx-auto mb-1" />
                    <p className="text-sm text-blue-100">Objetivo</p>
                    <p className="font-semibold">{goalLabels[userGoals.goal]}</p>
                  </div>
                  <div className="text-center">
                    <Calendar className="w-6 h-6 mx-auto mb-1" />
                    <p className="text-sm text-blue-100">Local</p>
                    <p className="font-semibold">
                      {userGoals.training_location === 'academia' ? 'Academia' : 'Casa'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-8">
        <Tabs defaultValue="workout" className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-7 gap-2 h-auto p-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <TabsTrigger value="workout" className="flex flex-col gap-1 py-3">
              <Dumbbell className="w-5 h-5" />
              <span className="text-xs">Treinos</span>
            </TabsTrigger>
            <TabsTrigger value="nutrition" className="flex flex-col gap-1 py-3">
              <Apple className="w-5 h-5" />
              <span className="text-xs">Nutrição</span>
            </TabsTrigger>
            <TabsTrigger value="nutriscan" className="flex flex-col gap-1 py-3">
              <Camera className="w-5 h-5" />
              <span className="text-xs">Nutri Scan</span>
            </TabsTrigger>
            <TabsTrigger value="chat" className="flex flex-col gap-1 py-3">
              <MessageCircle className="w-5 h-5" />
              <span className="text-xs">Chat IA</span>
            </TabsTrigger>
            <TabsTrigger value="progress" className="flex flex-col gap-1 py-3">
              <TrendingUp className="w-5 h-5" />
              <span className="text-xs">Progresso</span>
            </TabsTrigger>
            <TabsTrigger value="community" className="flex flex-col gap-1 py-3">
              <Users className="w-5 h-5" />
              <span className="text-xs">Comunidade</span>
            </TabsTrigger>
            <TabsTrigger value="feedback" className="flex flex-col gap-1 py-3">
              <MessageSquare className="w-5 h-5" />
              <span className="text-xs">Suporte</span>
            </TabsTrigger>
          </TabsList>

          <div className="mt-6">
            <TabsContent value="workout">
              <WorkoutTab userId={user?.id} />
            </TabsContent>
            <TabsContent value="nutrition">
              <NutritionTab userId={user?.id} />
            </TabsContent>
            <TabsContent value="nutriscan">
              <NutriScanTab userId={user?.id} />
            </TabsContent>
            <TabsContent value="chat">
              <ChatTab userId={user?.id} />
            </TabsContent>
            <TabsContent value="progress">
              <ProgressTab userId={user?.id} userGoals={userGoals} />
            </TabsContent>
            <TabsContent value="community">
              <CommunityTab userId={user?.id} profile={profile} />
            </TabsContent>
            <TabsContent value="feedback">
              <FeedbackTab userId={user?.id} />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  )
}
