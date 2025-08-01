import { useState, useEffect, useRef } from 'react'
import { RetellWebClient } from 'retell-client-js-sdk'
import { Orb } from './components/Orb'
import './App.css'

function App() {
  const [isConnected, setIsConnected] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState('disconnected')
  const retellWebClient = useRef<RetellWebClient | null>(null)

  const agentId = 'agent_c3bb9122660cb76a62d076b330'
  const apiKey = 'key_ed7307271396fb15ad6b0f2b688e'

  useEffect(() => {
    retellWebClient.current = new RetellWebClient()

    retellWebClient.current.on('call_started', () => {
      console.log('Call started')
      setIsConnected(true)
      setConnectionStatus('connected')
    })

    retellWebClient.current.on('call_ended', () => {
      console.log('Call ended')
      setIsConnected(false)
      setIsListening(false)
      setConnectionStatus('disconnected')
    })

    retellWebClient.current.on('error', (error) => {
      console.error('Retell error:', error)
      setConnectionStatus('error')
    })

    retellWebClient.current.on('update', (update) => {
      if (update.transcript) {
        console.log('Transcript:', update.transcript)
      }
    })

    return () => {
      if (retellWebClient.current && typeof retellWebClient.current.stopCall === 'function') {
        retellWebClient.current.stopCall()
      }
    }
  }, [])

  const startConversation = async () => {
    if (!retellWebClient.current) return

    try {
      setConnectionStatus('connecting')
      
      // Get access token from your backend or use the API key directly
      const response = await fetch('https://api.retellai.com/v2/create-web-call', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          agent_id: agentId,
        }),
      })

      const data = await response.json()
      
      if (data.access_token) {
        await retellWebClient.current.startCall({
          accessToken: data.access_token,
        })
        setIsListening(true)
      } else {
        throw new Error('Failed to get access token')
      }
    } catch (error) {
      console.error('Failed to start conversation:', error)
      setConnectionStatus('error')
    }
  }

  const stopConversation = () => {
    if (retellWebClient.current && typeof retellWebClient.current.stopCall === 'function') {
      retellWebClient.current.stopCall()
    }
  }

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'text-green-500'
      case 'connecting': return 'text-yellow-500'
      case 'error': return 'text-red-500'
      default: return 'text-gray-500'
    }
  }

  const getOrbHue = () => {
    switch (connectionStatus) {
      case 'connected': return 120 // Green
      case 'connecting': return 60  // Yellow
      case 'error': return 0       // Red
      default: return 240          // Blue
    }
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2 sm:mb-4 px-4">
            Autoscool Voice Agent
          </h1>
        </div>

        {/* Orb Container - Responsive sizing */}
        <div className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 lg:w-[500px] lg:h-[500px] mx-auto mb-6 sm:mb-8">
          <Orb 
            hue={getOrbHue()}
            hoverIntensity={isListening ? 0.8 : 0.2}
            rotateOnHover={true}
            forceHoverState={isListening}
          />
        </div>

        {/* Status */}
        <div className="text-center mb-6 sm:mb-8 px-4">
          <p className={`text-base sm:text-lg font-medium ${getStatusColor()}`}>
            Status: {connectionStatus.charAt(0).toUpperCase() + connectionStatus.slice(1)}
          </p>
          {isListening && (
            <p className="text-blue-400 mt-2 text-sm sm:text-base">🎤 Listening...</p>
          )}
        </div>

        {/* Controls */}
        <div className="flex justify-center px-4">
          {!isConnected ? (
            <button
              onClick={startConversation}
              disabled={connectionStatus === 'connecting'}
              className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-medium rounded-lg transition-colors text-sm sm:text-base"
            >
              {connectionStatus === 'connecting' ? 'Connecting...' : 'Start Conversation'}
            </button>
          ) : (
            <button
              onClick={stopConversation}
              className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors text-sm sm:text-base"
            >
              End Conversation
            </button>
          )}
        </div>

        {/* Instructions */}
        <div className="text-center mt-6 sm:mt-8 text-gray-400 px-4">
          <p className="text-xs sm:text-sm max-w-md mx-auto">
            Click "Start Conversation" to begin talking with the AI agent.
          </p>
        </div>
      </div>
    </div>
  )
}

export default App
