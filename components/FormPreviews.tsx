import React from 'react';
import { TaxReturnData } from '../types';

export const Form1040Preview: React.FC<{ data: TaxReturnData }> = ({ data }) => {
  const w2Income = data.incomes.filter(i => i.type === 'w2').reduce((sum, i) => sum + (i.amount || 0), 0);
  const businessIncome = data.incomes.filter(i => i.type === '1099').reduce((sum, i) => sum + (i.amount || 0), 0);
  const businessExpenses = data.deductions.filter(d => d.category === 'business').reduce((sum, d) => sum + (d.amount || 0), 0);
  const netBusinessIncome = Math.max(0, businessIncome - businessExpenses);
  
  const totalIncome = w2Income + netBusinessIncome;
  
  // Standard Deduction 2024 (Approx)
  const standardDeduction = data.personalInfo.filingStatus === 'married_joint' ? 29200 : 14600;
  
  const taxableIncome = Math.max(0, totalIncome - standardDeduction);
  const totalTax = taxableIncome * 0.15; // Simplified tax calculation
  
  const totalWithholding = data.incomes
    .filter(i => i.type === 'w2' && i.w2)
    .reduce((sum, i) => sum + (i.w2?.federalTaxWithheld || 0), 0);
    
  const refund = Math.max(0, totalWithholding - totalTax);
  const owe = Math.max(0, totalTax - totalWithholding);

  return (
    <div className="bg-white border border-gray-300 text-black font-serif text-sm max-w-2xl mx-auto shadow-lg">
      {/* Header */}
      <div className="border-b-2 border-black p-4 flex justify-between items-center bg-gray-50">
        <div className="w-1/3">
           <h1 className="text-3xl font-bold">1040</h1>
           <p className="text-xs mt-1">U.S. Individual Income Tax Return</p>
        </div>
        <div className="w-1/3 text-center">
            <h2 className="text-2xl font-bold">2024</h2>
        </div>
        <div className="w-1/3 text-right text-xs">
            OMB No. 1545-0074
        </div>
      </div>

      {/* Personal Info */}
      <div className="border-b border-black p-2 bg-blue-50/30">
        <div className="flex gap-4">
             <div className="flex-1">
                 <span className="block text-xs uppercase text-gray-500">Filing Status</span>
                 <span className="font-bold">{data.personalInfo.filingStatus.replace('_', ' ').toUpperCase()}</span>
             </div>
             <div className="flex-1">
                 <span className="block text-xs uppercase text-gray-500">Your First Name</span>
                 <span className="font-bold">{data.personalInfo.firstName || 'Unknown'}</span>
             </div>
             <div className="flex-1">
                 <span className="block text-xs uppercase text-gray-500">Your Last Name</span>
                 <span className="font-bold">{data.personalInfo.lastName || 'Unknown'}</span>
             </div>
        </div>
      </div>

      {/* Income Section */}
      <div className="p-0">
         <Row label="1a. Total amount from Form(s) W-2, box 1" value={w2Income} line="1a" />
         <Row label="8. Other income from Schedule 1 (Business Income)" value={netBusinessIncome} line="8" />
         <Row label="9. Total Income (Add lines 1a and 8)" value={totalIncome} isBold line="9" />
         <Row label="12. Standard Deduction or Itemized Deductions" value={standardDeduction} line="12" />
         <Row label="15. Taxable Income (Subtract line 12 from line 9)" value={taxableIncome} isBold line="15" />
         <Row label="24. Total Tax (Estimated)" value={totalTax} isBold line="24" />
         <Row label="25a. Federal income tax withheld from Forms W-2" value={totalWithholding} line="25a" />
      </div>
      
      {/* Result */}
      <div className="border-t-2 border-black p-4 bg-gray-100">
         {refund > 0 ? (
             <div className="flex justify-between items-center text-green-800">
                 <span className="font-bold text-lg">34. REFUND AMOUNT</span>
                 <span className="font-mono text-xl font-bold">${refund.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
             </div>
         ) : (
             <div className="flex justify-between items-center text-red-800">
                 <span className="font-bold text-lg">37. AMOUNT YOU OWE</span>
                 <span className="font-mono text-xl font-bold">${owe.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
             </div>
         )}
      </div>
    </div>
  );
};

export const ScheduleCPreview: React.FC<{ data: TaxReturnData }> = ({ data }) => {
  const grossReceipts = data.incomes.filter(i => i.type === '1099').reduce((sum, i) => sum + (i.amount || 0), 0);
  const expenses = data.deductions.filter(d => d.category === 'business').reduce((sum, d) => sum + (d.amount || 0), 0);
  const netProfit = grossReceipts - expenses;

  if (grossReceipts === 0 && expenses === 0) {
      return (
          <div className="text-center p-8 bg-gray-50 border border-dashed border-gray-300 rounded-lg">
              <p className="text-gray-500">No Business Income (1099) or Business Expenses detected.</p>
          </div>
      )
  }

  return (
    <div className="bg-white border border-gray-300 text-black font-serif text-sm max-w-2xl mx-auto shadow-lg mt-8">
      <div className="border-b-2 border-black p-4 flex justify-between items-center bg-gray-50">
        <div className="w-2/3">
           <h1 className="text-2xl font-bold">SCHEDULE C</h1>
           <p className="text-sm font-bold">(Form 1040)</p>
           <p className="text-xs mt-1">Profit or Loss From Business (Sole Proprietorship)</p>
        </div>
        <div className="w-1/3 text-center border-l border-gray-300 pl-4">
            <h2 className="text-xl font-bold">2024</h2>
        </div>
      </div>

      <div className="bg-gray-100 px-2 py-1 font-bold border-b border-black text-xs">Part I Income</div>
      <Row label="1. Gross receipts or sales (Total 1099-NEC Income)" value={grossReceipts} line="1" />
      <Row label="7. Gross Income" value={grossReceipts} isBold line="7" />

      <div className="bg-gray-100 px-2 py-1 font-bold border-b border-black text-xs border-t">Part II Expenses</div>
      <Row label="28. Total expenses (Sum of Business Category Deductions)" value={expenses} line="28" />
      
      <div className="bg-gray-100 px-2 py-1 font-bold border-b border-black text-xs border-t">Part II Net Profit</div>
      <Row label="31. Net profit or (loss)" value={netProfit} isBold line="31" />
    </div>
  );
};

const Row: React.FC<{ label: string; value: number; line: string; isBold?: boolean }> = ({ label, value, line, isBold }) => (
    <div className={`flex border-b border-gray-200 ${isBold ? 'bg-gray-50' : ''}`}>
        <div className="w-12 border-r border-gray-200 p-2 text-center font-bold text-xs flex items-center justify-center">{line}</div>
        <div className="flex-1 p-2 text-sm flex items-center">{label}</div>
        <div className={`w-32 border-l border-gray-200 p-2 text-right font-mono flex items-center justify-end ${isBold ? 'font-bold' : ''}`}>
            {value.toLocaleString(undefined, {minimumFractionDigits: 2})}
        </div>
    </div>
);