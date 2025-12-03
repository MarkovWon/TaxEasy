import React, { useState, useEffect } from 'react';
import { Save, X, HelpCircle, Building } from 'lucide-react';
import { IncomeItem, W2Data, Form1099Data } from '../types';

interface FormEditorProps {
  initialData?: IncomeItem;
  type: 'w2' | '1099';
  onSave: (item: IncomeItem) => void;
  onCancel: () => void;
}

export const FormEditor: React.FC<FormEditorProps> = ({ initialData, type, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<IncomeItem>>({
    id: initialData?.id || Date.now().toString(),
    type: type,
    source: initialData?.source || '',
    amount: initialData?.amount || 0,
    w2: initialData?.w2 || { employerEin: '', employerName: '', wages: 0, federalTaxWithheld: 0 },
    form1099: initialData?.form1099 || { payerName: '', payerTin: '', nonEmployeeCompensation: 0 }
  });

  const handleW2Change = (field: keyof W2Data, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      source: field === 'employerName' ? String(value) : prev.source,
      amount: field === 'wages' ? Number(value) : prev.amount,
      w2: { ...prev.w2!, [field]: value }
    }));
  };

  const handle1099Change = (field: keyof Form1099Data, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      source: field === 'payerName' ? String(value) : prev.source,
      amount: field === 'nonEmployeeCompensation' ? Number(value) : prev.amount,
      form1099: { ...prev.form1099!, [field]: value }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData as IncomeItem);
  };

  if (type === 'w2') {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-6 animate-fade-in">
        <div className="flex justify-between items-center mb-6 border-b pb-4">
          <div className="flex items-center gap-2">
             <div className="bg-blue-100 p-2 rounded text-blue-700 font-bold text-lg">W-2</div>
             <h3 className="text-xl font-bold text-gray-800">Wage and Tax Statement</h3>
          </div>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">b. Employer ID Number (EIN)</label>
              <input
                required
                type="text"
                placeholder="XX-XXXXXXX"
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                value={formData.w2?.employerEin}
                onChange={(e) => handleW2Change('employerEin', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">c. Employer's Name</label>
              <input
                required
                type="text"
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none uppercase"
                value={formData.w2?.employerName}
                onChange={(e) => handleW2Change('employerName', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="space-y-2 relative">
              <label className="block text-sm font-bold text-gray-900">1. Wages, tips, other compensation</label>
              <div className="relative">
                 <span className="absolute left-3 top-2.5 text-gray-500">$</span>
                 <input
                    required
                    type="number"
                    className="w-full pl-8 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none font-mono font-medium"
                    value={formData.w2?.wages || ''}
                    onChange={(e) => handleW2Change('wages', parseFloat(e.target.value) || 0)}
                 />
              </div>
              <p className="text-xs text-gray-500">Report this amount on Form 1040, line 1a.</p>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-900">2. Federal income tax withheld</label>
              <div className="relative">
                 <span className="absolute left-3 top-2.5 text-gray-500">$</span>
                 <input
                    required
                    type="number"
                    className="w-full pl-8 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none font-mono font-medium"
                    value={formData.w2?.federalTaxWithheld || ''}
                    onChange={(e) => handleW2Change('federalTaxWithheld', parseFloat(e.target.value) || 0)}
                 />
              </div>
              <p className="text-xs text-gray-500">Payments toward your tax liability.</p>
            </div>
          </div>

          <div className="flex justify-end pt-4 gap-3">
             <button type="button" onClick={onCancel} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
             <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                <Save size={18} /> Save Form W-2
             </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-6 animate-fade-in">
        <div className="flex justify-between items-center mb-6 border-b pb-4">
          <div className="flex items-center gap-2">
             <div className="bg-yellow-100 p-2 rounded text-yellow-800 font-bold text-lg">1099-NEC</div>
             <h3 className="text-xl font-bold text-gray-800">Nonemployee Compensation</h3>
          </div>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-yellow-50 p-4 rounded-md text-sm text-yellow-800 mb-4 flex items-start gap-2">
            <Building size={16} className="mt-0.5" />
            Use this for independent contractor work, freelance earnings, or gig economy income (Schedule C).
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">PAYER'S TIN</label>
              <input
                required
                type="text"
                placeholder="XX-XXXXXXX"
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                value={formData.form1099?.payerTin}
                onChange={(e) => handle1099Change('payerTin', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">PAYER'S Name</label>
              <input
                required
                type="text"
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none uppercase"
                value={formData.form1099?.payerName}
                onChange={(e) => handle1099Change('payerName', e.target.value)}
              />
            </div>
          </div>

          <div className="p-4 rounded-lg border border-gray-200 bg-gray-50">
            <div className="space-y-2 relative">
              <label className="block text-sm font-bold text-gray-900">1. Nonemployee compensation</label>
              <div className="relative">
                 <span className="absolute left-3 top-2.5 text-gray-500">$</span>
                 <input
                    required
                    type="number"
                    className="w-full pl-8 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none font-mono font-medium"
                    value={formData.form1099?.nonEmployeeCompensation || ''}
                    onChange={(e) => handle1099Change('nonEmployeeCompensation', parseFloat(e.target.value) || 0)}
                 />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 gap-3">
             <button type="button" onClick={onCancel} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
             <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                <Save size={18} /> Save Form 1099
             </button>
          </div>
        </form>
    </div>
  );
};