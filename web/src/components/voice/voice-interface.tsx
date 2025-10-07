import {
  useUpliftAIRoom,
  useVoiceAssistant,
  AudioTrack,
  useTracks
} from '@upliftai/assistants-react';
import { Track } from 'livekit-client';
import { Mic, MicOff, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { VoiceOrb } from './voice-orb';

interface VoiceInterfaceProps {
  onDisconnect: () => void;
}

export function VoiceInterface({ onDisconnect }: VoiceInterfaceProps) {
  const { state } = useVoiceAssistant();
  const [isMicEnabled, setIsMicEnabled] = useState(true);
  const [volumeLevel, setVolumeLevel] = useState(0);

  // Get audio tracks for visualization
  const tracks = useTracks([Track.Source.Microphone], {
    onlySubscribed: true,
  });
  const agentTrack = tracks.find((t) => !t.participant.isLocal);

  // Track audio volume for orb reactivity
  useEffect(() => {
    if (!agentTrack?.track) return;

    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;

    const mediaStream = new MediaStream([agentTrack.track.mediaStreamTrack]);
    const source = audioContext.createMediaStreamSource(mediaStream);
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const updateVolume = () => {
      analyser.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      setVolumeLevel(average / 255); // Normalize to 0-1
      requestAnimationFrame(updateVolume);
    };

    updateVolume();

    return () => {
      source.disconnect();
      audioContext.close();
    };
  }, [agentTrack]);

  // Determine orb properties based on voice state
  const isOrbActive = state === 'speaking' || state === 'thinking' || state === 'listening';
  const orbIntensity = isOrbActive ? 0.5 + (volumeLevel * 0.5) : 0.2;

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

      {/* Shader-based Orb visualization */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        maxWidth: '500px',
        marginBottom: '100px'
      }}>
        <VoiceOrb
          hue={160}
          hoverIntensity={orbIntensity}
          rotateOnHover={true}
          forceHoverState={isOrbActive}
        />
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
