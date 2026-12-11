import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TbCalendarEvent,
  TbCalendarPlus,
  TbCertificate,
  TbClock,
  TbInfoCircle,
  TbStethoscope,
  TbUser,
  TbX,
} from 'react-icons/tb';
import { doctors as doctorsList, initials } from '../data/doctors.js';

function Doctors() {
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-teal-200 via-teal-100 to-cyan-200 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="pointer-events-none absolute left-1/4 top-1/3 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-300/40 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-1/3 right-1/4 h-80 w-80 translate-x-1/2 translate-y-1/2 rounded-full bg-cyan-300/40 blur-[120px]" />
      <div className="relative z-10 mx-auto max-w-7xl">

        {/* Section Header */}
        <div className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">

          <span className="mb-4 inline-block rounded-full border border-teal-400/50 bg-teal-300/60 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-teal-900 shadow-md sm:text-sm">
            Shree Krishna Hospital · Karond, Bhopal
          </span>

          <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Our doctors
          </h1>

          <p className="mt-3 text-sm font-medium leading-7 text-slate-700 sm:text-base">
            Meet our doctors and check the OPD timings listed for each specialist. Please contact the hospital to confirm availability.
          </p>
        </div>

        {/* Fully Responsive Doctors Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">

          {doctorsList.map((doc) => (
            <div
              key={doc.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/80 bg-white/70 p-5 shadow-lg backdrop-blur-xl transition-all duration-500 hover:-translate-y-3 hover:scale-[1.02] hover:shadow-2xl"
            >

              <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-teal-400 to-cyan-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

              <div>

                {/* Doctor Avatar */}
                <div className="relative mb-4 flex h-36 w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-teal-100 via-cyan-50 to-cyan-100 shadow-inner transition-shadow duration-500 group-hover:shadow-lg">

                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-cyan-700 text-2xl font-black text-white shadow-lg transition-transform duration-500 group-hover:scale-110">
                    {initials(doc.name)}
                  </div>

                  <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-teal-900/80 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-md">
                    <TbCalendarEvent className="h-3.5 w-3.5" aria-hidden="true" />
                    {doc.opdDays || 'Please confirm'}
                  </div>

                </div>

                {/* Doctor Info */}
                <h2 className="text-lg font-bold text-slate-900 transition-all duration-300 group-hover:translate-x-1 group-hover:text-teal-700">
                  {doc.name}
                </h2>

                <p className="mt-0.5 flex items-start gap-1.5 text-xs font-semibold text-teal-700 transition-transform duration-300 group-hover:translate-x-1">
                  <TbStethoscope className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
                  {doc.speciality}
                </p>

                <p className="mt-1 flex items-start gap-1.5 text-xs font-medium text-slate-500 transition-transform duration-300 group-hover:translate-x-1">
                  <TbCertificate className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
                  {doc.qualification}
                </p>

                <p className="mt-1 flex items-start gap-1.5 text-xs font-medium text-slate-600 transition-transform duration-300 group-hover:translate-x-1">
                  <TbClock className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
                  {doc.opdTiming || 'Please contact hospital'}
                </p>

              </div>

              {/* Action Button */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">

                <button
                  onClick={() => setSelectedDoctor(doc)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-center text-xs font-bold text-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:bg-teal-700 hover:shadow-lg"
                >
                  <TbUser className="h-4 w-4" aria-hidden="true" />
                  View doctor details
                </button>

              </div>

            </div>
          ))}

        </div>

        {/* Roster Note */}
        <div className="mx-auto mt-10 flex max-w-3xl items-start gap-3 rounded-2xl border border-white/80 bg-white/70 p-4 shadow-md backdrop-blur-xl sm:mt-12 sm:p-5">
          <TbInfoCircle className="h-6 w-6 shrink-0 text-teal-700" aria-hidden="true" />
          <ul className="text-sm text-slate-700 font-medium space-y-1">
            <li>OPD timings are shown where listed on the hospital flyer.</li>
            <li>Please contact the hospital to confirm availability and book an appointment.</li>
          </ul>
        </div>

      </div>

      {/* Doctor Details Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" onClick={() => setSelectedDoctor(null)}>

          <div role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()} className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 relative shadow-2xl animate-[fade-in_0.3s_ease-out]">

            {/* Close Button */}
            <button
              type="button"
              aria-label="Close"
              onClick={() => setSelectedDoctor(null)}
              className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 hover:scale-110 hover:rotate-90 text-slate-700 w-8 h-8 rounded-full flex items-center justify-center font-bold transition-all duration-300"
            >
              <TbX className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-4 mb-4 pr-10">

              <div className="w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-700 text-white text-xl font-black flex items-center justify-center shadow-md">
                {initials(selectedDoctor.name)}
              </div>

              <div>
                <h3 className="text-xl font-black text-slate-900">
                  {selectedDoctor.name}
                </h3>

                <p className="text-teal-700 text-xs font-semibold">
                  {selectedDoctor.speciality}
                </p>

                <p className="text-slate-500 text-xs">
                  {selectedDoctor.qualification}
                </p>
              </div>

            </div>

            <div className="space-y-3 text-slate-700 text-sm">

              <div>
                <span className="font-bold text-xs uppercase tracking-wider text-slate-400 block mb-1">
                  Qualification
                </span>
                <p className="font-medium text-slate-900">
                  {selectedDoctor.qualification}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="font-bold text-xs uppercase tracking-wider text-slate-400 block mb-1">
                    OPD Day
                  </span>
                  <p className="font-medium text-slate-900">{selectedDoctor.opdDays || 'Please confirm'}</p>
                </div>
                <div>
                  <span className="font-bold text-xs uppercase tracking-wider text-slate-400 block mb-1">
                    OPD Timing
                  </span>
                  <p className="font-medium text-slate-900">{selectedDoctor.opdTiming || 'Please contact hospital'}</p>
                </div>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed bg-teal-50 border border-teal-100 rounded-xl p-3">
                OPD timings are based on the hospital flyer. Please contact the Reception / OPD Desk to confirm availability.
              </p>

            </div>

            <div className="mt-6">

              <Link
                to="/contact#appointment"
                onClick={() => setSelectedDoctor(null)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:scale-[1.01] hover:bg-teal-700 hover:shadow-xl active:scale-95"
              >
                <TbCalendarPlus className="h-5 w-5" aria-hidden="true" />
                Request an appointment
              </Link>

            </div>

          </div>
        </div>
      )}

    </section>
  );
}

export default Doctors;
