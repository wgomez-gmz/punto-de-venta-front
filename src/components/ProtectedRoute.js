import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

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

const ProtectedRoute = ({ children, allowedRoles = [], redirectTo = '/login' }) => {
  const location = useLocation();
  const { user, token } = useSelector((state) => state.user);

  if (!token || !user) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0) {
    const userRoles = getUserRoles(user);
    const normalizedAllowedRoles = allowedRoles.map(normalizeRole);
    const isAllowed = userRoles.some((role) => normalizedAllowedRoles.includes(role));

    if (!isAllowed) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
