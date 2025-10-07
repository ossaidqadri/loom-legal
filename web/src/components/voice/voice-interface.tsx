import {
  useUpliftAIRoom,
  useVoiceAssistant,
  BarVisualizer,
  TrackToggle,
  DisconnectButton,
  AudioTrack,
  useTracks
} from '@upliftai/assistants-react';
import { Track } from 'livekit-client';

interface VoiceInterfaceProps {
  onDisconnect: () => void;
}

export function VoiceInterface({ onDisconnect }: VoiceInterfaceProps) {
  const { isConnected, agentParticipant } = useUpliftAIRoom();
  const { state } = useVoiceAssistant();

  // Get audio tracks for visualization
  const tracks = useTracks([Track.Source.Microphone], {
    onlySubscribed: true,
  });
  const agentTrack = tracks.find((t) => !t.participant.isLocal);

  const getStatusText = () => {
    if (state === 'listening') return '👂 Listening...';
    if (state === 'thinking') return '🤔 Thinking...';
    if (state === 'speaking') return '🗣️ Speaking...';
    return '✅ Ready';
  };

  return (
    <div className="assistant-view">
      <div className="status-section">
        <div className={`status-indicator ${state}`}>
          <span className="status-dot"></span>
          <span className="status-text">{getStatusText()}</span>
        </div>
        {agentParticipant && (
          <div className="agent-info">
            Agent: {agentParticipant.identity}
          </div>
        )}
      </div>

      <div className="visualizer-container">
        {agentTrack && (
          <>
            <AudioTrack trackRef={agentTrack} />
            <BarVisualizer
              state={state}
              trackRef={agentTrack}
              barCount={50}
              className="bar-visualizer"
            />
          </>
        )}
        {!agentTrack && (
          <div className="no-audio">Waiting for audio...</div>
        )}
      </div>

      <div className="controls">
        <TrackToggle source={Track.Source.Microphone} className="mic-button">
          🎤 Microphone
        </TrackToggle>
        <DisconnectButton className="disconnect-button" onClick={onDisconnect}>
          End Session
        </DisconnectButton>
      </div>

      <div className="help-text">
        <p>Try saying:</p>
        <ul>
          <li>"What's the weather like?"</li>
          <li>"Tell me a joke"</li>
          <li>"Help me with something"</li>
        </ul>
      </div>
    </div>
  );
}
