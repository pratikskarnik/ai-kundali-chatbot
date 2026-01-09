import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Send, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ChatPage = () => {
  const { kundaliId } = useParams();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [kundali, setKundali] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (kundaliId) {
      fetchKundali();
    }
  }, [kundaliId]);

  const fetchKundali = async () => {
    try {
      const response = await axios.get(`${API_URL}/kundali/${kundaliId}`);
      setKundali(response.data);
    } catch (error) {
      console.error('Error fetching kundali:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/chat`, {
        message: userMessage,
        kundali_id: kundaliId || null,
      });

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: response.data.response },
      ]);

      // Update user's remaining questions
      updateUser({ free_questions_remaining: response.data.questions_remaining });
    } catch (error) {
      const errorMsg = error.response?.data?.detail || 'Failed to get response';
      setMessages((prev) => [
        ...prev,
        { role: 'error', content: errorMsg },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-background relative flex flex-col">
      {/* Header */}
      <div className="relative z-10 border-b border-white/10 bg-background-paper/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              data-testid="back-btn"
              onClick={() => navigate('/dashboard')}
              className="text-text-secondary hover:text-text-primary transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-3">
              <Star className="w-8 h-8 text-accent-cyan" />
              <div>
                <h1 className="text-2xl font-cinzel font-bold text-text-primary">AI Astrologer</h1>
                {kundali && (
                  <p className="text-text-secondary text-sm font-manrope">Consulting about {kundali.birth_details.name}'s chart</p>
                )}
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-primary-main font-bold font-manrope">
              {user?.free_questions_remaining || 0} questions remaining
            </p>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 relative z-10 max-w-4xl w-full mx-auto px-6 py-8 overflow-y-auto" data-testid="chat-messages">
        {messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <Sparkles className="w-16 h-16 text-primary-main mx-auto mb-6" />
            <h2 className="text-3xl font-cinzel font-bold text-text-primary mb-4">Welcome to the Cosmic Dialogue</h2>
            <p className="text-text-secondary font-manrope max-w-2xl mx-auto">
              Ask me anything about Vedic astrology, your birth chart, planetary influences, or life guidance.
              {kundali && ` I have access to ${kundali.birth_details.name}'s birth chart.`}
            </p>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {messages.map((msg, index) => (
              <motion.div
                key={index}
                data-testid={`chat-message-${index}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl p-4 font-manrope ${
                    msg.role === 'user'
                      ? 'bg-primary-main text-black'
                      : msg.role === 'error'
                      ? 'bg-accent-rose/20 text-accent-rose border border-accent-rose/30'
                      : 'glass-card text-text-primary'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-4 h-4 text-primary-main" />
                      <span className="text-primary-main font-bold text-sm">Astrologer</span>
                    </div>
                  )}
                  {msg.role === 'assistant' ? (
                    <div className="prose prose-invert prose-sm max-w-none">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                        h1: ({node, ...props}) => <h1 className="text-xl font-cinzel font-bold text-primary-main mb-2" {...props} />,
                        h2: ({node, ...props}) => <h2 className="text-lg font-cinzel font-bold text-primary-main mb-2 mt-3" {...props} />,
                        h3: ({node, ...props}) => <h3 className="text-base font-cinzel font-bold text-text-primary mb-1 mt-2" {...props} />,
                        p: ({node, ...props}) => <p className="mb-2 leading-relaxed" {...props} />,
                        ul: ({node, ...props}) => <ul className="list-disc list-inside mb-2 space-y-1" {...props} />,
                        ol: ({node, ...props}) => <ol className="list-decimal list-inside mb-2 space-y-1" {...props} />,
                        li: ({node, ...props}) => <li className="ml-2" {...props} />,
                        strong: ({node, ...props}) => <strong className="text-primary-main font-bold" {...props} />,
                        em: ({node, ...props}) => <em className="text-accent-cyan" {...props} />,
                        code: ({node, inline, ...props}) => 
                          inline ? (
                            <code className="bg-black/30 text-primary-light px-1 py-0.5 rounded text-sm" {...props} />
                          ) : (
                            <code className="block bg-black/30 p-2 rounded text-sm my-2 overflow-x-auto" {...props} />
                          ),
                        blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-primary-main pl-3 italic text-text-secondary my-2" {...props} />,
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              </motion.div>
            ))}
            {loading && (
              <motion.div
                data-testid="loading-indicator"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="glass-card rounded-2xl p-4">
                  <Sparkles className="w-5 h-5 text-primary-main animate-spin" />
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="relative z-10 border-t border-white/10 bg-background-paper/50 backdrop-blur-md">
        <div className="max-w-4xl w-full mx-auto px-6 py-4">
          <div className="flex gap-4">
            <input
              data-testid="chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask your question..."
              disabled={loading || (user?.free_questions_remaining || 0) <= 0}
              className="flex-1 bg-black/20 border border-white/10 focus:border-primary-main/50 rounded-full px-6 py-3 text-white placeholder:text-gray-600 font-manrope disabled:opacity-50"
            />
            <button
              data-testid="send-btn"
              onClick={handleSend}
              disabled={loading || !input.trim() || (user?.free_questions_remaining || 0) <= 0}
              className="bg-primary-main text-black font-bold hover:bg-primary-light transition-all rounded-full px-6 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Sparkles className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          </div>
          {(user?.free_questions_remaining || 0) <= 0 && (
            <p data-testid="no-questions-warning" className="text-accent-rose text-sm font-manrope mt-2 text-center">
              You have no questions remaining. Please purchase more credits.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatPage;