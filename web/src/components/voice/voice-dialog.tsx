import { useState, useEffect } from 'react';
import { UpliftAIRoom } from '@upliftai/assistants-react';
import { VoiceInterface } from './voice-interface';
import { X } from 'lucide-react';

interface VoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  assistantId: string;
}

export function VoiceDialog({ open, onOpenChange, assistantId }: VoiceDialogProps) {
  const [sessionData, setSessionData] = useState<{ token: string; wsUrl: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connectToAssistant = async () => {
    if (!assistantId.trim()) {
      setError('Assistant ID is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `https://api.upliftai.org/v1/realtime-assistants/${assistantId}/createPublicSession`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            participantName: 'Lexa User',
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to create session: ${response.status}`);
      }

      const data = await response.json();
      setSessionData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to connect to assistant');
      console.error('Connection error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    setSessionData(null);
    setError(null);
    onOpenChange(false);
  };

  // Auto-connect when dialog opens
  useEffect(() => {
    if (open && !sessionData && !loading) {
      connectToAssistant();
    }
  }, [open]);

  // Cleanup on unmount
  useEffect(() => {
    if (!open) {
      setSessionData(null);
      setError(null);
    }
  }, [open]);

  if (!open) return null;

  return (
    <>
      {/* Overlay */}
      <div className="voice-dialog-overlay" onClick={() => onOpenChange(false)} />

      {/* Dialog Content */}
      <div className="voice-dialog-content">
        <button
          onClick={() => onOpenChange(false)}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        <h1>Voice Assistant</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-center">
            {error}
          </div>
        )}

        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            <p className="mt-4 text-gray-600">Connecting...</p>
          </div>
        )}

        {sessionData && (
          <UpliftAIRoom
            token={sessionData.token}
            serverUrl={sessionData.wsUrl}
            connect={true}
            audio={true}
            video={false}
            onDisconnected={handleDisconnect}
          >
            <VoiceInterface onDisconnect={handleDisconnect} />
          </UpliftAIRoom>
        )}
      </div>
    </>
  );
}
