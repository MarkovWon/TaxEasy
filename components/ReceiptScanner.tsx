import React, { useState } from 'react';
import { Upload, Loader2, FileText, CheckCircle, Plus } from 'lucide-react';
import { analyzeReceiptImage } from '../services/geminiService';
import { DeductionItem } from '../types';

interface ReceiptScannerProps {
  onAddDeduction: (deduction: DeductionItem) => void;
}

export const ReceiptScanner: React.FC<ReceiptScannerProps> = ({ onAddDeduction }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Basic validation
    if (!file.type.startsWith('image/')) {
        setError("Please upload an image file (JPEG, PNG).");
        return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        // Extract raw base64 without prefix
        const base64Data = base64String.split(',')[1];
        
        try {
            const data = await analyzeReceiptImage(base64Data, file.type);
            
            // Map ReceiptData to DeductionItem
            const newDeduction: DeductionItem = {
                id: Date.now().toString(),
                description: `${data.merchant} - ${data.category}`,
                amount: data.amount,
                category: 'business', // Default, user can change later
                date: data.date
            };
            
            onAddDeduction(newDeduction);
        } catch (err) {
            console.error(err);
            setError("Could not analyze image. Please try a clearer photo.");
        } finally {
            setIsAnalyzing(false);
            // Reset input
            event.target.value = '';
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError("Error reading file.");
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gray-50 text-center hover:bg-blue-50 transition-colors relative">
        <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={isAnalyzing}
        />
        
        {isAnalyzing ? (
            <div className="flex flex-col items-center justify-center py-4">
                <Loader2 className="animate-spin text-blue-600 mb-2" size={32} />
                <p className="text-sm text-gray-600 font-medium">Gemini is analyzing your receipt...</p>
                <p className="text-xs text-gray-400">Extracting merchant, date, and amount</p>
            </div>
        ) : (
            <div className="flex flex-col items-center justify-center py-2 pointer-events-none">
                <div className="bg-blue-100 p-3 rounded-full mb-3 text-blue-600">
                    <Upload size={24} />
                </div>
                <h4 className="text-gray-900 font-medium mb-1">Upload Receipt or Invoice</h4>
                <p className="text-sm text-gray-500 max-w-xs mx-auto">
                    Take a photo of your receipt. AI will automatically extract the details and add it to your deductions.
                </p>
            </div>
        )}
        
        {error && (
            <div className="mt-4 p-2 bg-red-100 text-red-700 text-sm rounded-lg flex items-center justify-center gap-2">
                <FileText size={16} /> {error}
            </div>
        )}
    </div>
  );
};
