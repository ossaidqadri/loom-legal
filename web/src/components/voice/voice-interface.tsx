import {
  useUpliftAIRoom,
  useVoiceAssistant,
  TrackToggle,
  DisconnectButton,
  AudioTrack,
  useTracks
} from '@upliftai/assistants-react';
import { Track } from 'livekit-client';
import { MeshGradient } from '@paper-design/shaders-react';
import { Mic, MicOff, X } from 'lucide-react';
import { useState } from 'react';

interface VoiceInterfaceProps {
  onDisconnect: () => void;
}

export function VoiceInterface({ onDisconnect }: VoiceInterfaceProps) {
  const { isConnected, agentParticipant } = useUpliftAIRoom();
  const { state } = useVoiceAssistant();
  const [isMicEnabled, setIsMicEnabled] = useState(true);

  // Get audio tracks for visualization
  const tracks = useTracks([Track.Source.Microphone], {
    onlySubscribed: true,
  });
  const agentTrack = tracks.find((t) => !t.participant.isLocal);

  // Animation speed based on state
  const animationSpeed = state === 'speaking' ? 0.6 : state === 'thinking' ? 0.4 : 0.2;

  return (
    <div
      style={{
        background: 'white',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        padding: '40px'
      }}
    >
      {/* Hidden audio track */}
      {agentTrack && <AudioTrack trackRef={agentTrack} />}

      {/* Orb visualization with Paper Design shader */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        marginBottom: '100px'
      }}>
        <div style={{
          width: '350px',
          height: '350px',
          borderRadius: '50%',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(16, 185, 129, 0.2)'
        }}>
          <MeshGradient
            colors={['#10b981', '#3b82f6', '#34d399', '#60a5fa']}
            speed={animationSpeed}
            distortion={0.7}
            swirl={0.5}
            style={{ width: '100%', height: '100%' }}
          />
        </div>
      </div>

      {/* Controls at bottom */}
      <div style={{
        position: 'absolute',
        bottom: '40px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: '20px',
        zIndex: 100
      }}>
        <button
          onClick={() => setIsMicEnabled(!isMicEnabled)}
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            border: '2px solid #10b981',
            background: 'white',
            color: '#10b981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#10b981';
            e.currentTarget.style.color = 'white';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'white';
            e.currentTarget.style.color = '#10b981';
          }}
        >
          {isMicEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </button>

        <button
          onClick={onDisconnect}
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            border: '2px solid #ef4444',
            background: 'white',
            color: '#ef4444',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#ef4444';
            e.currentTarget.style.color = 'white';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'white';
            e.currentTarget.style.color = '#ef4444';
          }}
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
