export interface W2Data {
  employerEin: string;
  employerName: string;
  wages: number;
  federalTaxWithheld: number;
}

export interface Form1099Data {
  payerName: string;
  payerTin: string;
  nonEmployeeCompensation: number;
}

export interface IncomeItem {
  id: string;
  source: string; // Display name
  amount: number;
  type: 'w2' | '1099' | 'investment' | 'other';
  w2?: W2Data;
  form1099?: Form1099Data;
}

export interface DeductionItem {
  id: string;
  description: string;
  amount: number;
  category: 'business' | 'medical' | 'charity' | 'education' | 'other';
  date?: string;
}

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  filingStatus: 'single' | 'married_joint' | 'married_separate' | 'head_household';
  zipCode: string;
}

export interface TaxReturnData {
  personalInfo: PersonalInfo;
  incomes: IncomeItem[];
  deductions: DeductionItem[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface ReceiptData {
  merchant: string;
  date: string;
  amount: number;
  category: string;
  summary: string;
}