import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, Search, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { dbService } from '../services/db';

interface Message {
  id: string;
  senderName: string;
  senderRole: string;
  text: string;
  timestamp: string;
  isSelf: boolean;
}

export function Messages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('messages', (data) => {
      // Sort by timestamp ascending for chat view
      const sorted = [...data].sort((a: any, b: any) => 
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      setMessages(sorted as Message[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredMessages = messages.filter(msg => 
    msg.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
    msg.senderName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSend = async () => {
    if (!inputText.trim()) return;
    
    const newMsg = {
      senderName: 'Current User',
      senderRole: 'Staff',
      text: inputText,
      timestamp: new Date().toISOString(),
      isSelf: true
    };
    
    setInputText('');
    await dbService.add('messages', newMsg);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto h-[calc(100vh-4rem)] flex flex-col space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Messages & Notifications</h1>
        <Button><MessageSquare className="w-4 h-4 mr-2" /> New Broadcast</Button>
      </div>
      
      <div className="flex gap-6 flex-1 min-h-0">
        <Card className="w-1/3 flex flex-col">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search messages..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white transition-colors"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            <div className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer border-l-4 border-primary bg-slate-50 dark:bg-slate-800/50">
              <h4 className="font-bold text-sm">General Chat</h4>
              <p className="text-xs text-slate-500 truncate mt-1">Team communication channel</p>
            </div>
          </div>
        </Card>
        
        <Card className="flex-1 flex flex-col">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-bold">General Chat</h3>
            <p className="text-xs text-slate-500">Team</p>
          </div>
          <div className="flex-1 p-4 overflow-y-auto bg-slate-50 dark:bg-slate-900/50">
            {loading ? (
              <div className="flex justify-center items-center h-full">
                <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filteredMessages.length === 0 ? (
                  <p className="text-center text-slate-500 text-sm mt-4">No messages found.</p>
                ) : (
                  filteredMessages.map((msg) => (
                    <div key={msg.id} className={`flex flex-col ${msg.isSelf ? 'items-end' : 'items-start'}`}>
                      <span className="text-xs text-slate-500 mb-1 px-1">{msg.senderName}</span>
                      <div className={`p-3 rounded-lg shadow-sm max-w-[80%] ${
                        msg.isSelf 
                          ? 'bg-emerald-600 text-white rounded-tr-none' 
                          : 'bg-white dark:bg-slate-800 rounded-tl-none'
                      }`}>
                        <p className="text-sm">{msg.text}</p>
                        <span className={`text-[10px] mt-1 block ${msg.isSelf ? 'text-emerald-100' : 'text-slate-400'}`}>
                          {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2">
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type a message..." 
              className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <Button size="icon" onClick={handleSend}><Send className="w-4 h-4" /></Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
