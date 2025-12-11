import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
  dangerouslyAllowBrowser: true // Para uso no cliente
})

export { openai }

// Função para gerar plano de treino personalizado
export async function generateWorkoutPlan(userGoals: {
  goal: string
  training_location: string
  weight?: number
  height?: number
  age?: number
  gender?: string
  activity_level?: string
}) {
  const prompt = `Você é um personal trainer experiente. Crie um plano de treino semanal COMPLETO e DETALHADO para um brasileiro com as seguintes características:

Objetivo: ${userGoals.goal === 'perda_peso' ? 'Perda de peso' : userGoals.goal === 'ganho_massa' ? 'Ganho de massa muscular' : 'Aumento de resistência'}
Local de treino: ${userGoals.training_location === 'academia' ? 'Academia' : 'Casa'}
${userGoals.weight ? `Peso: ${userGoals.weight}kg` : ''}
${userGoals.height ? `Altura: ${userGoals.height}cm` : ''}
${userGoals.age ? `Idade: ${userGoals.age} anos` : ''}
${userGoals.gender ? `Gênero: ${userGoals.gender}` : ''}
${userGoals.activity_level ? `Nível de atividade: ${userGoals.activity_level}` : ''}

Crie um plano de treino para 7 dias da semana, incluindo:
- Exercícios específicos para cada dia
- Número de séries e repetições
- Tempo de descanso
- Dicas de execução
- Dias de descanso ativo ou completo

Retorne em formato JSON com a estrutura:
{
  "semana": 1,
  "dias": [
    {
      "dia": "Segunda-feira",
      "foco": "Peito e Tríceps",
      "exercicios": [
        {
          "nome": "Supino reto",
          "series": 4,
          "repeticoes": "10-12",
          "descanso": "60s",
          "dicas": "Mantenha os pés firmes no chão"
        }
      ]
    }
  ]
}`

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' }
  })

  return JSON.parse(response.choices[0].message.content || '{}')
}

// Função para gerar plano nutricional personalizado
export async function generateNutritionPlan(userGoals: {
  goal: string
  weight?: number
  height?: number
  age?: number
  gender?: string
  activity_level?: string
}) {
  const prompt = `Você é um nutricionista especializado em alimentação brasileira. Crie um plano nutricional semanal COMPLETO e DETALHADO para um brasileiro com as seguintes características:

Objetivo: ${userGoals.goal === 'perda_peso' ? 'Perda de peso' : userGoals.goal === 'ganho_massa' ? 'Ganho de massa muscular' : 'Aumento de resistência'}
${userGoals.weight ? `Peso: ${userGoals.weight}kg` : ''}
${userGoals.height ? `Altura: ${userGoals.height}cm` : ''}
${userGoals.age ? `Idade: ${userGoals.age} anos` : ''}
${userGoals.gender ? `Gênero: ${userGoals.gender}` : ''}
${userGoals.activity_level ? `Nível de atividade: ${userGoals.activity_level}` : ''}

Crie um plano nutricional para 7 dias da semana usando ALIMENTOS BRASILEIROS (arroz, feijão, frango, carne, peixe, frutas tropicais, tapioca, etc), incluindo:
- Café da manhã
- Lanche da manhã
- Almoço
- Lanche da tarde
- Jantar
- Ceia (opcional)

Para cada refeição, inclua:
- Alimentos específicos
- Quantidades aproximadas
- Calorias estimadas
- Macronutrientes (proteínas, carboidratos, gorduras)

Retorne em formato JSON com a estrutura:
{
  "semana": 1,
  "calorias_diarias_meta": 2000,
  "macros_diarios": {
    "proteinas": "150g",
    "carboidratos": "200g",
    "gorduras": "60g"
  },
  "dias": [
    {
      "dia": "Segunda-feira",
      "refeicoes": [
        {
          "tipo": "Café da manhã",
          "horario": "07:00",
          "alimentos": [
            {
              "nome": "Tapioca com queijo",
              "quantidade": "1 unidade média",
              "calorias": 250
            }
          ],
          "total_calorias": 400
        }
      ]
    }
  ]
}`

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' }
  })

  return JSON.parse(response.choices[0].message.content || '{}')
}

// Função para analisar imagem de alimento (Nutri Scan)
export async function analyzeFood(imageUrl: string) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Analise esta imagem de alimento e forneça informações nutricionais detalhadas em português brasileiro. 

Retorne em formato JSON com a estrutura:
{
  "alimentos_identificados": ["arroz", "feijão", "frango"],
  "porcao_estimada": "1 prato médio",
  "calorias_totais": 650,
  "macronutrientes": {
    "proteinas": "45g",
    "carboidratos": "80g",
    "gorduras": "15g"
  },
  "micronutrientes": {
    "fibras": "12g",
    "sodio": "800mg"
  },
  "avaliacao": "Refeição balanceada com boa quantidade de proteínas",
  "sugestoes": ["Adicione mais vegetais", "Reduza a quantidade de sal"]
}`
          },
          {
            type: 'image_url',
            image_url: { url: imageUrl }
          }
        ]
      }
    ],
    response_format: { type: 'json_object' }
  })

  return JSON.parse(response.choices[0].message.content || '{}')
}

// Função para chat com IA sobre fitness
export async function chatWithAI(messages: Array<{ role: 'user' | 'assistant', content: string }>) {
  const systemMessage = {
    role: 'system' as const,
    content: `Você é um assistente virtual especializado em fitness, nutrição e saúde. 
Você ajuda usuários brasileiros com dúvidas sobre treinos, alimentação, suplementação e hábitos saudáveis.
Seja amigável, motivador e forneça informações baseadas em evidências científicas.
Use linguagem simples e acessível.`
  }

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [systemMessage, ...messages]
  })

  return response.choices[0].message.content
}
