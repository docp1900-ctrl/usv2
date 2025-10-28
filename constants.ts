import { User, UserRole, Transfer, CreditRequest } from './types';

export const MOCK_USERS: User[] = [
  { id: 1, name: 'Jean Dupont', email: 'client@usalli.com', role: UserRole.CLIENT, balance: 12500.75 },
  { id: 2, name: 'Admin USALLI', email: 'admin@usalli.com', role: UserRole.ADMIN, balance: 0 },
  { id: 3, name: 'Maria Garcia', email: 'maria@usalli.com', role: UserRole.CLIENT, balance: 7800.20 },
];

export const MOCK_TRANSFERS: Transfer[] = [
  {
    id: 'trf_1',
    userId: 1,
    amount: 500,
    accountHolderName: 'PG&E',
    accountNumber: '987654321',
    routingNumber: '121000358',
    reason: 'Utility Bill #U2023-10-456',
    status: 'completed',
    blockedStep: 0,
    createdAt: new Date('2023-10-15T10:00:00Z'),
  },
  {
    id: 'trf_2',
    userId: 1,
    amount: 12000,
    accountHolderName: 'SF Real Estate Co.',
    accountNumber: '123456789',
    routingNumber: '121000248',
    reason: 'Down payment for condo',
    status: 'blocked',
    blockedStep: 1,
    createdAt: new Date('2023-10-20T14:30:00Z'),
  },
   {
    id: 'trf_3',
    userId: 3,
    amount: 250,
    accountHolderName: 'Amazon Services LLC',
    accountNumber: '5551234567',
    routingNumber: '021000021',
    reason: 'Online purchase',
    status: 'completed',
    blockedStep: 0,
    createdAt: new Date('2023-10-22T09:00:00Z'),
  },
];

export const MOCK_CREDIT_REQUESTS: CreditRequest[] = [
  {
    id: 'cr_1',
    userId: 1,
    amount: 5000,
    reason: 'Home renovation',
    status: 'approved',
    createdAt: new Date('2023-09-10T11:00:00Z'),
  },
  {
    id: 'cr_2',
    userId: 3,
    amount: 10000,
    reason: 'New car down payment',
    status: 'pending',
    createdAt: new Date('2023-10-18T16:00:00Z'),
  },
];