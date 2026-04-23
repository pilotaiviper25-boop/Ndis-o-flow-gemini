import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { dbService } from "../services/db";
import { Mail, Plus, Search, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

interface Participant {
  id: string;
  name: string;
  email: string;
  phone: string;
  plan_number: string;
  ndisNumber?: string;
  status: "Active" | "Inactive" | "On Hold";
}

export function Participants() {
  const navigate = useNavigate();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection(
      "participants",
      (data) => {
        setParticipants(data as Participant[]);
        setLoading(false);
      },
    );
    return () => unsubscribe();
  }, []);

  const handleInitAdd = () => {
    navigate("/participants/add");
  };

  const handleViewDetails = (participant: Participant) => {
    navigate(`/participants/${participant.id}`);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto min-h-screen bg-slate-50 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-[#1a202c] tracking-tight">
          Participant Registry
        </h1>
        <p className="text-slate-500 font-medium mt-1">
          {participants.length} participants • Full profiles, interaction logs &
          direct messaging
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button className="flex-1 flex items-center justify-center gap-2 bg-white border border-slate-300 text-slate-700 px-6 py-3 rounded-xl font-bold transition-all shadow-sm active:scale-95">
          <Mail className="w-4 h-4 shrink-0" />
          Participant Inbox
        </button>
        <button
          onClick={handleInitAdd}
          className="flex-1 flex items-center justify-center gap-2 bg-[#0066FF] hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-sm active:scale-95"
        >
          <div className="flex -space-x-1">
            <Plus className="w-4 h-4 shrink-0" />
          </div>
          Add Participant
        </button>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, NDIS number, email..."
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 text-slate-800 bg-slate-100 font-medium focus:border-indigo-500 focus:bg-white focus:ring-0 transition-colors"
          />
        </div>

        <div className="relative">
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <select className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 text-slate-800 bg-slate-100 font-medium focus:border-indigo-500 focus:bg-white focus:ring-0 transition-colors appearance-none">
            <option>All Statuses</option>
            <option>Active</option>
            <option>Inactive</option>
            <option>On Hold</option>
          </select>
          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
            <svg
              className="w-4 h-4 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              ></path>
            </svg>
          </div>
        </div>
      </div>

      <div className="space-y-4 pt-2">
        {loading ? (
          <div className="p-12 text-center text-slate-500 font-medium">
            Loading participants...
          </div>
        ) : participants.length === 0 ? (
          <div className="p-12 text-center text-slate-500 font-medium bg-white rounded-2xl border border-slate-200 shadow-sm">
            No participants found. Click "Add Participant" to create one.
          </div>
        ) : (
          participants.map((participant) => (
            <button
              key={participant.id}
              onClick={() => handleViewDetails(participant)}
              className="w-full bg-white rounded-3xl border border-slate-200 p-6 flex items-center justify-between hover:shadow-md hover:-translate-y-0.5 transition-all group text-left"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-lg">
                  {participant.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase()}
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-[#1a202c] text-lg leading-snug">
                    {participant.name}
                  </span>
                  <span className="text-sm font-medium text-slate-500 mb-1">
                    {participant.ndisNumber || "430 123 456"}
                  </span>
                  <div>
                    <span
                      className={cn(
                        "text-[11px] font-bold px-2.5 py-0.5 rounded-md inline-flex items-center border",
                        participant.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : participant.status === "Inactive"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-amber-50 text-amber-700 border-amber-200",
                      )}
                    >
                      {participant.status}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-slate-400 group-hover:text-blue-500 transition-colors">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 5l7 7-7 7"
                  ></path>
                </svg>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
