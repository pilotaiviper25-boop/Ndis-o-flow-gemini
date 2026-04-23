import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useEffect } from 'react';
import { Sparkles, AlertCircle } from 'lucide-react';

const participantSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  planNumber: z.string().min(1, "Plan number is required").regex(/^(\d{3} \d{3} \d{3}|\d{9})$/, "Must be 9 digits (e.g., 430 123 456)"),
  planStartDate: z.string().min(1, "Start date is required"),
  planEndDate: z.string().min(1, "End date is required"),
  fundingType: z.enum(["NDIA Managed", "Plan Managed", "Self Managed"]),
  status: z.enum(["Active", "Inactive", "On Hold"]),
});

type ParticipantFormValues = z.infer<typeof participantSchema>;

const formatNDISNumber = (val: string) => {
  const cleaned = val.replace(/\D/g, '');
  const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,3})$/);
  if (!match) return cleaned;
  return !match[2] ? match[1] : `${match[1]} ${match[2]}${match[3] ? ` ${match[3]}` : ''}`;
};

export function ParticipantForm({ onSubmit, defaultValues }: { onSubmit: (data: ParticipantFormValues) => void, defaultValues?: Partial<ParticipantFormValues> }) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<ParticipantFormValues>({
    resolver: zodResolver(participantSchema),
    defaultValues,
  });

  useEffect(() => {
    if (defaultValues) {
      reset(defaultValues);
    }
  }, [defaultValues, reset]);

  const inputBaseClasses = "w-full p-3 rounded-xl border-2 bg-white transition-all duration-200 outline-none";
  const getFieldClasses = (error: any) => 
    `${inputBaseClasses} ${error ? 'border-rose-500 focus:border-rose-600 focus:ring-4 focus:ring-rose-500/20' : 'border-slate-300 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/20'}`;

  const planNumberReg = register("planNumber");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
          <Sparkles className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Participant Details</h2>
          <p className="text-slate-500 font-medium text-sm mt-1">Fields marked with <span className="text-rose-500 font-bold">*</span> are required.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
            <span>Full Name <span className="text-rose-500">*</span></span>
          </label>
          <input 
            {...register("fullName")} 
            className={getFieldClasses(errors.fullName)} 
            placeholder="e.g. Jane Doe"
          />
          {errors.fullName && <p className="text-rose-500 text-xs font-semibold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.fullName.message}</p>}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
            <span>Email <span className="text-rose-500">*</span></span>
          </label>
          <input 
            {...register("email")} 
            className={getFieldClasses(errors.email)} 
            placeholder="e.g. jane@example.com"
          />
          {errors.email && <p className="text-rose-500 text-xs font-semibold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.email.message}</p>}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
            <span>Phone <span className="text-rose-500">*</span></span>
          </label>
          <input 
            {...register("phone")} 
            className={getFieldClasses(errors.phone)} 
            placeholder="e.g. 0400 000 000"
          />
          {errors.phone && <p className="text-rose-500 text-xs font-semibold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.phone.message}</p>}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
            <span>NDIS Plan Number <span className="text-rose-500">*</span></span>
            <span className="text-xs text-indigo-500 font-medium bg-indigo-50 px-2 py-0.5 rounded-md">Auto-formats</span>
          </label>
          <input 
            {...planNumberReg}
            onChange={(e) => {
              e.target.value = formatNDISNumber(e.target.value);
              planNumberReg.onChange(e);
            }}
            className={getFieldClasses(errors.planNumber)} 
            placeholder="XXX XXX XXX"
          />
          {errors.planNumber && <p className="text-rose-500 text-xs font-semibold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.planNumber.message}</p>}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
            <span>Plan Start Date <span className="text-rose-500">*</span></span>
          </label>
          <input 
            type="date" 
            {...register("planStartDate")} 
            className={getFieldClasses(errors.planStartDate)} 
          />
          {errors.planStartDate && <p className="text-rose-500 text-xs font-semibold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.planStartDate.message}</p>}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
            <span>Plan End Date <span className="text-rose-500">*</span></span>
          </label>
          <input 
            type="date" 
            {...register("planEndDate")} 
            className={getFieldClasses(errors.planEndDate)} 
          />
          {errors.planEndDate && <p className="text-rose-500 text-xs font-semibold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.planEndDate.message}</p>}
        </div>
        <div className="space-y-2 md:col-span-1">
          <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
            <span>Funding Type <span className="text-rose-500">*</span></span>
          </label>
          <select {...register("fundingType")} className={getFieldClasses(errors.fundingType)}>
            <option value="NDIA Managed">NDIA Managed</option>
            <option value="Plan Managed">Plan Managed</option>
            <option value="Self Managed">Self Managed</option>
          </select>
          {errors.fundingType && <p className="text-rose-500 text-xs font-semibold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.fundingType.message}</p>}
        </div>
        <div className="space-y-2 md:col-span-1">
          <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
            <span>Status <span className="text-rose-500">*</span></span>
          </label>
          <select {...register("status")} className={getFieldClasses(errors.status)}>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="On Hold">On Hold</option>
          </select>
          {errors.status && <p className="text-rose-500 text-xs font-semibold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.status.message}</p>}
        </div>
      </div>

      <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition-all shadow-sm shadow-indigo-200 mt-4 active:scale-[0.98]">
        Save Participant Details
      </button>
    </form>
  );
}
