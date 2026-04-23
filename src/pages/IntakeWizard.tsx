import React, { useState } from 'react';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { dbService } from '../services/db';

export function IntakeWizard() {
  const [step, setStep] = useState(1);
  const [extractedData, setExtractedData] = useState<any>(null);

  const handleSimulateCompletion = () => {
    setExtractedData({
      name: 'John Doe',
      ndisNumber: '430 123 456',
      planStart: '2026-01-01',
      planEnd: '2027-01-01',
      status: 'Active'
    });
    setStep(3);
  };

  const handleCreateProfile = async () => {
    if (extractedData) {
      try {
        await dbService.add('participants', extractedData);
        alert('Profile created successfully!');
        setStep(1);
        setExtractedData(null);
      } catch (error) {
        console.error('Failed to create profile:', error);
        alert('Failed to create profile.');
      }
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-cyan-100 text-cyan-600 rounded-full mb-4">
          <Sparkles className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">AI Intake Wizard</h1>
        <p className="text-slate-500 mt-2">Let AI help you extract and structure participant data from intake forms and NDIS plans.</p>
      </div>
      
      <Card className="p-8">
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">Step 1: Upload Documents</h2>
            <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-12 text-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer">
              <p className="text-slate-500 mb-4">Drag and drop NDIS plans, referral forms, or medical reports here.</p>
              <Button onClick={() => setStep(2)}>Browse Files</Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">Step 2: AI Analysis</h2>
            <div className="flex items-center justify-center p-12">
              <div className="text-center space-y-4">
                <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-slate-500">Extracting participant details, goals, and funding...</p>
                <Button variant="outline" onClick={handleSimulateCompletion} className="mt-4">Simulate Completion</Button>
              </div>
            </div>
          </div>
        )}

        {step === 3 && extractedData && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 text-emerald-600 mb-6">
              <CheckCircle2 className="w-6 h-6" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Extraction Complete</h2>
            </div>
            
            <div className="space-y-4 bg-slate-50 dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-500 block">Name</span>
                  <span className="font-medium">{extractedData.name}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">NDIS Number</span>
                  <span className="font-medium">{extractedData.ndisNumber}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Plan Start</span>
                  <span className="font-medium">{extractedData.planStart}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Plan End</span>
                  <span className="font-medium">{extractedData.planEnd}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setStep(1)}>Start Over</Button>
              <Button onClick={handleCreateProfile} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                Create Profile <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
