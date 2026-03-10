import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../../actions/userActions';

const normalizeRole = (value) => String(value || '').toLowerCase().trim();

const getUserRoles = (user) => {
  const roleFromKey = user?.roleKey;
  const roleFromRoleString = typeof user?.role === 'string' ? user.role : null;
  const roleFromRoleObject = user?.role?.key || user?.role?.name;
  const rolesArray = Array.isArray(user?.roles)
    ? user.roles.map((role) => (typeof role === 'string' ? role : role?.key || role?.name))
    : [];

  return [roleFromKey, roleFromRoleString, roleFromRoleObject, ...rolesArray]
    .map(normalizeRole)
    .filter(Boolean);
};

const Login = () => {
  const [username, setUsername] = useState('');
  const [passwordUser, setPasswordUser] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await dispatch(loginUser({ username, passwordUser }));
      if (response && response.user) {
        const roles = getUserRoles(response.user);
        if (roles.includes('customer')) {
          navigate('/login-client');
        } else {
          // Save token and user for admin users
          localStorage.setItem('token', response.token);
          localStorage.setItem('user', JSON.stringify(response.user));
          dispatch({ type: 'LOGIN_USER', payload: { user: response.user, token: response.token } });
          navigate('/admin');
        }
      }
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h2 className="card-title text-center">Login</h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="username" className="form-label">Username</label>
                  <input
                    type="text"
                    className="form-control"
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="password" className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    value={passwordUser}
                    onChange={(e) => setPasswordUser(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100">Login</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
