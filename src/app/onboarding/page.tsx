'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { generateWorkoutPlan, generateNutritionPlan } from '@/lib/openai'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Target, Home, Dumbbell, Loader2 } from 'lucide-react'

export default function OnboardingPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    goal: '',
    training_location: '',
    weight: '',
    height: '',
    age: '',
    gender: '',
    activity_level: ''
  })

  const handleSubmit = async () => {
    setLoading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Usuário não autenticado')

      // Salvar objetivos do usuário
      const { error: goalsError } = await supabase.from('user_goals').insert({
        user_id: user.id,
        goal: formData.goal,
        training_location: formData.training_location,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        height: formData.height ? parseFloat(formData.height) : null,
        age: formData.age ? parseInt(formData.age) : null,
        gender: formData.gender || null,
        activity_level: formData.activity_level || null
      })

      if (goalsError) throw goalsError

      // Gerar plano de treino com IA
      const workoutPlan = await generateWorkoutPlan({
        goal: formData.goal,
        training_location: formData.training_location,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        height: formData.height ? parseFloat(formData.height) : undefined,
        age: formData.age ? parseInt(formData.age) : undefined,
        gender: formData.gender || undefined,
        activity_level: formData.activity_level || undefined
      })

      // Salvar plano de treino
      await supabase.from('workout_plans').insert({
        user_id: user.id,
        plan_data: workoutPlan,
        week_number: 1,
        is_active: true
      })

      // Gerar plano nutricional com IA
      const nutritionPlan = await generateNutritionPlan({
        goal: formData.goal,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        height: formData.height ? parseFloat(formData.height) : undefined,
        age: formData.age ? parseInt(formData.age) : undefined,
        gender: formData.gender || undefined,
        activity_level: formData.activity_level || undefined
      })

      // Salvar plano nutricional
      await supabase.from('nutrition_plans').insert({
        user_id: user.id,
        plan_data: nutritionPlan,
        week_number: 1,
        is_active: true
      })

      router.push('/dashboard')
    } catch (error: any) {
      console.error('Erro ao salvar dados:', error)
      alert('Erro ao processar seus dados. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 px-4">
      <div className="container mx-auto max-w-2xl">
        <Card className="shadow-2xl border-2">
          <CardHeader>
            <CardTitle className="text-3xl text-center bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Configure Seu Perfil
            </CardTitle>
            <CardDescription className="text-center text-base">
              Etapa {step} de 2 - Vamos personalizar sua experiência
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {step === 1 && (
              <>
                {/* Objetivo */}
                <div className="space-y-3">
                  <Label className="text-lg font-semibold flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-600" />
                    Qual é o seu objetivo principal?
                  </Label>
                  <RadioGroup
                    value={formData.goal}
                    onValueChange={(value) => setFormData({ ...formData, goal: value })}
                    className="space-y-3"
                  >
                    <div className="flex items-center space-x-3 border-2 rounded-lg p-4 hover:border-blue-500 transition-all cursor-pointer">
                      <RadioGroupItem value="perda_peso" id="perda_peso" />
                      <Label htmlFor="perda_peso" className="cursor-pointer flex-1">
                        <div className="font-semibold">Perda de Peso</div>
                        <div className="text-sm text-gray-500">Emagrecer e definir o corpo</div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 border-2 rounded-lg p-4 hover:border-purple-500 transition-all cursor-pointer">
                      <RadioGroupItem value="ganho_massa" id="ganho_massa" />
                      <Label htmlFor="ganho_massa" className="cursor-pointer flex-1">
                        <div className="font-semibold">Ganho de Massa Muscular</div>
                        <div className="text-sm text-gray-500">Hipertrofia e força</div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 border-2 rounded-lg p-4 hover:border-green-500 transition-all cursor-pointer">
                      <RadioGroupItem value="resistencia" id="resistencia" />
                      <Label htmlFor="resistencia" className="cursor-pointer flex-1">
                        <div className="font-semibold">Resistência</div>
                        <div className="text-sm text-gray-500">Condicionamento físico e stamina</div>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Local de Treino */}
                <div className="space-y-3">
                  <Label className="text-lg font-semibold flex items-center gap-2">
                    <Dumbbell className="w-5 h-5 text-purple-600" />
                    Onde você prefere treinar?
                  </Label>
                  <RadioGroup
                    value={formData.training_location}
                    onValueChange={(value) => setFormData({ ...formData, training_location: value })}
                    className="space-y-3"
                  >
                    <div className="flex items-center space-x-3 border-2 rounded-lg p-4 hover:border-blue-500 transition-all cursor-pointer">
                      <RadioGroupItem value="academia" id="academia" />
                      <Label htmlFor="academia" className="cursor-pointer flex-1">
                        <div className="font-semibold">Academia</div>
                        <div className="text-sm text-gray-500">Acesso a equipamentos completos</div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 border-2 rounded-lg p-4 hover:border-purple-500 transition-all cursor-pointer">
                      <RadioGroupItem value="casa" id="casa" />
                      <Label htmlFor="casa" className="cursor-pointer flex-1">
                        <div className="font-semibold">Em Casa</div>
                        <div className="text-sm text-gray-500">Treinos com peso corporal e mínimo equipamento</div>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <Button
                  onClick={() => setStep(2)}
                  disabled={!formData.goal || !formData.training_location}
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg"
                >
                  Próxima Etapa
                </Button>
              </>
            )}

            {step === 2 && (
              <>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="weight">Peso (kg)</Label>
                    <Input
                      id="weight"
                      type="number"
                      placeholder="70"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      className="h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="height">Altura (cm)</Label>
                    <Input
                      id="height"
                      type="number"
                      placeholder="170"
                      value={formData.height}
                      onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                      className="h-11"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="age">Idade</Label>
                    <Input
                      id="age"
                      type="number"
                      placeholder="25"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      className="h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gênero</Label>
                    <Select
                      value={formData.gender}
                      onValueChange={(value) => setFormData({ ...formData, gender: value })}
                    >
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="masculino">Masculino</SelectItem>
                        <SelectItem value="feminino">Feminino</SelectItem>
                        <SelectItem value="outro">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="activity_level">Nível de Atividade Física</Label>
                  <Select
                    value={formData.activity_level}
                    onValueChange={(value) => setFormData({ ...formData, activity_level: value })}
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Selecione seu nível" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sedentario">Sedentário (pouco ou nenhum exercício)</SelectItem>
                      <SelectItem value="leve">Leve (exercício 1-3 dias/semana)</SelectItem>
                      <SelectItem value="moderado">Moderado (exercício 3-5 dias/semana)</SelectItem>
                      <SelectItem value="intenso">Intenso (exercício 6-7 dias/semana)</SelectItem>
                      <SelectItem value="muito_intenso">Muito Intenso (atleta/trabalho físico)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={() => setStep(1)}
                    variant="outline"
                    className="flex-1 h-12"
                    disabled={loading}
                  >
                    Voltar
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Gerando seus planos...
                      </>
                    ) : (
                      'Finalizar'
                    )}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
