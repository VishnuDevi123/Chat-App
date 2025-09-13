// src/components/ChatHeader.jsx
import React from 'react';
import '../css/ChatHeader.css';

const ChatHeader = ({ username }) => {
  return (
    <div className="chat-header">
      <div className="chat-header-avatar">
        <img
          src={`https://ui-avatars.com/api/?name=${username}&background=random`}
          alt="User Avatar"
        />
      </div>
      <div className="chat-header-username">{username}</div>
    </div>
  );
};

export default ChatHeader;