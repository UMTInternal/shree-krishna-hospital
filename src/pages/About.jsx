import { useState } from 'react';
import {
  TbBuildingHospital,
  TbHeartHandshake,
  TbMapPin,
  TbStethoscope,
  TbWalk,
} from 'react-icons/tb';
import { photos } from '../data/photos.js';
import { doctors } from '../data/doctors.js';

const tabs = [
  { id: 'about', label: 'About the Hospital', icon: TbBuildingHospital },
  { id: 'tour', label: 'A Walk Through Tour', icon: TbWalk },
  { id: 'stories', label: 'Care Approach', icon: TbHeartHandshake },
];

function About() {
  const [activeTab, setActiveTab] = useState('about');

  const careApproach = [
    {
      title: 'Find doctor information',
      description: 'Review the listed doctors, qualifications and OPD timings before contacting the hospital.',
      icon: TbStethoscope,
    },
    {
      title: 'Plan your visit',
      description: 'Use the hospital address and contact details to plan a visit to Karond, Bhopal.',
      icon: TbMapPin,
    },
    {
      title: 'Send an appointment request',
      description: 'Share your enquiry through the website; the hospital team can follow up with you.',
      icon: TbHeartHandshake,
    }
  ];

  // Walk Through Tour Gallery Data
  const tourImages = [
    {
      title: "Our Hospital Building",
      desc: "Shree Krishna Hospital on New Jail Road, Karond, Bhopal.",
      image: photos.buildingFront
    },
    {
      title: "Reception & Registration",
      desc: "Reception and registration area.",
      image: photos.reception
    },
    {
      title: "General Ward",
      desc: "General ward at the hospital.",
      image: photos.generalWard
    },
    {
      title: "General Ward (Another View)",
      desc: "Another view of the general ward.",
      image: photos.generalWard2
    },
    {
      title: "High Dependency Unit (HDU)",
      desc: "High Dependency Unit (HDU).",
      image: photos.hduWard
    },
    {
      title: "Private AC Room",
      desc: "Air-conditioned private room for comfort and privacy.",
      image: photos.privateRoomAc
    },
    {
      title: "Private Room",
      desc: "Quiet single-bed room for a peaceful recovery.",
      image: photos.privateRoom
    },
    {
      title: "Water Treatment Plant",
      desc: "Hospital water treatment plant.",
      image: photos.waterTreatmentPlant2
    }
  ];

  return (
    <section className="relative bg-gradient-to-br from-teal-200 via-teal-100 to-cyan-200 py-16 sm:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
      
      {/* Background Glow Effects */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 sm:w-96 h-80 sm:h-96 bg-teal-300/40 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-80 sm:w-96 h-80 sm:h-96 bg-cyan-300/40 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDuration: '4s' }}></div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <span className="inline-block py-1.5 px-4 rounded-full bg-white/70 text-teal-900 text-xs sm:text-sm font-bold tracking-widest uppercase mb-4 border border-white shadow-md">
            Shree Krishna Hospital · Karond, Bhopal
          </span>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
            About Shree Krishna Hospital
          </h2>
          <p className="mt-3 sm:mt-4 text-slate-700 text-sm sm:text-base lg:text-lg font-medium">
            Explore hospital facilities, listed doctors and practical information to help plan your visit.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-10 grid grid-cols-1 gap-3 sm:mb-12 sm:flex sm:flex-wrap sm:justify-center sm:gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={activeTab === tab.id}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition-all duration-300 shadow-md cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-teal-500/30'
                  : 'bg-white/70 text-slate-700 hover:bg-white border border-white'
              }`}
            >
              <tab.icon className="h-5 w-5" aria-hidden="true" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: ABOUT THE HOSPITAL */}
        {activeTab === 'about' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center animate-[fade-in_0.4s_ease-out]">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/80 group">
              <img 
                src={photos.buildingFront}
                alt="Shree Krishna Hospital building"
                className="w-full h-64 sm:h-[450px] object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent flex items-end p-6">
                <div className="text-white">
                  <span className="text-teal-300 text-xs font-bold uppercase tracking-widest block mb-1">Karond, Bhopal</span>
                  <h4 className="text-xl sm:text-2xl font-black">Shree Krishna Hospital</h4>
                </div>
              </div>
            </div>

            <div className="bg-white/70 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-white shadow-xl space-y-4">
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider block">Hospital information</span>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                Care information and support, close to home
              </h3>
              <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                Shree Krishna Hospital is located in Karond, Bhopal. This website shares the current doctor roster, OPD information, hospital facilities and a way to send appointment enquiries.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-white/80 border border-teal-100 shadow-sm">
                  <TbHeartHandshake className="mb-2 h-7 w-7 text-teal-600" aria-hidden="true" />
                  <h5 className="text-xl sm:text-2xl font-black text-teal-900">24/7</h5>
                  <p className="text-xs text-slate-600 font-medium">Emergency support</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/80 border border-teal-100 shadow-sm">
                  <TbStethoscope className="mb-2 h-7 w-7 text-teal-600" aria-hidden="true" />
                  <h5 className="text-xl sm:text-2xl font-black text-teal-900">{doctors.length}</h5>
                  <p className="text-xs text-slate-600 font-medium">Doctors listed</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: A WALK THROUGH TOUR */}
        {activeTab === 'tour' && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {tourImages.map((item, index) => (
              <div 
                key={index}
                className="group relative rounded-3xl p-[1px] transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl"
              >
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-teal-500 via-cyan-500 to-emerald-500 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="relative flex h-full flex-col justify-between rounded-[23px] border border-white bg-white/70 p-4 shadow-lg backdrop-blur-xl">
                  <div>
                    <div className="mb-4 h-48 w-full overflow-hidden rounded-2xl border border-teal-100 shadow-inner">
                      <img 
                        src={item.image} 
                        alt={item.title} 
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <h4 className="text-base sm:text-lg font-bold text-slate-900 mb-1">{item.title}</h4>
                    <p className="text-slate-700 text-xs sm:text-sm font-medium">{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: CARE APPROACH */}
        {activeTab === 'stories' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {careApproach.map((item) => (
              <div key={item.title} className="group relative rounded-3xl p-[1px] transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-teal-500 via-cyan-500 to-emerald-500 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <article className="relative h-full rounded-[23px] border border-white bg-white/70 p-6 shadow-lg backdrop-blur-xl">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-teal-50 text-teal-800">
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-5 text-lg font-bold text-slate-900">{item.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                </article>
              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
}

export default About;