import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TextField, Button, Container, Paper, Typography, Box, Alert } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import api from '../../services/api';

const Register = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    firstLastName: '',
    secondLastName: '',
    birthday: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  const commonPasswords = [
    '123456', 'password', '123456789', '12345678', '12345', 'qwerty', 'abc123', 'password1', 'admin', 'letmein'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear error for this field
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleDateChange = (date) => {
    const formattedDate = date ? date.format('YYYY-MM-DD') : '';
    setFormData({ ...formData, birthday: formattedDate });
    if (errors.birthday) {
      setErrors({ ...errors, birthday: '' });
    }
  };

  const validatePassword = (password) => {
    if (password.length < 8) return 'La contraseña debe tener al menos 8 caracteres.';
    if (password.length > 64) return 'La contraseña no puede tener más de 64 caracteres.';
    if (commonPasswords.includes(password.toLowerCase())) return 'Esta contraseña es demasiado común. Elige una más segura.';
    return '';
  };

  const validatePhone = (phone) => {
    const phoneRegex = /^[0-9]+$/;
    if (!phoneRegex.test(phone)) return 'El teléfono solo puede contener números.';
    if (phone.length !== 10) return 'El teléfono debe tener exactamente 10 dígitos.';
    return '';
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Ingresa un correo electrónico válido.';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    // Validate required fields
    Object.keys(formData).forEach(key => {
      if (!formData[key] && key !== 'secondLastName') { // secondLastName is optional
        newErrors[key] = 'Este campo es requerido.';
      }
    });

    // Validate email
    const emailError = validateEmail(formData.email);
    if (emailError) newErrors.email = emailError;

    // Validate phone
    const phoneError = validatePhone(formData.phone);
    if (phoneError) newErrors.phone = phoneError;

    // Validate password
    const passwordError = validatePassword(formData.password);
    if (passwordError) newErrors.password = passwordError;

    // Check if passwords match
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden.';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      // Prepare data for API
      const { confirmPassword, ...dataToSend } = formData;
      try {
        const response = await api.post('/users/customer', dataToSend);
        setSuccessMessage('Cuenta creada exitosamente. Redirigiendo al inicio de sesión...');
        setTimeout(() => {
          navigate('/login-client');
        }, 2000);
      } catch (error) {
        console.error('Error creating account:', error);
        setErrors({ general: 'Error al crear la cuenta. Inténtalo de nuevo.' });
      }
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Container component="main" maxWidth="sm" sx={{ mt: 8 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography component="h1" variant="h4" align="center" gutterBottom>
            Crear Cuenta
          </Typography>
          {successMessage && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {successMessage}
            </Alert>
          )}
          {errors.general && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errors.general}
            </Alert>
          )}
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="name"
              label="Nombre"
              name="name"
              value={formData.name}
              onChange={handleChange}
              error={!!errors.name}
              helperText={errors.name}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="firstLastName"
              label="Primer Apellido"
              name="firstLastName"
              value={formData.firstLastName}
              onChange={handleChange}
              error={!!errors.firstLastName}
              helperText={errors.firstLastName}
            />
            <TextField
              margin="normal"
              fullWidth
              id="secondLastName"
              label="Segundo Apellido (Opcional)"
              name="secondLastName"
              value={formData.secondLastName}
              onChange={handleChange}
              error={!!errors.secondLastName}
              helperText={errors.secondLastName}
            />
            <DatePicker
              label="Fecha de Nacimiento"
              value={formData.birthday ? dayjs(formData.birthday) : null}
              onChange={handleDateChange}
              renderInput={(params) => (
                <TextField
                  {...params}
                  margin="normal"
                  required
                  fullWidth
                  error={!!errors.birthday}
                  helperText={errors.birthday}
                />
              )}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="phone"
              label="Teléfono"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              inputProps={{
                maxLength: 10,
                inputMode: 'numeric',
                pattern: '[0-9]*'
              }}
              onKeyPress={(e) => {
                if (!/[0-9]/.test(e.key)) {
                  e.preventDefault();
                }
              }}
              error={!!errors.phone}
              helperText={errors.phone}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Correo Electrónico"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={!!errors.email}
              helperText={errors.email}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="password"
              label="Contraseña"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              error={!!errors.password}
              helperText={errors.password || "Mínimo 8 caracteres, máximo 64. Usa una frase fácil de recordar."}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="confirmPassword"
              label="Confirmar Contraseña"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
            >
              Crear Cuenta
            </Button>
            <Box textAlign="center">
              <Link to="/login-client" style={{ textDecoration: 'none' }}>
                ¿Ya tienes cuenta? Inicia Sesión
              </Link>
            </Box>
          </Box>
        </Paper>
      </Container>
    </LocalizationProvider>
  );
};

export default Register;
