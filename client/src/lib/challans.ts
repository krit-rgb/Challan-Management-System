export const violationOptions = [
  { value: 'over_speeding', label: 'Over Speeding' },
  { value: 'signal_jumping', label: 'Signal Jumping' },
  { value: 'no_helmet', label: 'Riding Without Helmet' },
  { value: 'no_seat_belt', label: 'Not Wearing Seat Belt' },
  { value: 'wrong_side_driving', label: 'Wrong Side Driving' },
  { value: 'illegal_parking', label: 'Illegal Parking' },
  { value: 'driving_without_license', label: 'Driving Without License' },
  { value: 'driving_without_insurance', label: 'Driving Without Insurance' },
  { value: 'other', label: 'Other Violation' },
];

export interface Challan {
  _id: string;
  challanNumber: string;
  violationType: string;
  location: string;
  violationDate: string;
  fineAmount: number;
  paymentStatus: 'pending' | 'paid';
  issuedAt: string;
  dueDate?: string;
  paidAt?: string;
}

/** Fields only officers receive; the public lookup never returns them. */
export interface OfficerChallan extends Challan {
  registrationNumber: string;
  vehicleType: string;
  driverName: string;
  driverPhone?: string;
  licenseNumber?: string;
}

export const violationLabel = (value: string) =>
  violationOptions.find((option) => option.value === value)?.label ?? value;

export const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString('en-IN') : '—';

export const formatAmount = (amount: number) =>
  `₹${amount.toLocaleString('en-IN')}`;

export const normalizeRegistration = (value: string) =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, '');

export const totalFine = (challans: Challan[], status: Challan['paymentStatus']) =>
  challans
    .filter((challan) => challan.paymentStatus === status)
    .reduce((total, challan) => total + challan.fineAmount, 0);
