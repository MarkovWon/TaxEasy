import React, { useState, useMemo } from 'react';
import { HashRouter } from 'react-router-dom';
import { StepIndicator } from './components/StepIndicator';
import { AIChatBot } from './components/AIChatBot';
import { ReceiptScanner } from './components/ReceiptScanner';
import { FormEditor } from './components/FormInputs';
import { Form1040Preview, ScheduleCPreview } from './components/FormPreviews';
import { PersonalInfo, IncomeItem, DeductionItem, TaxReturnData } from './types';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { DollarSign, User, Briefcase, FileText, Trash2, PlusCircle, Save, Edit2, ArrowRight } from 'lucide-react';
import { getTaxSuggestions } from './services/geminiService';

// --- Constants ---
const STEPS = ['Personal Info', 'Income', 'Deductions', 'Review & Forms'];
const FILING_STATUS_OPTIONS = [
  { value: 'single', label: 'Single' },
  { value: 'married_joint', label: 'Married Filing Jointly' },
  { value: 'married_separate', label: 'Married Filing Separately' },
  { value: 'head_household', label: 'Head of Household' },
];

const App: React.FC = () => {
  // --- State ---
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<TaxReturnData>({
    personalInfo: {
      firstName: '',
      lastName: '',
      filingStatus: 'single',
      zipCode: '',
    },
    incomes: [],
    deductions: [],
  });
  const [suggestions, setSuggestions] = useState<string>("");
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  // Form Editing State
  const [editingIncomeId, setEditingIncomeId] = useState<string | null>(null);
  const [addingType, setAddingType] = useState<'w2' | '1099' | null>(null);
  
  // Review Tab State
  const [reviewTab, setReviewTab] = useState<'summary' | 'forms'>('summary');

  // --- Actions ---
  const updatePersonalInfo = (field: keyof PersonalInfo, value: string) => {
    setData(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: value }
    }));
  };

  const handleSaveIncome = (item: IncomeItem) => {
    setData(prev => {
        const exists = prev.incomes.find(i => i.id === item.id);
        if (exists) {
            return { ...prev, incomes: prev.incomes.map(i => i.id === item.id ? item : i) };
        } else {
            return { ...prev, incomes: [...prev.incomes, item] };
        }
    });
    setEditingIncomeId(null);
    setAddingType(null);
  };

  const removeIncome = (id: string) => {
    setData(prev => ({ ...prev, incomes: prev.incomes.filter(i => i.id !== id) }));
  };

  const addDeduction = (deduction?: DeductionItem) => {
    const newItem: DeductionItem = deduction || {
      id: Date.now().toString(),
      description: '',
      amount: 0,
      category: 'other'
    };
    setData(prev => ({ ...prev, deductions: [...prev.deductions, newItem] }));
  };

  const updateDeduction = (id: string, field: keyof DeductionItem, value: any) => {
    setData(prev => ({
      ...prev,
      deductions: prev.deductions.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const removeDeduction = (id: string) => {
    setData(prev => ({ ...prev, deductions: prev.deductions.filter(d => d.id !== id) }));
  };

  // --- Calculations ---
  const totalIncome = useMemo(() => data.incomes.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0), [data.incomes]);
  const totalDeductions = useMemo(() => data.deductions.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0), [data.deductions]);
  
  // Simplified Logic for Demo
  const standardDeduction = data.personalInfo.filingStatus === 'married_joint' ? 29200 : 14600;
  // Use standard if specific deductions are lower (simplified)
  const effectiveDeduction = Math.max(totalDeductions, standardDeduction); 
  
  const taxableIncome = Math.max(0, totalIncome - effectiveDeduction);
  const estimatedTax = taxableIncome * 0.15; // Simplified rate
  
  // Withholding
  const totalWithheld = data.incomes.reduce((acc, curr) => acc + (curr.w2?.federalTaxWithheld || 0), 0);
  
  const chartData = [
    { name: 'Tax Liability', value: estimatedTax, color: '#EF4444' },
    { name: 'Net Income', value: totalIncome - estimatedTax, color: '#10B981' },
  ];

  // --- AI Suggestions ---
  const handleGenerateSuggestions = async () => {
    setLoadingSuggestions(true);
    const context = `
      Filing Status: ${data.personalInfo.filingStatus}
      Total Income: $${totalIncome}
      Current Deductions: $${totalDeductions}
      Deduction Categories used: ${data.deductions.map(d => d.category).join(', ')}
    `;
    try {
        const text = await getTaxSuggestions(context);
        setSuggestions(text);
    } catch (e) {
        setSuggestions("Could not generate suggestions at this time.");
    } finally {
        setLoadingSuggestions(false);
    }
  };

  // --- Render Steps ---
  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-xl font-bold text-gray-800">Taxpayer Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 text-gray-400" size={18} />
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={data.personalInfo.firstName}
                    onChange={(e) => updatePersonalInfo('firstName', e.target.value)}
                    placeholder="John"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 text-gray-400" size={18} />
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={data.personalInfo.lastName}
                    onChange={(e) => updatePersonalInfo('lastName', e.target.value)}
                    placeholder="Doe"
                  />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Filing Status</label>
                <select
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  value={data.personalInfo.filingStatus}
                  onChange={(e) => updatePersonalInfo('filingStatus', e.target.value)}
                >
                  {FILING_STATUS_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
               <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Zip Code</label>
                <input
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={data.personalInfo.zipCode}
                    onChange={(e) => updatePersonalInfo('zipCode', e.target.value)}
                    placeholder="10001"
                  />
              </div>
            </div>
          </div>
        );
      case 1:
        // --- FORM EDITING MODE ---
        if (addingType || editingIncomeId) {
            const initialData = editingIncomeId ? data.incomes.find(i => i.id === editingIncomeId) : undefined;
            const type = addingType || initialData?.type || 'w2';
            
            // Only allow W2 or 1099 editor for now
            if (type === 'w2' || type === '1099') {
                return (
                    <FormEditor 
                        type={type} 
                        initialData={initialData}
                        onSave={handleSaveIncome}
                        onCancel={() => { setAddingType(null); setEditingIncomeId(null); }}
                    />
                )
            }
        }

        // --- LIST MODE ---
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-800">Income Sources</h2>
            <p className="text-gray-500 text-sm">Add your W-2s, 1099s, and other income statements here.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <button 
                    onClick={() => setAddingType('w2')}
                    className="p-4 border border-dashed border-blue-300 bg-blue-50 rounded-xl flex items-center gap-3 hover:bg-blue-100 transition-colors"
                 >
                    <div className="bg-blue-600 text-white p-2 rounded-lg"><PlusCircle size={20} /></div>
                    <div className="text-left">
                        <span className="block font-bold text-blue-900">Add W-2</span>
                        <span className="text-xs text-blue-600">Employee Wages</span>
                    </div>
                 </button>
                 <button 
                    onClick={() => setAddingType('1099')}
                    className="p-4 border border-dashed border-yellow-300 bg-yellow-50 rounded-xl flex items-center gap-3 hover:bg-yellow-100 transition-colors"
                 >
                    <div className="bg-yellow-600 text-white p-2 rounded-lg"><PlusCircle size={20} /></div>
                    <div className="text-left">
                        <span className="block font-bold text-yellow-900">Add 1099-NEC</span>
                        <span className="text-xs text-yellow-700">Contractor Income</span>
                    </div>
                 </button>
            </div>
            
            <div className="space-y-3 mt-6">
                {data.incomes.length === 0 && (
                    <div className="text-center py-8 text-gray-400 italic">No income forms added yet.</div>
                )}
                
                {data.incomes.map((item) => (
                    <div key={item.id} className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm flex justify-between items-center animate-fade-in-up">
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg ${item.type === 'w2' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                {item.type === 'w2' ? 'W-2' : '1099'}
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">{item.source || 'Unknown Payer'}</h4>
                                <p className="text-sm text-gray-500">Amount: ${item.amount.toLocaleString()}</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                             <button onClick={() => setEditingIncomeId(item.id)} className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                                 <Edit2 size={18} />
                             </button>
                             <button onClick={() => removeIncome(item.id)} className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg">
                                 <Trash2 size={18} />
                             </button>
                        </div>
                    </div>
                ))}
            </div>

            {data.incomes.length > 0 && (
                 <div className="bg-gray-900 text-white p-4 rounded-xl flex justify-between items-center mt-6">
                    <span>Total Income</span>
                    <span className="text-xl font-bold">${totalIncome.toLocaleString()}</span>
                 </div>
            )}
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 {/* Left Column: Manual Entry */}
                 <div className="lg:col-span-2 space-y-4">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-xl font-bold text-gray-800">Expenses & Deductions</h3>
                        <button onClick={() => addDeduction()} className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm">
                            <PlusCircle size={18} /> Add Item
                        </button>
                    </div>

                    {data.deductions.map((item) => (
                        <div key={item.id} className="p-4 border border-gray-200 rounded-lg bg-white shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3 items-center relative animate-fade-in-up">
                            <div className="md:col-span-5">
                                <label className="block text-xs text-gray-500 mb-1">Description</label>
                                <input
                                    type="text"
                                    value={item.description}
                                    onChange={(e) => updateDeduction(item.id, 'description', e.target.value)}
                                    className="w-full border-gray-300 rounded p-2 text-sm"
                                    placeholder="Expense description"
                                />
                            </div>
                            <div className="md:col-span-3">
                                <label className="block text-xs text-gray-500 mb-1">Category</label>
                                <select
                                    value={item.category}
                                    onChange={(e) => updateDeduction(item.id, 'category', e.target.value)}
                                    className="w-full border-gray-300 rounded p-2 text-sm bg-white"
                                >
                                    <option value="business">Business</option>
                                    <option value="medical">Medical</option>
                                    <option value="charity">Charity</option>
                                    <option value="education">Education</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div className="md:col-span-3">
                                <label className="block text-xs text-gray-500 mb-1">Amount ($)</label>
                                <input
                                    type="number"
                                    value={item.amount}
                                    onChange={(e) => updateDeduction(item.id, 'amount', parseFloat(e.target.value))}
                                    className="w-full border-gray-300 rounded p-2 text-sm"
                                />
                            </div>
                            <div className="md:col-span-1 text-right">
                                <button 
                                    onClick={() => removeDeduction(item.id)}
                                    className="text-gray-400 hover:text-red-500 p-2 md:mt-4"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                    
                    <div className="bg-green-50 p-4 rounded-lg flex items-center justify-between text-green-800 mt-4 border border-green-200">
                        <span className="font-medium">Total Tracked Deductions:</span>
                        <span className="font-bold text-xl">${totalDeductions.toLocaleString()}</span>
                    </div>
                 </div>

                 {/* Right Column: AI Tools */}
                 <div className="space-y-6">
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                        <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                             <FileText size={18} className="text-blue-600"/> Auto-Scan Receipt
                        </h4>
                        <ReceiptScanner onAddDeduction={addDeduction} />
                    </div>
                 </div>
             </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6 animate-fade-in">
             {/* Tabs */}
             <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit mb-6">
                <button
                    onClick={() => setReviewTab('summary')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${reviewTab === 'summary' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Visual Summary
                </button>
                <button
                    onClick={() => setReviewTab('forms')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${reviewTab === 'forms' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Generated Forms (1040)
                </button>
             </div>

             {reviewTab === 'summary' && (
                <div className="space-y-8">
                    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Tax Return Summary</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={chartData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {chartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                                        <Legend verticalAlign="bottom" height={36} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="space-y-4 flex flex-col justify-center">
                                <div className="flex justify-between p-3 bg-gray-50 rounded">
                                    <span className="text-gray-600">Total Income</span>
                                    <span className="font-semibold">${totalIncome.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between p-3 bg-gray-50 rounded">
                                    <span className="text-gray-600">Effective Deductions</span>
                                    <span className="font-semibold text-green-600">-${effectiveDeduction.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between p-3 bg-gray-50 rounded">
                                    <span className="text-gray-600">Taxable Income</span>
                                    <span className="font-bold text-gray-900">${taxableIncome.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between p-3 bg-blue-50 rounded border border-blue-100">
                                    <span className="text-blue-800 font-medium">Estimated Tax Liability</span>
                                    <span className="font-bold text-blue-900">${estimatedTax.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between p-3 bg-gray-100 rounded">
                                    <span className="text-gray-700 font-medium">Total Withheld (W-2)</span>
                                    <span className="font-bold text-gray-900">${totalWithheld.toLocaleString()}</span>
                                </div>
                                <div className={`flex justify-between p-4 rounded-lg border ${totalWithheld > estimatedTax ? 'bg-green-100 border-green-200 text-green-800' : 'bg-red-100 border-red-200 text-red-800'}`}>
                                    <span className="font-bold text-lg">{totalWithheld > estimatedTax ? 'Estimated Refund' : 'Amount Due'}</span>
                                    <span className="font-bold text-xl">${Math.abs(estimatedTax - totalWithheld).toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-2">
                                <Briefcase className="text-indigo-600" size={24} />
                                <h3 className="text-lg font-bold text-indigo-900">AI Tax Analysis</h3>
                            </div>
                            <button 
                                onClick={handleGenerateSuggestions}
                                disabled={loadingSuggestions}
                                className="text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
                            >
                                {loadingSuggestions ? "Analyzing..." : "Analyze Return"}
                            </button>
                        </div>
                        
                        {suggestions ? (
                            <div className="text-sm text-indigo-800 whitespace-pre-line leading-relaxed">
                                {suggestions}
                            </div>
                        ) : (
                            <p className="text-sm text-indigo-400 italic">Click analyze to see if you missed any deductions based on your profile.</p>
                        )}
                    </div>
                </div>
             )}

             {reviewTab === 'forms' && (
                 <div className="space-y-8 animate-fade-in">
                    <div className="text-center mb-4">
                        <h3 className="text-xl font-bold text-gray-800">Generated Tax Forms</h3>
                        <p className="text-gray-500">Based on the data you entered, here are your prepared forms.</p>
                    </div>
                    <Form1040Preview data={data} />
                    <ScheduleCPreview data={data} />
                 </div>
             )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <HashRouter>
      <div className="min-h-screen bg-gray-100 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm z-10 sticky top-0">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                <FileText size={20} />
              </div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">SmartTax AI</h1>
            </div>
            <div className="text-sm text-gray-500 hidden sm:block">
                Tax Year 2024
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden min-h-[600px] flex flex-col">
                
                {/* Progress Bar */}
                <div className="bg-gray-50 px-8 border-b border-gray-200">
                    <StepIndicator 
                        currentStep={currentStep} 
                        steps={STEPS} 
                        onStepClick={(idx) => idx <= currentStep && setCurrentStep(idx)}
                    />
                </div>

                {/* Content Area */}
                <div className="flex-1 p-8">
                    {renderStepContent()}
                </div>

                {/* Footer Controls - Hide in Edit Mode */}
                {!addingType && !editingIncomeId && (
                    <div className="bg-gray-50 px-8 py-4 border-t border-gray-200 flex justify-between items-center sticky bottom-0">
                        <button
                            onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
                            disabled={currentStep === 0}
                            className={`px-6 py-2.5 rounded-lg font-medium transition-colors ${
                                currentStep === 0 
                                ? 'text-gray-300 cursor-not-allowed' 
                                : 'text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            Back
                        </button>
                        
                        {currentStep < STEPS.length - 1 ? (
                            <button
                                onClick={() => setCurrentStep(prev => Math.min(STEPS.length - 1, prev + 1))}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded-lg font-medium transition-colors shadow-sm hover:shadow-md flex items-center gap-2"
                            >
                                Next Step <ArrowRight size={18} />
                            </button>
                        ) : (
                            <button
                                onClick={() => alert("Tax return filed successfully! (Demo)")}
                                className="bg-green-600 hover:bg-green-700 text-white px-8 py-2.5 rounded-lg font-medium transition-colors shadow-sm hover:shadow-md flex items-center gap-2"
                            >
                                <Save size={18} /> File Return
                            </button>
                        )}
                    </div>
                )}
            </div>
        </main>

        <AIChatBot />
      </div>
    </HashRouter>
  );
};

export default App;