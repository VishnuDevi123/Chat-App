import React from 'react';
import ChatMessage from './ChatMessage';
import '../css/ChatList.css';

const ChatList = ({ messages, currentUserId }) => {
  return (
    <div className="chat-list">
      {messages.map((msg, index) => (
        <ChatMessage
          key={index}
          message={msg.message}
          isOwnMessage={msg.senderId === currentUserId}
        />
      ))}
    </div>
  );
};

export default ChatList;