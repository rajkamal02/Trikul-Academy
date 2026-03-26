import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageCircle, X, Send, Bot, RotateCcw, Languages } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/AuthContext';

interface Message {
  text: string;
  isBot: boolean;
}

type Language = 'hi' | 'en';
type ConversationState = 'idle' | 'awaiting_problem_number';

const chatbotResponses: Record<Language, Record<string, string>> = {
  hi: {
    'hello': 'Hello! I am TRIKUL ACADEMY assistant. How can I help you?',
    'hi': 'Hello! I am TRIKUL ACADEMY assistant. How can I help you?',
    'help': 'Please choose the problem number:\n1. Study plan issue\n2. Login issue\n3. App not working\n4. Other',
    'browse': 'To browse content:\n1. Click "Browse Content"\n2. Select Subject\n3. Open Chapter\n4. Click on Topic\n5. Watch video or read PDF',
    'bookmark': 'To add bookmark:\n1. Open any Topic\n2. Click "Bookmark" button at top\n3. Your bookmarks will appear in "Bookmarks" in sidebar',
    'doubt': 'To ask doubt:\n1. Click "Ask Doubt" in sidebar\n2. Write your question\n3. Select Subject (optional)\n4. Submit\n5. Admin will answer',
    'default': 'I did not understand. Please type "help" for assistance.',
    'welcome': 'Hello! I am TRIKUL ACADEMY assistant. How can I help you?\n\nType "help" to see all features.',
    'problem_1': 'Study Plan Issue:\n\n✓ Go to Dashboard\n✓ Check subjects in "Browse Content"\n✓ Select topics you like\n✓ Create a regular schedule\n\nIf problem persists, ask in "Ask Doubt" section.',
    'problem_2': 'Login Issue:\n\n✓ Enter your name correctly\n✓ Refresh the page (F5)\n✓ Clear browser cache\n✓ Try different browser\n\nIf still having issues, contact admin.',
    'problem_3': 'App Not Working:\n\n✓ Check internet connection\n✓ Reload page (F5)\n✓ Update your browser\n✓ Clear cache\n\nIf you see an error, take screenshot and send to admin.',
    'problem_4': 'Other Issues:\n\nPlease describe your problem in detail:\n✓ Go to "Ask Doubt" section\n✓ Write your question\n✓ Admin will respond soon\n\nOr type specific keywords like "browse", "bookmark", "doubt"',
  },
  en: {
    'hello': 'Hello! I am TRIKUL ACADEMY assistant. How can I help you?',
    'hi': 'Hello! I am TRIKUL ACADEMY assistant. How can I help you?',
    'help': 'Please choose the problem number:\n1. Study plan issue\n2. Login issue\n3. App not working\n4. Other',
    'browse': 'To browse content:\n1. Click "Browse Content"\n2. Select Subject\n3. Open Chapter\n4. Click on Topic\n5. Watch video or read PDF',
    'bookmark': 'To add bookmark:\n1. Open any Topic\n2. Click "Bookmark" button at top\n3. Your bookmarks will appear in "Bookmarks" in sidebar',
    'doubt': 'To ask doubt:\n1. Click "Ask Doubt" in sidebar\n2. Write your question\n3. Select Subject (optional)\n4. Submit\n5. Admin will answer',
    'default': 'I did not understand. Please type "help" for assistance.',
    'welcome': 'Hello! I am TRIKUL ACADEMY assistant. How can I help you?\n\nType "help" to see all features.',
    'problem_1': 'Study Plan Issue:\n\n✓ Go to Dashboard\n✓ Check subjects in "Browse Content"\n✓ Select topics you like\n✓ Create a regular schedule\n\nIf problem persists, ask in "Ask Doubt" section.',
    'problem_2': 'Login Issue:\n\n✓ Enter your name correctly\n✓ Refresh the page (F5)\n✓ Clear browser cache\n✓ Try different browser\n\nIf still having issues, contact admin.',
    'problem_3': 'App Not Working:\n\n✓ Check internet connection\n✓ Reload page (F5)\n✓ Update your browser\n✓ Clear cache\n\nIf you see an error, take screenshot and send to admin.',
    'problem_4': 'Other Issues:\n\nPlease describe your problem in detail:\n✓ Go to "Ask Doubt" section\n✓ Write your question\n✓ Admin will respond soon\n\nOr type specific keywords like "browse", "bookmark", "doubt"',
  },
};

export function Chatbot() {
  const { profile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<Language>('en');
  const [conversationState, setConversationState] = useState<ConversationState>('idle');
  const [messages, setMessages] = useState<Message[]>([
    {
      text: chatbotResponses.en.welcome,
      isBot: true,
    },
  ]);
  const [input, setInput] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new message is added
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages]);

  // IMPORTANT: Only show chatbot for students (check AFTER all hooks)
  if (!profile || profile.role !== 'student') {
    return null;
  }

  const handleSend = () => {
    if (!input.trim()) return;

    // Add user message
    const userMessage: Message = { text: input, isBot: false };
    setMessages((prev) => [...prev, userMessage]);

    const lowerInput = input.toLowerCase().trim();
    let botResponse = chatbotResponses[language].default;

    // Check if we're awaiting a problem number
    if (conversationState === 'awaiting_problem_number') {
      const problemNum = lowerInput;
      if (problemNum === '1') {
        botResponse = chatbotResponses[language].problem_1;
      } else if (problemNum === '2') {
        botResponse = chatbotResponses[language].problem_2;
      } else if (problemNum === '3') {
        botResponse = chatbotResponses[language].problem_3;
      } else if (problemNum === '4') {
        botResponse = chatbotResponses[language].problem_4;
      } else {
        botResponse = 'Please enter a valid number (1, 2, 3, or 4).\n\n' + chatbotResponses[language].help;
      }
      setConversationState('idle');
    } else {
      // Normal command processing
      if (lowerInput.includes('help')) {
        botResponse = chatbotResponses[language].help;
        setConversationState('awaiting_problem_number');
      } else {
        // Check for other keywords
        for (const [key, value] of Object.entries(chatbotResponses[language])) {
          if (lowerInput.includes(key)) {
            botResponse = value;
            break;
          }
        }
      }
    }

    // Add bot response
    setTimeout(() => {
      const botMessage: Message = { text: botResponse, isBot: true };
      setMessages((prev) => [...prev, botMessage]);
    }, 500);

    setInput('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const handleReset = () => {
    setMessages([
      {
        text: chatbotResponses[language].welcome,
        isBot: true,
      },
    ]);
    setConversationState('idle');
  };

  const handleLanguageChange = (newLang: Language) => {
    setLanguage(newLang);
    setMessages([
      {
        text: chatbotResponses[newLang].welcome,
        isBot: true,
      },
    ]);
    setConversationState('idle');
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg hover:scale-110 transition-transform z-50"
          size="icon"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card className="fixed bottom-6 right-6 w-96 max-w-[calc(100vw-3rem)] h-[500px] max-h-[calc(100vh-3rem)] shadow-2xl z-50 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b shrink-0">
            <div className="flex items-center gap-2">
              <Bot className="h-6 w-6 text-primary" />
              <CardTitle className="text-lg">
                Help Bot
              </CardTitle>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleReset}
                className="h-8 w-8"
                title="Reset Chat"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col p-0 min-h-0 overflow-hidden">
            {/* Messages Area - Scrollable */}
            <ScrollArea className="flex-1 min-h-0" ref={scrollAreaRef}>
              <div className="space-y-4 p-4">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-3 ${
                        message.isBot
                          ? 'bg-secondary text-secondary-foreground'
                          : 'bg-primary text-primary-foreground'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-line">{message.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Input Area - ALWAYS VISIBLE - Fixed at bottom */}
            <div className="p-4 border-t shrink-0 bg-background">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask your question..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1"
                />
                <Button onClick={handleSend} size="icon" className="shrink-0">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {conversationState === 'awaiting_problem_number'
                  ? 'Enter number (1-4)'
                  : 'Type "help" for assistance'}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
