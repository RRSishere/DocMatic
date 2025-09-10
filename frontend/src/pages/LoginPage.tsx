// DocMatic/frontend/src/pages/LoginPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // ✅ import navigate
import LoginForm from '../components/auth/LoginForm.tsx';
import { useAuth } from '../contexts/AuthContext.tsx';
import docmaticLogo from '../assets/images/image.png';
import styles from './LoginPage.module.css'; // Import CSS Module
import leftImage from '../assets/images/image.png';

// Define the interface for the props that LoginForm expects
interface LoginFormProps {
  onSubmit: (email: string, password: string) => void;
  isLoading: boolean;
  errorMessage: string;
}

const LoginPage: React.FC = () => {
  const { login, user, isAuthenticated } = useAuth(); // ✅ also get user & isAuthenticated
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const navigate = useNavigate(); // ✅ hook for navigation

  const handleSubmit = async (email: string, password: string) => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      await login(email, password);
      // ✅ navigation will happen in useEffect after user is set
    } catch (error: any) {
      setErrorMessage(error.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Role-based redirect after login
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'Admin') {
        navigate('/admin/dashboard');
      } else if (user.role === 'Manager') {
        navigate('/manager-dashboard');
      } else {
        navigate('/dashboard'); // default redirect
      }
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <div className={styles.loginPageContainer}>
      {/* Left section with background image */}
      <div
        className={styles.loginPageLeftSection}
        style={{
          backgroundImage: `url(${leftImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Right section with login form */}
      <div className={styles.loginPageRightSection}>
        <div className={styles.loginCard}>
          <div className={styles.logoContainer}>
            <img src={docmaticLogo} alt="Docmatic Logo" className={styles.docmaticLogo} />
          </div>
          <h2 className={styles.mainHeading}>Sign In</h2>

          <LoginForm
            onSubmit={handleSubmit as LoginFormProps['onSubmit']}
            isLoading={isLoading}
            errorMessage={errorMessage}
          />
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
