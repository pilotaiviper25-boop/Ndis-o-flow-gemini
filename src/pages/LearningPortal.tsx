import React from 'react';
import { BookOpen, FileText, Download, Info, AlertCircle } from 'lucide-react';

export function LearningPortal() {
  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-4 bg-indigo-100 text-indigo-600 rounded-2xl">
          <BookOpen className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">NDIS Learning Portal</h1>
          <p className="text-slate-500 font-medium mt-1">Procedures and information for social workers, support coordinators, and participants.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          
          {/* Day 1 Section */}
          <section className="bg-white p-8 rounded-3xl border-2 border-slate-200 shadow-sm space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">What does Day 1 look like – support coordinators and recovery coaches</h2>
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="#" className="flex items-center gap-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 p-4 rounded-xl transition-colors group">
                <FileText className="w-6 h-6 text-red-500 group-hover:text-indigo-600" />
                <div>
                  <p className="font-bold text-slate-900 group-hover:text-indigo-900">What does day 1 look like</p>
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">PDF 220KB</p>
                </div>
                <Download className="w-4 h-4 text-slate-400 ml-auto group-hover:text-indigo-600" />
              </a>
              <a href="#" className="flex items-center gap-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 p-4 rounded-xl transition-colors group">
                <FileText className="w-6 h-6 text-blue-500 group-hover:text-indigo-600" />
                <div>
                  <p className="font-bold text-slate-900 group-hover:text-indigo-900">What does day 1 look like</p>
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">DOCX 300KB</p>
                </div>
                <Download className="w-4 h-4 text-slate-400 ml-auto group-hover:text-indigo-600" />
              </a>
            </div>
          </section>

          {/* Journey Map Section */}
          <section className="bg-white p-8 rounded-3xl border-2 border-slate-200 shadow-sm space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Accessible support coordinator or recovery coach provider journey map</h2>
            <div className="prose prose-slate max-w-none text-slate-600">
              <p>
                To help support coordinators understand the changes our new computer system and improved processes bring to the NDIS journey, we have created a journey map.
              </p>
              <p>
                This map explains the new plan manager journey with the NDIS, highlighting key improvements for people with disability, participants, NDIS partners and providers.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="#" className="flex items-center gap-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 p-4 rounded-xl transition-colors group">
                <FileText className="w-6 h-6 text-blue-500 group-hover:text-indigo-600" />
                <div>
                  <p className="font-bold text-slate-900 group-hover:text-indigo-900">Provider journey map</p>
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">DOCX 288KB</p>
                </div>
                <Download className="w-4 h-4 text-slate-400 ml-auto group-hover:text-indigo-600" />
              </a>
              <a href="#" className="flex items-center gap-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 p-4 rounded-xl transition-colors group">
                <FileText className="w-6 h-6 text-red-500 group-hover:text-indigo-600" />
                <div>
                  <p className="font-bold text-slate-900 group-hover:text-indigo-900">Provider journey map</p>
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">PDF 241KB</p>
                </div>
                <Download className="w-4 h-4 text-slate-400 ml-auto group-hover:text-indigo-600" />
              </a>
            </div>
            <div className="flex items-start gap-3 bg-amber-50 p-4 rounded-xl border border-amber-200 text-amber-800 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <p><strong>Disclaimer:</strong> the journey map for support coordinators PDF document cannot be read by a screen reader.</p>
            </div>
          </section>

          {/* Info Pack & Checklist Section */}
          <section className="bg-white p-8 rounded-3xl border-2 border-slate-200 shadow-sm space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Support coordinator information pack - August 2025</h2>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="#" className="flex items-center gap-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 p-4 rounded-xl transition-colors group">
                  <FileText className="w-6 h-6 text-red-500 group-hover:text-indigo-600" />
                  <div>
                    <p className="font-bold text-slate-900 group-hover:text-indigo-900">Information pack</p>
                    <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">PDF 328KB</p>
                  </div>
                  <Download className="w-4 h-4 text-slate-400 ml-auto group-hover:text-indigo-600" />
                </a>
                <a href="#" className="flex items-center gap-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 p-4 rounded-xl transition-colors group">
                  <FileText className="w-6 h-6 text-blue-500 group-hover:text-indigo-600" />
                  <div>
                    <p className="font-bold text-slate-900 group-hover:text-indigo-900">Information pack</p>
                    <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">DOCX 256KB</p>
                  </div>
                  <Download className="w-4 h-4 text-slate-400 ml-auto group-hover:text-indigo-600" />
                </a>
              </div>
            </div>

            <hr className="border-slate-200" />

            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Checklist – support coordinators (May 2025)</h2>
              <p className="text-slate-600 mb-4">Support coordinators can prepare for day 1 of our new computer system with our checklist.</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="#" className="flex items-center gap-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 p-4 rounded-xl transition-colors group">
                  <FileText className="w-6 h-6 text-blue-500 group-hover:text-indigo-600" />
                  <div>
                    <p className="font-bold text-slate-900 group-hover:text-indigo-900">Checklist</p>
                    <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">DOCX 307KB</p>
                  </div>
                  <Download className="w-4 h-4 text-slate-400 ml-auto group-hover:text-indigo-600" />
                </a>
                <a href="#" className="flex items-center gap-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 p-4 rounded-xl transition-colors group">
                  <FileText className="w-6 h-6 text-red-500 group-hover:text-indigo-600" />
                  <div>
                    <p className="font-bold text-slate-900 group-hover:text-indigo-900">Checklist</p>
                    <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">PDF 164KB</p>
                  </div>
                  <Download className="w-4 h-4 text-slate-400 ml-auto group-hover:text-indigo-600" />
                </a>
              </div>
            </div>
          </section>

        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-indigo-50 p-6 rounded-3xl border-2 border-indigo-100">
            <div className="flex items-center gap-3 mb-4">
              <Info className="w-6 h-6 text-indigo-600" />
              <h3 className="font-bold text-lg text-indigo-900">Accepting a request for service</h3>
            </div>
            <div className="space-y-4 text-indigo-800 text-sm leading-relaxed">
              <p>
                Support coordinators are encouraged to check the <strong>my NDIS provider portal</strong> regularly because they will have <strong>4 days</strong> to accept or reject a request for service in the portal. After 4 days, the request will be directed to another provider.
              </p>
              <p>
                Support coordinators and psychosocial recovery coaches will be notified in the my NDIS provider portal when there is a new request for service.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
