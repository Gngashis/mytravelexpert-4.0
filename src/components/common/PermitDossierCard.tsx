import React, { useState } from 'react';
import { ShieldCheck, AlertCircle, FileCheck, Clock, Users, ArrowUpRight } from 'lucide-react';
import { OFFICIAL_PERMIT_RULES, PermitRule } from '../../data/verifiedPermits';

interface PermitDossierCardProps {
  territory: 'Sikkim' | 'Bhutan' | 'West Bengal' | 'Arunachal Pradesh' | 'Assam' | 'Meghalaya';
  destinationName?: string;
  className?: string;
}

export const PermitDossierCard: React.FC<PermitDossierCardProps> = ({
  territory,
  destinationName = 'This Destination',
  className = ''
}) => {
  const [applicantType, setApplicantType] = useState<'Indian National' | 'Foreign National'>('Indian National');

  const applicableRules = OFFICIAL_PERMIT_RULES.filter((r) => {
    if (territory === 'Sikkim' && r.territory === 'Sikkim') return true;
    if (territory === 'Bhutan' && r.territory === 'Bhutan') return true;
    return false;
  });

  if (territory === 'Arunachal Pradesh') {
    return (
      <div className={`p-6 rounded-2xl bg-[#FAF8F3] border border-[#C85A32]/30 shadow-sm ${className}`}>
        <div className="flex items-center gap-2.5 text-[#162620]">
          <ShieldCheck className="w-5 h-5 text-[#C85A32]" />
          <h3 className="font-serif-display text-xl text-[#162620]">Mandatory Permit Required · Arunachal Pradesh</h3>
        </div>
        <p className="text-sm text-[#4E5A55] mt-2 leading-relaxed">
          Entry to {destinationName} (Arunachal Pradesh) requires an official <strong>Inner Line Permit (ILP)</strong> for Indian nationals (issued via the Government of Arunachal Pradesh e-ILP portal) and a <strong>Protected Area Permit (PAP)</strong> for foreign nationals. Carry valid government photo ID and passport photos; our Bagdogra operations desk guides permit documentation prior to departure.
        </p>
      </div>
    );
  }

  if (applicableRules.length === 0) {
    return (
      <div className={`p-6 rounded-2xl bg-[#FAF8F3] border border-[#162620]/14 shadow-sm ${className}`}>
        <div className="flex items-center gap-2.5 text-[#162620]">
          <ShieldCheck className="w-5 h-5 text-[#B88B4A]" />
          <h3 className="font-serif-display text-xl text-[#162620]">Permit &amp; Border Status</h3>
        </div>
        <p className="text-sm text-[#4E5A55] mt-2 leading-relaxed">
          Standard domestic access applies for {destinationName}. No restricted military or inner-line permits are required for standard tourist zones in this hub; a valid government photo ID is required for hotel check-ins and wildlife sanctuary entry.
        </p>
      </div>
    );
  }

  const activeRule =
    applicableRules.find((r) => r.applicantType === applicantType) || applicableRules[0];

  return (
    <div className={`rounded-2xl bg-[#FAF8F3] border border-[#162620]/14 p-6 sm:p-8 shadow-sm ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#162620]/12">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#C85A32] font-semibold block">
            Official Regulatory Dossier · {territory}
          </span>
          <h3 className="font-serif-display text-2xl sm:text-3xl text-[#162620] mt-1">
            Permits, Border Passes &amp; Government Regulations
          </h3>
        </div>

        {/* Applicant Type Toggle */}
        <div className="flex rounded-xl bg-[#F4F0E8] p-1 border border-[#162620]/10" role="group" aria-label="Applicant nationality toggle">
          {(['Indian National', 'Foreign National'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setApplicantType(type)}
              aria-pressed={applicantType === type}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg font-mono-tech text-xs uppercase tracking-wider transition-all cursor-pointer ${
                applicantType === type
                  ? 'bg-[#162620] text-[#F4F0E8] font-bold shadow-sm'
                  : 'text-[#4E5A55] hover:text-[#162620]'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Main Advisory Grid */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Required Documents & Validity */}
        <div className="space-y-4">
          <div>
            <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] font-semibold block">
              01 · Mandatory Permit Type
            </span>
            <p className="font-serif-display text-xl text-[#162620] mt-0.5">
              {activeRule.permitName}
            </p>
            <p className="text-xs text-[#4E5A55] mt-1 leading-relaxed">
              Zone: {activeRule.zone}
            </p>
          </div>

          <div>
            <span className="font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold block mb-1.5">
              Accepted Official ID Documents:
            </span>
            <ul className="space-y-1.5 text-xs text-[#162620]">
              {activeRule.validIdDocuments.map((doc, i) => (
                <li key={i} className="flex items-start gap-2">
                  <FileCheck className="w-3.5 h-3.5 text-[#B88B4A] shrink-0 mt-0.5" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>

          {activeRule.invalidIdDocuments && activeRule.invalidIdDocuments.length > 0 && (
            <div className="p-3.5 rounded-xl bg-[#FAF1EE] border border-[#C85A32]/25 text-xs text-[#162620]">
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#C85A32] font-bold block mb-1">
                Strict Warning — Invalid Identification:
              </span>
              <ul className="space-y-1 text-[#C85A32]">
                {activeRule.invalidIdDocuments.map((doc, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Column: Timings, Closures & Desk Protocol */}
        <div className="space-y-4">
          <div>
            <span className="font-mono-tech text-xs uppercase tracking-wider text-[#B88B4A] font-semibold block">
              02 · Schedule, Closures &amp; SDF Rules
            </span>
            <div className="mt-1 p-3.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/12 text-xs text-[#162620] leading-relaxed">
              {activeRule.scheduleNotes}
            </div>
          </div>

          <div>
            <span className="font-mono-tech text-xs uppercase tracking-wider text-[#162620] font-semibold block">
              03 · Processing Time &amp; Lead Time
            </span>
            <p className="text-xs text-[#4E5A55] mt-1 flex items-start gap-2">
              <Clock className="w-3.5 h-3.5 text-[#B88B4A] shrink-0 mt-0.5" />
              <span>{activeRule.processingTime}</span>
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#162620] text-[#F4F0E8] space-y-1.5">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#B88B4A] font-bold block">
              Bagdogra Operations Desk Assistance
            </span>
            <p className="text-xs text-[#F4F0E8]/85 leading-relaxed">
              {activeRule.deskAssistance}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
