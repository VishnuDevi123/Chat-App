// src/pages/ChatWindow.jsx
import React, { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import ChatHeader from '../components/ChatHeader';
import ChatInput from '../components/ChatInput';
import ChatMessage from '../components/ChatMessage';
import '../css/ChatWindow.css';

// Set up socket connection globally (single instance)
const socket = io('http://localhost:5050', {
  transports: ['websocket'],
  withCredentials: true
});

const ChatWindow = () => {
  const searchParams = new URLSearchParams(window.location.search);
  const userId = searchParams.get('userId') || 'user1'; // fallback for dev
  const receiverId = searchParams.get('receiverId') || 'user2';

  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  // Fetch past messages
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await fetch(`http://localhost:4003/chat/${userId}/${receiverId}`);
        const data = await res.json();
        setMessages(data);
      } catch (err) {
        console.error('Error fetching messages:', err);
      }
    };

    fetchMessages();
  }, [userId, receiverId]);

  // Scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Register and receive messages
  useEffect(() => {
    socket.emit('register', { userId });

    socket.on('private-message', (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => {
      socket.off('private-message');
    };
  }, [userId]);

  // Handle sending message
  const handleSendMessage = async (msgText) => {
    const newMessage = {
      senderId: userId,
      receiverId,
      message: msgText,
    };

    try {
      const res = await fetch('http://localhost:4003/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMessage),
      });

      const savedMessage = await res.json();

      // Emit message
      socket.emit('private-message', {
        senderId: userId,
        receiverId,
        message: savedMessage.message,
      });

      setMessages((prev) => [...prev, savedMessage]);
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  return (
    <div className="chat-window">
      <ChatHeader username={receiverId} />
      <div className="chat-messages">
        {messages.map((msg, index) => (
          <ChatMessage
            key={index}
            message={msg.message}
            isOwnMessage={msg.senderId === userId}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>
      <ChatInput onSend={handleSendMessage} />
    </div>
  );
};

export default ChatWindow;