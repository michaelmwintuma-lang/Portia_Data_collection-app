import React from 'react';
import {
  Building2,
  ClipboardCheck,
  Eye,
  PackageCheck,
  ArrowRight,
  GraduationCap,
  MapPin,
  UserCheck,
} from 'lucide-react';
import type { RouteView } from '../types/research';

interface HomePageProps {
  onSelectForm: (view: RouteView) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onSelectForm }) => {
  const forms: {
    id: RouteView;
    title: string;
    who: string;
    collects: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'form1',
      title: '1. Healthcare Worker Questionnaire',
      who: 'Eligible healthcare workers (self-administered, ≥ 6 months at facility)',
      collects:
        'Socio-demographics, waste segregation & IPC knowledge, self-reported practices, sharps injury, training, workload, attitudes, norms & perceived control.',
      icon: <ClipboardCheck className="w-6 h-6 text-[#bd3b35]" />,
    },
    {
      id: 'form2',
      title: '2. Observation Checklist',
      who: 'Trained researcher / observer',
      collects:
        'Direct observation of actual waste segregation practices, colour-coding, sharps safety, hand hygiene opportunities, PPE use, and cleaning compliance.',
      icon: <Eye className="w-6 h-6 text-[#bd3b35]" />,
    },
    {
      id: 'form3',
      title: '3. Facility Assessment',
      who: 'Researcher (inspection & authorised facility verification)',
      collects:
        'Facility ownership, level, urban/peri-urban/rural setting, services, bed capacity, waste treatment/collection, written policies, and IPC committee support.',
      icon: <Building2 className="w-6 h-6 text-[#bd3b35]" />,
    },
    {
      id: 'form4',
      title: '4. Department Resource Checklist',
      who: 'Researcher (direct department inspection)',
      collects:
        'Availability and functionality of colour-coded bins, liners, sharps boxes, PPE, handwashing stations, alcohol hand rub, guidelines, and disinfectants.',
      icon: <PackageCheck className="w-6 h-6 text-[#bd3b35]" />,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-lg bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="max-w-4xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#bd3b35]">
            Quantitative Analytical Cross-Sectional Multi-Facility Study
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
            Waste Segregation Practices and Infection Control Compliance Among Healthcare Workers: A Multi-Facility Study in Wa Municipality, Upper West Region, Ghana
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            This academic study examines how healthcare waste is separated and how infection prevention and control (IPC) guidelines are followed across public and private health facilities in Wa Municipality. Your participation is voluntary, anonymous, and takes about 10–15 minutes.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-sm text-slate-700 border-t border-slate-100">
            <div className="flex items-center gap-2 pt-2">
              <UserCheck className="w-4 h-4 text-[#bd3b35] shrink-0" />
              <span>
                <strong>Researcher:</strong> Yagason Portia
              </span>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <GraduationCap className="w-4 h-4 text-[#bd3b35] shrink-0" />
              <span>SD Dombo UBIDS, Ghana</span>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <MapPin className="w-4 h-4 text-[#bd3b35] shrink-0" />
              <span>Wa Municipality, Upper West Region</span>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <h2 className="text-base font-bold text-slate-900">Data Collection Instruments</h2>
          <p className="text-xs text-slate-500">All four forms are independent and save directly to Google Sheets</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {forms.map((form) => (
            <div
              key={form.id}
              className="rounded-lg bg-white border border-slate-200 hover:border-[#bd3b35] p-6 shadow-sm flex flex-col justify-between transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-[#fdf3f2] border border-[#f6cdcb]">
                    {form.icon}
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{form.title}</h3>
                </div>
                <p className="text-xs font-medium text-slate-700 bg-slate-100 inline-block px-2.5 py-1 rounded">
                  Completed by: {form.who}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">{form.collects}</p>
              </div>

              <div className="pt-5">
                <button
                  onClick={() => onSelectForm(form.id)}
                  className="w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-md bg-[#bd3b35] hover:bg-[#a3302b] active:scale-[0.98] text-white font-semibold text-sm px-4 py-2.5 transition-all duration-150 cursor-pointer"
                >
                  <span>Open Form</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
