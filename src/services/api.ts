// Mock API Service — replace with actual backend API endpoints for production

export interface SendOtpResponse {
  success: boolean;
  message: string;
}

export interface VerifyOtpResponse {
  success: boolean;
  message: string;
  token?: string;
}

export interface EmployeeInfo {
  name: string;
  designation: string;
  department: string;
  loanEligibility: number;
}

export interface VerifyEmployeeResponse {
  success: boolean;
  employee?: EmployeeInfo;
  message: string;
}

export interface LoanApplicationData {
  phone: string;
  companyId: string;
  employeeId: string;
  loanAmount: number;
  tenure: number;
  emi: number;
  documentationFees: number;
}

export interface SubmitApplicationResponse {
  success: boolean;
  applicationId?: string;
  message: string;
}

export const COMPANIES = [
  { id: 'TCS', name: 'Tata Consultancy Services' },
  { id: 'INFOSYS', name: 'Infosys Limited' },
  { id: 'WIPRO', name: 'Wipro Technologies' },
  { id: 'HCL', name: 'HCL Technologies' },
  { id: 'COGNIZANT', name: 'Cognizant Technology Solutions' },
  { id: 'TECHM', name: 'Tech Mahindra' },
  { id: 'ACCENTURE', name: 'Accenture India' },
  { id: 'IBM', name: 'IBM India' },
  { id: 'CAPGEMINI', name: 'Capgemini India' },
  { id: 'ORACLE', name: 'Oracle India' },
] as const;

export type CompanyId = (typeof COMPANIES)[number]['id'];

const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

/**
 * Sends OTP to the given mobile number.
 * Demo: OTP is always 123456
 */
export async function sendOtp(phone: string): Promise<SendOtpResponse> {
  await wait(1200);
  return { success: true, message: `OTP sent to +91 ${phone}` };
}

/**
 * Verifies the OTP entered by the user.
 * Demo: Only "123456" is accepted.
 */
export async function verifyOtp(phone: string, otp: string): Promise<VerifyOtpResponse> {
  await wait(1000);
  if (otp === '123456') {
    return { success: true, message: 'OTP verified successfully', token: `tok_${phone}_demo` };
  }
  return { success: false, message: 'Invalid OTP. Please try again.' };
}

/**
 * Verifies employee details against the company's records.
 * Demo: Any Employee ID with 4+ characters is accepted.
 */
export async function verifyEmployee(
  companyId: string,
  employeeId: string,
): Promise<VerifyEmployeeResponse> {
  await wait(1500);
  const company = COMPANIES.find(c => c.id === companyId);
  if (!company) {
    return { success: false, message: 'Invalid company selected.' };
  }
  if (employeeId.trim().length < 4) {
    return { success: false, message: 'Employee ID must be at least 4 characters.' };
  }
  return {
    success: true,
    message: 'Employee verified successfully',
    employee: {
      name: 'Rajesh Kumar',
      designation: 'Senior Software Engineer',
      department: 'Technology',
      loanEligibility: 500000,
    },
  };
}

/**
 * Submits the loan application to the backend.
 * Returns a unique application reference ID.
 */
export async function submitLoanApplication(
  _data: LoanApplicationData,
): Promise<SubmitApplicationResponse> {
  await wait(2000);
  // TODO: Replace mock with real API call:
  // const res = await fetch('https://api.fioloan.com/v1/applications', {
  //   method: 'POST', headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(_data),
  // });
  const applicationId = `FIO${Date.now().toString().slice(-8)}`;
  return {
    success: true,
    applicationId,
    message: 'Loan application submitted successfully!',
  };
}

