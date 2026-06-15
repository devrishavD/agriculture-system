'use client'

import { useState, useEffect } from 'react'
import { Brain, X, Droplet } from 'lucide-react'

interface SensorData {
  id: string
  timestamp: string
  soil_moisture: number
  rain_status: number
  humidity: number
  temperature: number
  temperature_from_bmp: number
  altitude: number
  air_pressure: number
  battery: number
}

const API_URL = 'http://localhost:5000'

export default function AIRecommendationScreen() {
  const [showInsights, setShowInsights] = useState(false)
  const [showWaterNeed, setShowWaterNeed] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState("")
  const [loadingAnswer, setLoadingAnswer] = useState(false)
  const [latestData, setLatestData] = useState<SensorData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(
          `${API_URL}/latest-sensor-data`
        )

        if (!response.ok) {
          throw new Error('Failed to fetch sensor data')
        }

        const result = await response.json()

        if (result.data && result.data.length > 0) {
          setLatestData(result.data[0])
        }
      } catch (error) {
        console.error('Sensor fetch error:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()

    const interval = setInterval(fetchData, 5000)

    return () => clearInterval(interval)
  }, [])

  const soilMoisture = latestData?.soil_moisture ?? 42
  const temperature = latestData?.temperature ?? 25.8
  const humidity = latestData?.humidity ?? 45
  const rainStatus = latestData?.rain_status ?? 0

  const recommendation =
    rainStatus === 1
      ? 'Rain detected. Irrigation is currently not required.'
      : soilMoisture < 30
        ? 'Soil moisture is critically low. Irrigation is recommended immediately.'
        : soilMoisture < 60
          ? 'Soil moisture is moderate. Monitor field conditions closely.'
          : 'Soil moisture is sufficient. No irrigation required.'

  const waterNeeded =
    latestData
      ? ((100 - soilMoisture) * 0.05).toFixed(2)
      : '2.36'

  const askAI = async () => {
    if (!question.trim()) return

    setLoadingAnswer(true)

    try {
      const response = await fetch(
        `${API_URL}/ask`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question,
          }),
        }
      )

      const data = await response.json()

      setAnswer(data.answer || "No response received")
    } catch (error) {
      console.error(error)
      setAnswer("Failed to connect to AI assistant.")
    }

    setLoadingAnswer(false)
  }

  return (
    <div className="flex flex-col h-full p-4 gap-4 bg-background">
      {/* Recommendation Cards */}
      <div className="flex flex-col gap-3 flex-1">

        {/* Water Need Card */}
        <button
          onClick={() => setShowWaterNeed(true)}
          className="bg-card border border-border rounded-lg p-4 flex gap-3 hover:border-primary hover:bg-primary/5 transition-colors text-left"
        >
          <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-lg bg-blue-500/20">
            <Droplet className="w-6 h-6 text-blue-500" />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm mb-1">
              Water Need
            </h3>

            <p className="text-lg font-bold text-blue-500 mb-1">
              {waterNeeded} L
            </p>

            <p className="text-xs text-foreground/60">
              Estimated irrigation requirement
            </p>
          </div>
        </button>

        {/* AI Insight Card */}
        <button
          onClick={() => setShowInsights(true)}
          className="bg-card border border-border rounded-lg p-4 flex gap-3 hover:border-primary hover:bg-primary/5 transition-colors text-left"
        >
          <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-lg bg-purple-500/20">
            <Brain className="w-6 h-6 text-purple-500" />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm mb-1">
              Field Insights
            </h3>

            <p className="text-lg font-bold text-purple-500 mb-1">
              View Current Conditions
            </p>

            <p className="text-xs text-foreground/60">
              AI-based field analysis
            </p>
          </div>
        </button>
      </div>

      {/* AI Chatbot Card */}
      <button
        onClick={() => setShowChat(true)}
        className="bg-card border border-border rounded-lg p-4 flex gap-3 hover:border-primary hover:bg-primary/5 transition-colors text-left"
      >
        <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-lg bg-green-500/20">
          <Brain className="w-6 h-6 text-green-500" />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-sm mb-1">
            Ask AI Assistant
          </h3>

          <p className="text-lg font-bold text-green-500 mb-1">
            Agriculture Chatbot
          </p>

          <p className="text-xs text-foreground/60">
            Ask farming questions
          </p>
        </div>
      </button>

      {/* Status */}
      <div className="bg-green-600/20 border border-green-600 rounded-lg p-3 text-center">
        <p className="text-sm font-semibold text-green-400">
          {loading ? 'Loading sensor data...' : 'System Online'}
        </p>
      </div>

      {/* Insights Modal */}
      {showInsights && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background w-11/12 rounded-lg p-4 max-h-[100vh] overflow-y-auto">

            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">
                Field Condition Insights
              </h2>

              <button
                onClick={() => setShowInsights(false)}
                className="p-1 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-card border border-border rounded-lg p-4 mb-4">
              <div className="space-y-2 text-sm">

                <p>
                  🌱 Soil Moisture: <strong>{soilMoisture}%</strong>
                </p>

                <p>
                  🌡 Temperature: <strong>{temperature}°C</strong>
                </p>

                <p>
                  💧 Humidity: <strong>{humidity}%</strong>
                </p>

                <p>
                  🌧 Rain Status:{' '}
                  <strong>
                    {rainStatus === 1 ? 'Raining' : 'No Rain'}
                  </strong>
                </p>

                <hr className="my-2" />

                <p>{recommendation}</p>
              </div>
            </div>

            <button
              onClick={() => setShowInsights(false)}
              className="w-full bg-primary text-primary-foreground rounded-lg py-2 font-semibold hover:bg-primary/90 transition-colors"
            >
              Close
            </button>

          </div>
        </div>
      )}

       {/* Water Modal */}
      {showWaterNeed && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background w-11/12 rounded-lg p-4 max-h-[100vh] overflow-y-auto">

            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">
                Water Requirement
              </h2>

              <button
                onClick={() => setShowWaterNeed(false)}
                className="p-1 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-card border border-border rounded-lg p-4 mb-4">
              <div className="flex items-center gap-3">
                <Droplet className="w-8 h-8 text-blue-500" />

                <p className="text-3xl font-bold text-blue-500">
                  {waterNeeded} L
                </p>
              </div>

              <p className="mt-3 text-sm text-foreground/70">
                Estimated water requirement based on current soil moisture.
              </p>
            </div>

            <button
              onClick={() => setShowWaterNeed(false)}
              className="w-full bg-primary text-primary-foreground rounded-lg py-2 font-semibold hover:bg-primary/90 transition-colors"
            >
              Close
            </button>

          </div>
        </div>
      )}

      {/* AI Chat Modal */}
      {showChat && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background w-11/12 rounded-lg p-4 max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">
                AI Assistant
              </h2>

              <button
                onClick={() => setShowChat(false)}
                className="p-1 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a farming question..."
              className="w-full border border-border rounded-lg p-3 mb-3 bg-card min-h-[120px]"
            />

            <button
              onClick={askAI}
              className="w-full bg-green-600 hover:bg-green-700 text-white rounded-lg py-2 font-semibold"
            >
              {loadingAnswer ? "Thinking..." : "Ask AI"}
            </button>

            {answer && (
              <div className="mt-4 bg-card border border-border rounded-lg p-4">
                <h3 className="font-semibold mb-2">
                  AI Response
                </h3>

                <p className="text-sm whitespace-pre-wrap">
                  {answer}
                </p>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  )
}