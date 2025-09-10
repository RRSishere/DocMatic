// DocMatic/frontend/src/components/auth/LoginForm.tsx
import React, { useState } from 'react';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import styles from './LoginForm.module.css'; // Import CSS Module

// Define an interface for the component's props
interface LoginFormProps {
  onSubmit: (email: string, password: string) => void;
  isLoading: boolean;
  errorMessage: string;
}

const LoginForm: React.FC<LoginFormProps> = ({ onSubmit, isLoading, errorMessage }) => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(email, password);
  };

  return (
    <form onSubmit={handleSubmit} className={styles.formContainer}> {/* Use styles.className */}
      {errorMessage && (
        <div className={styles.alertError} role="alert"> {/* Use styles.className */}
          <span className="block">{errorMessage}</span>
        </div>
      )}

      <div>
        <label htmlFor="email" className={styles.formLabel}>Username</label> {/* Use styles.className */}
        <div className={styles.inputWrapper}> {/* Use styles.className */}
          <input
            type="email"
            id="email"
            name="email"
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            required
            className={styles.inputField} /* Use styles.className */
            placeholder="jossika@example.com"
          />
        </div>
      </div>

      <div>
        <label htmlFor="password" className={styles.formLabel}>Password</label> {/* Use styles.className */}
        <div className={styles.inputWrapper}> {/* Use styles.className */}
          <input
            type={showPassword ? 'text' : 'password'}
            id="password"
            name="password"
            value={password}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            required
            className={`${styles.inputField} ${styles.inputFieldPasswordToggle}`} /* Use styles.className */
            placeholder="********"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className={styles.passwordToggleBtn} /* Use styles.className */
          >
            {showPassword ? (
              <EyeSlashIcon className="h-5 w-5" />
            ) : (
              <EyeIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      <div className={styles.termsConditions}> {/* Use styles.className */}
        By signing in, you agree to all{' '}
        <a href="#" className={styles.fontMedium}> {/* Use styles.className for font-medium if needed */}
          Terms and Conditions
        </a>
      </div>

      <div>
        <button
          type="submit"
          disabled={isLoading}
          className={styles.btnPrimary} /* Use styles.className */
        >
          {isLoading ? 'Signing In...' : 'Sign In'}
        </button>
      </div>
    </form>
  );
};

export default LoginForm;