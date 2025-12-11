'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Dumbbell, Clock, Repeat, Timer, CheckCircle2 } from 'lucide-react'

interface WorkoutTabProps {
  userId: string
}

export default function WorkoutTab({ userId }: WorkoutTabProps) {
  const [workoutPlan, setWorkoutPlan] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(new Set())

  useEffect(() => {
    loadWorkoutPlan()
  }, [userId])

  const loadWorkoutPlan = async () => {
    try {
      const { data } = await supabase
        .from('workout_plans')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      setWorkoutPlan(data)
    } catch (error) {
      console.error('Erro ao carregar plano de treino:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleExercise = (exerciseId: string) => {
    const newCompleted = new Set(completedExercises)
    if (newCompleted.has(exerciseId)) {
      newCompleted.delete(exerciseId)
    } else {
      newCompleted.add(exerciseId)
    }
    setCompletedExercises(newCompleted)
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Dumbbell className="w-12 h-12 text-blue-600 animate-pulse mx-auto mb-4" />
          <p className="text-gray-600">Carregando seu plano de treino...</p>
        </CardContent>
      </Card>
    )
  }

  if (!workoutPlan) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Dumbbell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Nenhum plano de treino encontrado</p>
        </CardContent>
      </Card>
    )
  }

  const planData = workoutPlan.plan_data

  return (
    <div className="space-y-6">
      <Card className="border-2 border-blue-200 dark:border-blue-800">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Dumbbell className="w-6 h-6 text-blue-600" />
                Seu Plano de Treino
              </CardTitle>
              <CardDescription className="text-base mt-2">
                Semana {planData.semana} - Plano personalizado pela IA
              </CardDescription>
            </div>
            <Badge className="bg-blue-600 text-white text-sm px-4 py-2">
              {planData.dias?.length || 7} dias
            </Badge>
          </div>
        </CardHeader>
      </Card>

      <Accordion type="single" collapsible className="space-y-4">
        {planData.dias?.map((dia: any, diaIndex: number) => (
          <Card key={diaIndex} className="overflow-hidden border-2 hover:border-blue-400 transition-all">
            <AccordionItem value={`dia-${diaIndex}`} className="border-0">
              <AccordionTrigger className="px-6 py-4 hover:no-underline">
                <div className="flex items-center justify-between w-full pr-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                      {diaIndex + 1}
                    </div>
                    <div className="text-left">
                      <h3 className="text-lg font-semibold">{dia.dia}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{dia.foco}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="ml-4">
                    {dia.exercicios?.length || 0} exercícios
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="px-6 pb-6 space-y-4">
                  {dia.exercicios?.map((exercicio: any, exIndex: number) => {
                    const exerciseId = `${diaIndex}-${exIndex}`
                    const isCompleted = completedExercises.has(exerciseId)
                    
                    return (
                      <Card 
                        key={exIndex} 
                        className={`border-2 transition-all ${
                          isCompleted 
                            ? 'border-green-500 bg-green-50 dark:bg-green-950' 
                            : 'border-gray-200 dark:border-gray-700'
                        }`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="font-semibold text-lg">{exercicio.nome}</h4>
                                {isCompleted && (
                                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                                )}
                              </div>
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
                                <div className="flex items-center gap-2 text-sm">
                                  <Repeat className="w-4 h-4 text-blue-600" />
                                  <span className="text-gray-600 dark:text-gray-400">
                                    {exercicio.series} séries
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                  <Dumbbell className="w-4 h-4 text-purple-600" />
                                  <span className="text-gray-600 dark:text-gray-400">
                                    {exercicio.repeticoes} reps
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                  <Timer className="w-4 h-4 text-green-600" />
                                  <span className="text-gray-600 dark:text-gray-400">
                                    {exercicio.descanso}
                                  </span>
                                </div>
                              </div>
                              {exercicio.dicas && (
                                <p className="text-sm text-gray-600 dark:text-gray-400 italic">
                                  💡 {exercicio.dicas}
                                </p>
                              )}
                            </div>
                            <Button
                              onClick={() => toggleExercise(exerciseId)}
                              variant={isCompleted ? "default" : "outline"}
                              size="sm"
                              className={isCompleted ? "bg-green-600 hover:bg-green-700" : ""}
                            >
                              {isCompleted ? 'Feito' : 'Marcar'}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Card>
        ))}
      </Accordion>
    </div>
  )
}
