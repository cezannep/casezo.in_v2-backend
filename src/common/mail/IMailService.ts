export interface IMailService {
  sendPasswordResetOtp(email: string, otp: string): Promise<void>;
}
