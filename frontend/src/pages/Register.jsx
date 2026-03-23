import { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const Register = () => {
  const { register, verifyOtp } = useContext(AuthContext);
  
  // Registration States
  const [formData, setFormData] = useState({ name: '', username: '', email: '', password: '' });
  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState(false);

  // OTP States
  const [otp, setOtp] = useState('');
  const [verifying, setVerifying] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(formData.name, formData.username, formData.email, formData.password);
      toast.success('OTP sent to your email.');
      setShowOtp(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setVerifying(true);
    try {
      await verifyOtp(formData.email, otp);
      toast.success('Account verified securely!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP.');
    } finally {
      setVerifying(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      await axios.post('/api/auth/resend-otp', { email: formData.email });
      toast.success('OTP resent.');
    } catch (err) {
      console.error(err);
      toast.error('Failed to resend OTP.');
    }
  };

  if (showOtp) {
    return (
      <>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white mb-6">Verify Email</h2>
        <p className="text-center text-gray-400 text-sm mb-6">Enter the 6-digit OTP sent to {formData.email}</p>
        
        <form className="space-y-6" onSubmit={handleVerifyOtp}>
          <div>
            <label className="block text-sm font-medium text-gray-300">OTP Code</label>
            <div className="mt-1">
              <input
                type="text"
                required
                maxLength="6"
                className="appearance-none block w-full px-3 py-2 border border-gray-700 bg-gray-900 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-twitter-blue text-white"
                onChange={(e) => setOtp(e.target.value)}
                value={otp}
              />
            </div>
          </div>
          <div>
            <button
              type="submit"
              disabled={verifying}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-full shadow-sm text-sm font-bold text-white bg-twitter-blue hover:bg-twitter-textHover disabled:opacity-50"
            >
              {verifying ? 'Verifying...' : 'Verify'}
            </button>
          </div>
        </form>
        <div className="mt-4 text-center">
          <button type="button" onClick={handleResendOtp} className="text-sm font-medium text-twitter-blue">
            Resend OTP
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <h2 className="mt-6 text-center text-3xl font-extrabold text-white mb-6">Create your account</h2>
      <form className="space-y-4" onSubmit={handleRegister}>
        {['Name', 'Username', 'Email', 'Password'].map((field) => (
          <div key={field}>
            <label className="block text-sm font-medium text-gray-300">{field}</label>
            <div className="mt-1">
              <input
                type={field === 'Password' ? 'password' : field === 'Email' ? 'email' : 'text'}
                required
                className="appearance-none block w-full px-3 py-2 border border-gray-700 bg-gray-900 rounded-md shadow-sm text-white focus:outline-none focus:ring-twitter-blue"
                value={formData[field.toLowerCase()]}
                onChange={(e) => setFormData({ ...formData, [field.toLowerCase()]: e.target.value })}
              />
            </div>
          </div>
        ))}
        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-full shadow-sm text-sm font-bold text-black bg-white hover:bg-gray-200 focus:outline-none disabled:opacity-50"
          >
            {loading ? 'Sending OTP...' : 'Sign up'}
          </button>
        </div>
      </form>
      <div className="mt-6 text-center text-sm">
        <span className="text-gray-400">Already have an account? </span>
        <Link to="/login" className="font-medium text-twitter-blue hover:text-twitter-textHover">Sign in</Link>
      </div>
    </>
  );
};

export default Register;
