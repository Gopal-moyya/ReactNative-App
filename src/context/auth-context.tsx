import React, { createContext, useCallback, useContext, useState } from 'react';

export interface AuthState {
  phone: string;
  isOtpVerified: boolean;
  companyId: string;
  companyName: string;
  employeeId: string;
  employeeName: string;
  employeeDesignation: string;
  loanEligibility: number;
  isAuthenticated: boolean;
  applicationId: string;
  submittedLoanAmount: number;
  submittedTenure: number;
  submittedEmi: number;
}

interface AuthContextType extends AuthState {
  setPhone: (phone: string) => void;
  setOtpVerified: () => void;
  setEmployee: (data: {
    companyId: string;
    companyName: string;
    employeeId: string;
    employeeName: string;
    employeeDesignation: string;
    loanEligibility: number;
  }) => void;
  setApplicationId: (id: string, loanAmount: number, tenure: number, emi: number) => void;
  clearAuth: () => void;
}

const INITIAL: AuthState = {
  phone: '',
  isOtpVerified: false,
  companyId: '',
  companyName: '',
  employeeId: '',
  employeeName: '',
  employeeDesignation: '',
  loanEligibility: 0,
  isAuthenticated: false,
  applicationId: '',
  submittedLoanAmount: 0,
  submittedTenure: 0,
  submittedEmi: 0,
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(INITIAL);

  const setPhone = useCallback((phone: string) => {
    setState(s => ({ ...s, phone }));
  }, []);

  const setOtpVerified = useCallback(() => {
    setState(s => ({ ...s, isOtpVerified: true }));
  }, []);

  const setEmployee = useCallback(
    (data: {
      companyId: string;
      companyName: string;
      employeeId: string;
      employeeName: string;
      employeeDesignation: string;
      loanEligibility: number;
    }) => {
      setState(s => ({ ...s, ...data, isAuthenticated: true }));
    },
    [],
  );

  const setApplicationId = useCallback(
    (id: string, loanAmount: number, tenure: number, emi: number) => {
      setState(s => ({
        ...s,
        applicationId: id,
        submittedLoanAmount: loanAmount,
        submittedTenure: tenure,
        submittedEmi: emi,
      }));
    },
    [],
  );

  const clearAuth = useCallback(() => setState(INITIAL), []);

  return (
    <AuthContext.Provider
      value={{ ...state, setPhone, setOtpVerified, setEmployee, setApplicationId, clearAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

