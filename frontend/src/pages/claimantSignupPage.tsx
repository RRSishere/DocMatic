// DocMatic/frontend/src/pages/ClaimantSignupPage.tsx
import React, { useState } from 'react';
import axios from 'axios';
import docmaticLogo from '../assets/images/image.png';
import signupBackground from '../assets/images/image.png';
import { useNavigate } from 'react-router-dom';

const ClaimantSignupPage: React.FC = () => {
  const navigate = useNavigate();
  const [firstname, setFirstname] = useState('');
  const [midname, setMidname] = useState('');
  const [lastname, setLastname] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [occupation, setOccupation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // ✅ Password confirmation check
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match!');
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/claimant/signup', {
        firstname,
        midname,
        lastname,
        email,
        phone,
        address,
        password,
        occupation
      });

      alert('Signup successful! You can now login.');
      navigate('/login'); // redirect to login page after signup
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page-container">
      {/* Left section with background */}
      <div
        className="login-page-left-section"
        style={{ backgroundImage: `url(${signupBackground})` }}
      />

      {/* Right section with signup form */}
      <div className="login-page-right-section">
        <div className="login-card">
          <div className="logo-container">
            <img src={docmaticLogo} alt="Docmatic Logo" className="docmatic-logo" />
          </div>
          <h2 className="main-heading">Claimant Signup</h2>

          <form onSubmit={handleSubmit} className="signup-form">
            <input
              type="text"
              placeholder="First Name"
              value={firstname}
              onChange={(e) => setFirstname(e.target.value)}
              required
              className="input-field"
            />
            <input
              type="text"
              placeholder="Middle Name"
              value={midname}
              onChange={(e) => setMidname(e.target.value)}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Last Name"
              value={lastname}
              onChange={(e) => setLastname(e.target.value)}
              required
              className="input-field"
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="input-field"
            />
            <input
              type="text"
              placeholder="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Occupation"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              required
              className="input-field"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="input-field"
            />
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="input-field"
            />

            {errorMessage && <p className="error-text">{errorMessage}</p>}

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary"
            >
              {isLoading ? 'Signing up...' : 'Signup'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ClaimantSignupPage;
