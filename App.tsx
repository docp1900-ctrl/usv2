import React, { useState, useEffect } from 'react';
import { User, UserRole, Transfer, CreditRequest, UnlockCode, ChatMessage, ChatMessageSender } from './types';
import { MOCK_USERS, MOCK_TRANSFERS, MOCK_CREDIT_REQUESTS } from './constants';
import { useLocalization } from './hooks/useLocalization';
import Header from './components/Header';
import Login from './components/Login';
import ClientDashboard from './components/ClientDashboard';
import AdminDashboard from './components/AdminDashboard';
import CreateAccount from './components/CreateAccount';

// FIX: This file was missing. Added a main App component to manage state and routing.
const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [transfers, setTransfers] = useState<Transfer[]>(MOCK_TRANSFERS);
  const [creditRequests, setCreditRequests] = useState<CreditRequest[]>(MOCK_CREDIT_REQUESTS);
  const [unlockCodes, setUnlockCodes] = useState<UnlockCode[]>([]);
  const [blockStepMessages, setBlockStepMessages] = useState<string[]>([]);
  const [chatSessions, setChatSessions] = useState<Record<number, ChatMessage[]>>({});
  const [view, setView] = useState<'login' | 'createAccount' | 'dashboard'>('login');
  
  const { t } = useLocalization();

  useEffect(() => {
    const initialChats: Record<number, ChatMessage[]> = {};
    MOCK_USERS.forEach(user => {
        if(user.role === UserRole.CLIENT){
            initialChats[user.id] = [{ sender: ChatMessageSender.SYSTEM, text: t('chat_welcome_message') }];
        }
    });
    setChatSessions(initialChats);
  }, [t]);
  
  // This effect ensures default block messages are always translated
  useEffect(() => {
    setBlockStepMessages([
        t('block_step_1_reason'),
        t('block_step_2_reason'),
        t('block_step_3_reason'),
        t('block_step_4_reason'),
    ]);
  }, [t]);

  const handleLogin = (email: string, pass: string): User | null => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    // NOTE: Password is not checked for this demo application.
    if (user) {
      setCurrentUser(user);
      setView('dashboard');
      return user;
    }
    return null;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('login');
  };

  const handleCreateAccount = (name: string, email: string, pass: string) => {
      const newUser: User = {
          id: users.length + 1,
          name,
          email,
          role: UserRole.CLIENT,
          balance: Math.floor(Math.random() * 5000) + 1000,
      };
      setUsers(prev => [...prev, newUser]);
      setChatSessions(prev => ({
          ...prev,
          [newUser.id]: [{ sender: ChatMessageSender.SYSTEM, text: t('chat_welcome_message') }]
      }));
      setView('login');
      alert(t('account_created_success'));
  }

  const handleNewTransfer = (transfer: Transfer) => {
    setTransfers(prev => [transfer, ...prev]);
    // Simulate processing and potential blocking for large amounts
    setTimeout(() => {
        if (transfer.amount > 10000) {
            setTransfers(prev => prev.map(t => t.id === transfer.id ? {...t, status: 'blocked', blockedStep: 1} : t));
        } else {
            setTransfers(prev => prev.map(t => t.id === transfer.id ? {...t, status: 'completed'} : t));
        }
    }, 2000);
  };
  
  const handleUpdateTransfer = (updatedTransfer: Transfer) => {
    setTransfers(prev => prev.map(t => t.id === updatedTransfer.id ? updatedTransfer : t));
  };
  
  const handleNewCreditRequest = (request: CreditRequest) => {
      setCreditRequests(prev => [request, ...prev]);
  };

  const handleUpdateCreditRequest = (updatedRequest: CreditRequest) => {
      setCreditRequests(prev => prev.map(cr => cr.id === updatedRequest.id ? updatedRequest : cr));
  };

  const handleGenerateCode = (transferId: string, step: number): string => {
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      const newCode: UnlockCode = {
          id: `code_${new Date().getTime()}`,
          transferId,
          stepNumber: step,
          code,
          used: false,
          expiresAt: new Date(Date.now() + 5 * 60 * 1000) // Expires in 5 minutes
      };
      setUnlockCodes(prev => [...prev, newCode]);
      return code;
  };

  const handleVerifyCode = (transferId: string, step: number, code: string): boolean => {
      const unlockCode = unlockCodes.find(c => 
          c.transferId === transferId && 
          c.stepNumber === step && 
          c.code.toUpperCase() === code.toUpperCase() && 
          !c.used && 
          c.expiresAt > new Date()
      );
      
      if (unlockCode) {
          setUnlockCodes(prev => prev.map(c => c.id === unlockCode.id ? {...c, used: true} : c));
          setTransfers(prev => prev.map(t => {
              if (t.id === transferId) {
                  const nextStep = t.blockedStep + 1;
                  // Assuming 4 steps max for this demo
                  if (nextStep > 4) { 
                      return {...t, status: 'completed', blockedStep: 0, blockReason: ''};
                  } else {
                      return {...t, blockedStep: nextStep};
                  }
              }
              return t;
          }));
          return true;
      }
      return false;
  };
  
  const handleUpdateBlockStepMessages = (messages: string[]) => {
      setBlockStepMessages(messages);
  };
  
  const handleSendMessage = (userId: number, message: ChatMessage) => {
    setChatSessions(prev => ({
        ...prev,
        [userId]: [...(prev[userId] || []), message]
    }));
  };

  const clientTransfers = currentUser ? transfers.filter(t => t.userId === currentUser.id) : [];
  const clientCreditRequests = currentUser ? creditRequests.filter(cr => cr.userId === currentUser.id) : [];
  
  return (
    <div className="bg-base-200 min-h-screen font-sans">
      <Header user={currentUser} onLogout={handleLogout} />
      <main className="container mx-auto p-4 md:p-8">
        {!currentUser ? (
            view === 'login' ? (
                <Login onLogin={handleLogin} onNavigateToCreateAccount={() => setView('createAccount')} />
            ) : (
                <CreateAccount onCreateAccount={handleCreateAccount} onNavigateToLogin={() => setView('login')} />
            )
        ) : currentUser.role === UserRole.CLIENT ? (
          <ClientDashboard
            user={currentUser}
            transfers={clientTransfers}
            creditRequests={clientCreditRequests}
            onNewTransfer={handleNewTransfer}
            onNewCreditRequest={handleNewCreditRequest}
            onUpdateTransfer={handleUpdateTransfer}
            onVerifyCode={handleVerifyCode}
            blockStepMessages={blockStepMessages}
            chatSession={chatSessions[currentUser.id] || []}
            onSendMessage={(message) => handleSendMessage(currentUser.id, message)}
            setChatSessions={setChatSessions}
          />
        ) : (
          <AdminDashboard
            users={users.filter(u => u.role !== UserRole.ADMIN)}
            transfers={transfers}
            creditRequests={creditRequests}
            onUpdateTransfer={handleUpdateTransfer}
            onUpdateCreditRequest={handleUpdateCreditRequest}
            onGenerateCode={handleGenerateCode}
            blockStepMessages={blockStepMessages}
            onUpdateBlockStepMessages={handleUpdateBlockStepMessages}
            chatSessions={chatSessions}
            onSendMessage={handleSendMessage}
          />
        )}
      </main>
    </div>
  );
};

export default App;