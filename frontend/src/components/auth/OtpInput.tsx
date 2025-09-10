// DocMatic/frontend/src/components/auth/OtpInput.tsx
import React, { useState, useRef, useEffect } from 'react';
import styles from './OtpInput.module.css'; // Import CSS Module

interface OtpInputProps {
  length?: number;
  onComplete: (otpCode: string) => void;
  isLoading: boolean;
  errorMessage: string;
  onResend: () => void;
}

const OtpInput: React.FC<OtpInputProps> = ({ length = 6, onComplete, isLoading, errorMessage, onResend }) => {
  const [otp, setOtp] = useState<string[]>(new Array(length).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [timer, setTimer] = useState<number>(300);
  const [resendEnabled, setResendEnabled] = useState<boolean>(false);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prevTimer) => {
        if (prevTimer <= 1) {
          clearInterval(interval);
          setResendEnabled(true);
          return 0;
        }
        return prevTimer - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return false;

    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

    if (element.value && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (otp.every((digit, idx) => (idx === index ? element.value : digit))) {
      onComplete(otp.map((d, idx) => (idx === index ? element.value : d)).join(''));
    }
  };

  const handleKeyDown = (element: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (element.key === 'Backspace' && !element.currentTarget.value && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleResendClick = () => {
    setResendEnabled(false);
    setTimer(300); // Reset timer to 5 minutes
    setOtp(new Array(length).fill('')); // Clear OTP input
    inputRefs.current[0]?.focus();
    onResend();
  };

  return (
    <div className={styles.otpInputContainer}> {/* Use styles.className */}
      {errorMessage && (
        <div className={styles.alertError} role="alert"> {/* Use styles.className */}
          <span className="block">{errorMessage}</span>
        </div>
      )}

      <div className={styles.otpInputGroup}> {/* Use styles.className */}
        {otp.map((data, index) => (
          <input
            key={index}
            type="text"
            maxLength={1}
            value={data}
            onChange={(e) => handleChange(e.target, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            ref={(el: HTMLInputElement | null) => {inputRefs.current[index] = el}}
            className={styles.otpInputField} /* Use styles.className */
            disabled={isLoading}
          />
        ))}
      </div>

      <div className={styles.otpTimer}> {/* Use styles.className */}
        Time Remaining: {formatTime(timer)}
      </div>

      <div className={styles.otpButtonsGroup}> {/* Use styles.className */}
        <button
          type="button"
          onClick={handleResendClick}
          disabled={!resendEnabled || isLoading}
          className={styles.btnSecondary} /* Use styles.className */
        >
          Resend OTP
        </button>

        <button
          type="submit"
          onClick={() => onComplete(otp.join(''))}
          disabled={isLoading || otp.some(digit => !digit)}
          className={styles.btnPrimary} /* Use styles.className */
        >
          {isLoading ? 'Verifying...' : 'Verify'}
        </button>
      </div>
    </div>
  );
};

export default OtpInput;