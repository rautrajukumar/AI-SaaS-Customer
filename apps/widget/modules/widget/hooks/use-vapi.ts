import Vapi from "@vapi-ai/web";
import { useAtomValue } from "jotai";
import { useEffect, useRef, useState, useCallback } from "react";
import { vapiSecretsAtom, widgetSettingsAtom } from "../atoms/widget-atoms";

interface TranscriptMessage {
  role: "user" | "assistant";
  text: string;
}

// FIX: Export error type so UI can render it
export type VapiError = {
  message: string;
} | null;

export const useVapi = () => {
  const vapiSecrets = useAtomValue(vapiSecretsAtom);
  const widgetSettings = useAtomValue(widgetSettingsAtom);

  // FIX: Use ref instead of state for the Vapi instance.
  // setState is async — reading `vapi` from state in startCall() always got
  // the stale null value from the previous render. A ref is synchronous.
  const vapiRef = useRef<Vapi | null>(null);

  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptMessage[]>([]);
  // FIX: Surface errors to the UI instead of only logging to console
  const [error, setError] = useState<VapiError>(null);

  useEffect(() => {
    // FIX: Guard — don't initialize until secrets are loaded
    if (!vapiSecrets?.publicApiKey) {
      return;
    }

    // FIX: Tear down any previous instance before creating a new one
    // (handles hot-reload and secrets changing at runtime)
    if (vapiRef.current) {
      vapiRef.current.stop();
      vapiRef.current = null;
    }

    const vapiInstance = new Vapi(vapiSecrets.publicApiKey);
    // FIX: Assign to ref synchronously — available immediately in startCall()
    vapiRef.current = vapiInstance;

    vapiInstance.on("call-start", () => {
      setIsConnected(true);
      setIsConnecting(false);
      setError(null);
      setTranscript([]);
    });

    vapiInstance.on("call-end", () => {
      setIsConnected(false);
      setIsConnecting(false);
      setIsSpeaking(false);
    });

    vapiInstance.on("speech-start", () => {
      setIsSpeaking(true);
    });

    vapiInstance.on("speech-end", () => {
      setIsSpeaking(false);
    });

    vapiInstance.on("error", (err) => {
      // FIX: Was only console.log — now surfaces to UI
      console.error("[VAPI] Error:", err);
      setIsConnecting(false);
      setIsConnected(false);
      setError({
        message:
          (err as any)?.message ||
          "Voice assistant encountered an error. Please try again.",
      });
    });

    vapiInstance.on("message", (message) => {
      if (
        message.type === "transcript" &&
        message.transcriptType === "final"
      ) {
        setTranscript((prev) => [
          ...prev,
          {
            role: message.role === "user" ? "user" : "assistant",
            text: message.transcript,
          },
        ]);
      }
    });

    return () => {
      // FIX: Clean up on unmount or when secrets change
      vapiInstance.stop();
      vapiRef.current = null;
    };
    // FIX: vapiSecrets was missing from deps — Vapi never re-initialized
    // when secrets loaded asynchronously after first render
  }, [vapiSecrets?.publicApiKey]);

  const startCall = useCallback(async () => {
    const assistantId = widgetSettings?.vapiSettings?.assistantId;

    if (!assistantId) {
      setError({ message: "No voice assistant configured for this organization." });
      return;
    }

    if (!vapiRef.current) {
      setError({ message: "Voice assistant is not ready. Please refresh and try again." });
      return;
    }

    if (isConnecting || isConnected) return;

    // FIX: Explicitly request mic permission before starting the call.
    // Without this, VAPI fails silently on browsers that block autoplay/mic.
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError({
        message:
          "Microphone access was denied. Please allow microphone access in your browser settings and try again.",
      });
      return;
    }

    try {
      setIsConnecting(true);
      setError(null);
      // FIX: Read from ref (sync) not state (stale) — this was the core bug
      await vapiRef.current.start(assistantId);
    } catch (err) {
      console.error("[VAPI] Failed to start call:", err);
      setIsConnecting(false);
      setError({
        message:
          err instanceof Error
            ? err.message
            : "Failed to connect to voice assistant. Please try again.",
      });
    }
  }, [widgetSettings?.vapiSettings?.assistantId, isConnecting, isConnected]);

  const endCall = useCallback(() => {
    vapiRef.current?.stop();
  }, []);

  return {
    isSpeaking,
    isConnecting,
    isConnected,
    transcript,
    error,
    startCall,
    endCall,
  };
};
