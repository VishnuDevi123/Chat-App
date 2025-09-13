import React from 'react';
import '../css/ChatMessage.css';

const ChatMessage = ({ message, isOwnMessage }) => {
  return (
    <div className={`chat-message ${isOwnMessage ? 'own-message' : 'other-message'}`}>
      <div className="message-bubble">
        {message}
      </div>
    </div>
  );
};

export default ChatMessage;