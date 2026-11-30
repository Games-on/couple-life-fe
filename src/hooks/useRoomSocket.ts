"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Client, IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { PositionSync, ChatMessage } from "@/types/interaction";

interface UseRoomSocketProps {
  roomId: string;
  userId: number;
  username: string;
  onMovementReceived?: (data: PositionSync) => void;
  onChatReceived?: (data: ChatMessage) => void;
}

export function useRoomSocket({
  roomId,
  userId,
  username,
  onMovementReceived,
  onChatReceived,
}: UseRoomSocketProps) {
  const [isConnected, setIsConnected] = useState(false);
  const clientRef = useRef<Client | null>(null);
  const lastSentTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!roomId) return;

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "http://localhost:8080/ws";
    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      debug: () => {}, // suppress verbose logs
      onConnect: () => {
        setIsConnected(true);

        // Subscribe to player movement topic
        client.subscribe(`/topic/room/${roomId}/movement`, (message: IMessage) => {
          if (message.body && onMovementReceived) {
            try {
              const data: PositionSync = JSON.parse(message.body);
              if (data.userId !== userId) {
                onMovementReceived(data);
              }
            } catch (err) {
              console.error("Error parsing movement message", err);
            }
          }
        });

        // Subscribe to chat topic
        client.subscribe(`/topic/room/${roomId}/chat`, (message: IMessage) => {
          if (message.body && onChatReceived) {
            try {
              const data: ChatMessage = JSON.parse(message.body);
              onChatReceived(data);
            } catch (err) {
              console.error("Error parsing chat message", err);
            }
          }
        });
      },
      onDisconnect: () => {
        setIsConnected(false);
      },
      onStompError: (frame) => {
        console.error("STOMP protocol error", frame.headers["message"]);
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
      setIsConnected(false);
    };
  }, [roomId, userId, onMovementReceived, onChatReceived]);

  // Throttled movement broadcast (Max 12 updates/sec ~ 80ms)
  const sendMovement = useCallback(
    (x: number, y: number, animation: string = "walk") => {
      const now = Date.now();
      if (now - lastSentTimeRef.current < 80) {
        return; // Throttled
      }
      lastSentTimeRef.current = now;

      if (clientRef.current && clientRef.current.connected) {
        const payload: PositionSync = {
          coupleId: Number(roomId) || 1,
          userId,
          username,
          x,
          y,
          animation,
        };
        clientRef.current.publish({
          destination: `/app/room/${roomId}/move`,
          body: JSON.stringify(payload),
        });
      }
    },
    [roomId, userId, username]
  );

  // Send speech bubble chat
  const sendChat = useCallback(
    (message: string, emoji?: string) => {
      if (clientRef.current && clientRef.current.connected) {
        const payload: ChatMessage = {
          coupleId: Number(roomId) || 1,
          userId,
          username,
          message,
          emoji,
        };
        clientRef.current.publish({
          destination: `/app/room/${roomId}/chat`,
          body: JSON.stringify(payload),
        });
      }
    },
    [roomId, userId, username]
  );

  return { isConnected, sendMovement, sendChat };
}
