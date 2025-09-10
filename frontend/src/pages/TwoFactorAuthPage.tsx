// DocMatic/frontend/src/pages/TwoFactorAuthPage.tsx
import React, { useState, useEffect } from 'react';
import OtpInput from '../components/auth/OtpInput.tsx';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useNavigate } from 'react-router-dom';
import docmaticLogo from '../assets/images/image.png';
import loginBackground from '../assets/images/image.png';
import styles from './TwoFactorAuthPage.module.css'; // <--- IMPORT THE NEW CSS MODULE

interface TwoFactorAuthPageProps {}

const TwoFactorAuthPage: React.FC<TwoFactorAuthPageProps> = () => {
  const { verify2FA, resendOTP, twoFactorPending, tempUserId, user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (!twoFactorPending || tempUserId === null) {
      navigate('/login');
    }
  }, [twoFactorPending, tempUserId, navigate]);

  const handleOtpComplete = async (otpCode: string) => {
    setIsLoading(true);
    setErrorMessage('');
    if (tempUserId === null) {
      setErrorMessage('User session not found. Please log in again.');
      setIsLoading(false);
      navigate('/login');
      return;
    }
    try {
      await verify2FA(otpCode);
    }
    catch (error: any) {
      setErrorMessage(error.message || 'OTP verification failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setErrorMessage('');
    if (tempUserId === null) {
      setErrorMessage('User session not found. Please log in again.');
      navigate('/login');
      return;
    }
    try {
      await resendOTP();
      alert('OTP resent successfully! Check your email.');
    } catch (error: any) {
      setErrorMessage(error.message || 'Failed to resend OTP. Please wait a moment.');
    }
  };

  const userEmail: string = user?.email || 'your registered email';

  return (
    <div className={styles.loginPageContainer}> {/* Use styles.className */}
      {/* Left section with background image */}
      <div
        className={styles.loginPageLeftSection} /* Use styles.className */
        style={{ backgroundImage: `url(${loginBackground})` }}
      >
        {/* The image itself will be rendered by the CSS background-image property */}
      </div>

      {/* Right section with 2FA form */}
      <div className={styles.loginPageRightSection}> {/* Use styles.className */}
        <div className={styles.loginCard}> {/* Use styles.className */}
          <div className={styles.logoContainer}> {/* Use styles.className */}
            <img src={docmaticLogo} alt="Docmatic Logo" className={styles.docmaticLogo} /> {/* Use styles.className */}
          </div>
          <h2 className={styles.mainHeading}> {/* Use styles.className */}
            Two-Factor Authentication
          </h2>
          <p className="text-center text-sm text-gray-600">
            Enter the authentication code sent to {userEmail}
          </p>

          <OtpInput
            length={6}
            onComplete={handleOtpComplete}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onResend={handleResendOtp}
          />
        </div>
      </div>
    </div>
  );
};

export default TwoFactorAuthPage;