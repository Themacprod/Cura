export const shiftDictionary = {
  "URG8": 330,
  "URG9": 330,
  "ART8": 450,
  "BBMAT": 450,
  "CS8": 450,
  "CS8*": 450,
  "JSDN": 720,
  "JSDC*": 732,
  "NSDN": 720,
  "NSDC*": 732,
  "GHR": 480,
  "CCS": 570,
  "CADG": 702,
  "POSTN": 450,
  "GYN830": 450,
  "ETP": 450,
  "RECHO": 450,
  "ORTH": 450,
  "R.H.": 0,
  "R.C.": 0,
  "Rtp": 0,
  "RCS": 0,
  "A": 0,
  "F.C.": 0
};

export const availableShifts = Object.keys(shiftDictionary);

export const balanceToMinutes = (balanceStr) => {
  const isNegative = balanceStr.startsWith('-');
  const cleanStr = balanceStr.replace('+', '').replace('-', '');
  const [hours, minutes] = cleanStr.split('h').map(Number);
  return isNegative ? -((hours * 60) + (minutes || 0)) : ((hours * 60) + (minutes || 0));
};

export const minutesToBalance = (totalMins) => {
  const isNegative = totalMins < 0;
  const absMins = Math.abs(totalMins);
  const hours = Math.floor(absMins / 60);
  const minutes = absMins % 60;
  return `${isNegative ? '-' : '+'}${hours}h${minutes.toString().padStart(2, '0')}`;
};

export const getShiftStyle = (shiftCode) => {
  if (!shiftCode) return 'bg-gray-100';
  if (shiftCode.includes('R.H.') || shiftCode.includes('R.C.') || shiftCode.includes('Rtp') || shiftCode.includes('RCS')) return 'bg-green-100 text-green-800';
  if (shiftCode.includes('JSD') || shiftCode.includes('NSD')) return 'bg-blue-100 text-blue-800';
  if (shiftCode.includes('URG')) return 'bg-red-100 text-red-800';
  return 'bg-gray-100 text-gray-800';
};