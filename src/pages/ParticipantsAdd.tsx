import { useState, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { dbService } from '../services/db';
import { ChevronLeft } from 'lucide-react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const participantSchema = z.object({
  firstName: z.string().min(2, "Name is required"),
  lastName: z.string().min(2, "Last name is required"),
  dob: z.string().min(1, "Date of birth is required"),
  ndisNumber: z.string().min(1, "NDIS Number is required"),
  email: z.string().email("Invalid email address").optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
  suburb: z.string().optional().or(z.literal('')),
  state: z.string().optional().or(z.literal('')),
  postcode: z.string().optional().or(z.literal('')),
  guardianFullName: z.string().optional().or(z.literal('')),
  guardianEmail: z.string().optional().or(z.literal('')),
  guardianPhone: z.string().optional().or(z.literal('')),
});

type ParticipantFormValues = z.infer<typeof participantSchema>;

export function ParticipantsAdd() {
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<ParticipantFormValues>({
    resolver: zodResolver(participantSchema),
    defaultValues: {
      state: 'Select...'
    }
  });

  const onSubmit = async (data: ParticipantFormValues) => {
    setIsSaving(true);
    try {
      const newParticipant = {
        name: `${data.firstName} ${data.lastName}`,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        ndisNumber: data.ndisNumber,
        dob: data.dob,
        address: data.address,
        suburb: data.suburb,
        state: data.state !== 'Select...' ? data.state : undefined,
        postcode: data.postcode,
        guardian: {
          fullName: data.guardianFullName,
          email: data.guardianEmail,
          phone: data.guardianPhone,
        },
        status: 'Active',
      };
      await dbService.add('participants', newParticipant);
      navigate('/participants');
    } catch (e) {
      console.error(e);
      alert('Failed to save Participant.');
    } finally {
      setIsSaving(false);
    }
  };

  const inputBaseClasses = "w-full px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-800 focus:border-[#0066FF] focus:ring-0 transition-colors";
  const getFieldClasses = (error: any) => 
    `${inputBaseClasses} ${error ? 'border-rose-500 bg-rose-50' : 'bg-white'}`;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto min-h-[calc(100vh-64px)] space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-[#1a202c] tracking-tight">Participant Intake Wizard</h1>
        <p className="text-slate-500 font-medium mt-1">Complete all steps to securely onboard a new participant.</p>
      </div>

      <div className="flex items-center gap-4 py-6 px-2">
        <div className="w-12 h-12 rounded-full border-2 border-[#0066FF] text-[#0066FF] flex items-center justify-center font-bold bg-white z-10 shrink-0 shadow-sm relative"><span className="absolute">1</span></div>
        <div className="h-0.5 bg-slate-300 flex-1 -mx-6 z-0" />
        <div className="w-12 h-12 rounded-full border-2 border-slate-300 text-slate-400 flex items-center justify-center font-bold bg-white z-10 shrink-0 shadow-sm relative"><span className="absolute">2</span></div>
        <div className="h-0.5 bg-slate-300 flex-1 -mx-6 z-0" />
        <div className="w-12 h-12 rounded-full border-2 border-slate-300 text-slate-400 flex items-center justify-center font-bold bg-white z-10 shrink-0 shadow-sm relative"><span className="absolute">3</span></div>
        <div className="h-0.5 bg-slate-300 flex-1 -mx-6 z-0" />
        <div className="w-12 h-12 rounded-full border-2 border-slate-300 text-slate-400 flex items-center justify-center font-bold bg-white z-10 shrink-0 shadow-sm relative"><span className="absolute">4</span></div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-[2rem] border border-slate-200 p-6 sm:p-10 shadow-sm">
        <div className="mb-8">
          <h2 className="text-2xl font-extrabold text-[#1a202c] tracking-tight mb-2">Personal Details</h2>
          <p className="text-sm font-medium text-slate-500">Step 1 of 4 — Participant & guardian info</p>
        </div>

        <div className="space-y-6">
          <h3 className="text-sm font-bold text-slate-500 uppercase pb-2">PARTICIPANT</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            <div className="space-y-2">
              <label className="text-[15px] font-medium text-[#1a202c]">First Name <span className="text-rose-500">*</span></label>
              <input {...register('firstName')} className={getFieldClasses(errors.firstName)} />
              {errors.firstName && <p className="text-rose-500 text-xs font-semibold">{errors.firstName.message}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-[15px] font-medium text-[#1a202c]">Last Name <span className="text-rose-500">*</span></label>
              <input {...register('lastName')} className={getFieldClasses(errors.lastName)} />
              {errors.lastName && <p className="text-rose-500 text-xs font-semibold">{errors.lastName.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-[15px] font-medium text-[#1a202c]">Date of Birth <span className="text-rose-500">*</span></label>
              <div className="relative">
                 <input type="date" {...register('dob')} className={cn(getFieldClasses(errors.dob), "appearance-none bg-white")} />
                 <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                 </div>
              </div>
              {errors.dob && <p className="text-rose-500 text-xs font-semibold">{errors.dob.message}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-[15px] font-medium text-[#1a202c]">NDIS Number <span className="text-rose-500">*</span></label>
              <input {...register('ndisNumber')} className={getFieldClasses(errors.ndisNumber)} />
              {errors.ndisNumber && <p className="text-rose-500 text-xs font-semibold">{errors.ndisNumber.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-[15px] font-medium text-[#1a202c]">Email</label>
              <input type="email" {...register('email')} className={getFieldClasses(errors.email)} />
            </div>
            <div className="space-y-2">
              <label className="text-[15px] font-medium text-[#1a202c]">Phone</label>
              <input type="tel" {...register('phone')} className={getFieldClasses(errors.phone)} />
            </div>
          </div>

          <div className="space-y-5 pt-2">
            <div className="space-y-2">
              <label className="text-[15px] font-medium text-[#1a202c]">Address</label>
              <input {...register('address')} className={getFieldClasses(errors.address)} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div className="space-y-2">
                <label className="text-[15px] font-medium text-[#1a202c]">Suburb</label>
                <input {...register('suburb')} className={getFieldClasses(errors.suburb)} />
              </div>
              <div className="space-y-2">
                <label className="text-[15px] font-medium text-[#1a202c]">State</label>
                <div className="relative">
                  <select {...register('state')} className={cn(getFieldClasses(errors.state), "appearance-none")}>
                    <option>Select...</option>
                    <option>NSW</option>
                    <option>VIC</option>
                    <option>QLD</option>
                    <option>WA</option>
                    <option>SA</option>
                    <option>TAS</option>
                    <option>ACT</option>
                    <option>NT</option>
                  </select>
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-2 w-full md:w-[calc(50%-12px)]">
              <label className="text-[15px] font-medium text-[#1a202c]">Postcode</label>
              <input {...register('postcode')} className={getFieldClasses(errors.postcode)} />
            </div>
          </div>

          <div className="pt-6 border-t border-slate-300 mt-10 space-y-5">
            <h3 className="text-sm font-bold text-slate-500 uppercase pb-2">GUARDIAN / REPRESENTATIVE (IF APPLICABLE)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div className="space-y-2">
                <label className="text-[15px] font-medium text-[#1a202c]">Full Name</label>
                <input {...register('guardianFullName')} className={getFieldClasses(errors.guardianFullName)} />
              </div>
              <div className="space-y-2">
                <label className="text-[15px] font-medium text-[#1a202c]">Email</label>
                <input type="email" {...register('guardianEmail')} className={getFieldClasses(errors.guardianEmail)} />
              </div>
            </div>
            <div className="space-y-2 w-full md:w-[calc(50%-12px)]">
              <label className="text-[15px] font-medium text-[#1a202c]">Phone</label>
              <input type="tel" {...register('guardianPhone')} className={getFieldClasses(errors.guardianPhone)} />
            </div>
          </div>

        </div>
        
        <div className="flex justify-end pt-8 mt-4">
          <button 
            type="submit" 
            disabled={isSaving}
            className="bg-[#0066FF] hover:bg-blue-700 text-white font-bold px-8 py-3.5 rounded-xl shadow-sm transition-all active:scale-95 text-lg disabled:opacity-50 flex items-center gap-2"
          >
            {isSaving ? 'Saving...' : 'Save Participant'}
          </button>
        </div>

      </form>

    </div>
  );
}
