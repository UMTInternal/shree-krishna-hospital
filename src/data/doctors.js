// Doctor roster and OPD details transcribed from the hospital flyer.
export const doctors = [
  {
    id: 1,
    name: 'Dr. Avadhesh Sahu',
    qualification: 'M.D.',
    speciality: 'Director',
  },
  {
    id: 2,
    name: 'Dr. Deepak Barodiya',
    qualification: 'MBBS, MD (Pediatrician)',
    speciality: 'Child Specialist',
    opdDays: 'Daily',
    opdTiming: '10 AM - 2 PM',
  },
  {
    id: 3,
    name: 'Dr. Mohit Arya',
    qualification: 'MBBS, MD (Pediatrician)',
    speciality: 'Child Specialist',
    opdDays: 'Daily',
    opdTiming: '6 PM - 8 PM',
  },
  {
    id: 4,
    name: 'Dr. B.S. Yadav',
    qualification: 'MBBS, MD (Pediatrician)',
    speciality: 'Pediatrician',
  },
  {
    id: 5,
    name: 'Dr. Ankita Dashore',
    qualification: 'MBBS, DNB (MD), DCH, Pediatrics, PGPN (Boston, USA)',
    speciality: 'Pediatrics',
  },
  {
    id: 6,
    name: 'Dr. Ajay Jain',
    qualification: 'MBBS, MS, MCh',
    speciality: 'Pediatric Surgeon',
    opdDays: 'Daily',
    opdTiming: '5 PM - 7 PM',
  },
  {
    id: 7,
    name: 'Dr. Yashaswini Mishra',
    qualification: 'MBBS, MS, FMAS',
    speciality: 'Obstetrician & Gynecologist',
    opdDays: 'Daily',
    opdTiming: '5 PM - 7 PM',
  },
  {
    id: 8,
    name: 'Dr. Shubham Upadhyay',
    qualification: 'MBBS, MS (Orthopaedics)',
    speciality: 'Orthopaedic',
    opdDays: 'Daily',
    opdTiming: '4 PM - 6 PM',
  },
  {
    id: 9,
    name: 'Dr. Utsav Yadav',
    qualification: 'MBBS, MD Medicine',
    speciality: 'General Medicine',
    opdDays: 'Daily',
    opdTiming: '2 PM - 6 PM',
  },
  {
    id: 10,
    name: 'Dr. Tarla Shilpi',
    qualification: 'MBBS, MD (Obstetrics & Gynaecology)',
    speciality: 'Obstetrician & Gynecologist',
  },
]

export function initials(name) {
  const parts = name.replace(/^Dr\.\s*/, '').split(/\s+/)
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}
