import React, {useEffect, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {Alert, Box, Button, Container, Paper, TextField, Typography} from '@mui/material';
import {LocalizationProvider} from '@mui/x-date-pickers/LocalizationProvider';
import {AdapterDayjs} from '@mui/x-date-pickers/AdapterDayjs';
import {DatePicker} from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import api from '../../services/api';

const Register = () => {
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
  const [verificationPreviewUrl, setVerificationPreviewUrl] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const commonPasswords = [
    '123456', 'password', '123456789', '12345678', '12345', 'qwerty', 'abc123', 'password1', 'admin', 'letmein',
  ];

  const handleChange = (event) => {
    const {name, value} = event.target;
    setFormData(prev => ({...prev, [name]: value}));
    if (errors[name]) {
      setErrors(prev => ({...prev, [name]: ''}));
    }
  };

  const handleDateChange = (date) => {
    const formattedDate = date ? date.format('YYYY-MM-DD') : '';
    setFormData(prev => ({...prev, birthday: formattedDate}));
    if (errors.birthday) {
      setErrors(prev => ({...prev, birthday: ''}));
    }
  };

  const validatePassword = (password) => {
    if (password.length < 8) return 'La contrasena debe tener al menos 8 caracteres.';
    if (password.length > 64) return 'La contrasena no puede tener mas de 64 caracteres.';
    if (commonPasswords.includes(password.toLowerCase())) return 'Esta contrasena es demasiado comun. Elige una mas segura.';
    return '';
  };

  const validatePhone = (phone) => {
    const phoneRegex = /^[0-9]+$/;
    if (!phoneRegex.test(phone)) return 'El telefono solo puede contener numeros.';
    if (phone.length !== 10) return 'El telefono debe tener exactamente 10 digitos.';
    return '';
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Ingresa un correo electronico valido.';
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const newErrors = {};

    Object.keys(formData).forEach((key) => {
      if (!formData[key] && key !== 'secondLastName') {
        newErrors[key] = 'Este campo es requerido.';
      }
    });

    const emailError = validateEmail(formData.email);
    if (emailError) newErrors.email = emailError;

    const phoneError = validatePhone(formData.phone);
    if (phoneError) newErrors.phone = phoneError;

    const passwordError = validatePassword(formData.password);
    if (passwordError) newErrors.password = passwordError;

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Las contrasenas no coinciden.';
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    const {confirmPassword, ...dataToSend} = formData;

    try {
      const response = await api.post('/users/customer', dataToSend);
      setErrors({});
      setSuccessMessage(response?.message || 'Cuenta creada exitosamente. Revisa tu correo para verificar tu cuenta.');
      setVerificationPreviewUrl(response?.verificationUrl || '');
      setTimeout(() => {
        navigate('/login-client', {state: {pendingVerificationEmail: formData.email}});
      }, 2500);
    } catch (error) {
      console.error('Error creating account:', error);
      setErrors({general: error.message || 'Error al crear la cuenta. Intentalo de nuevo.'});
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Container component="main" maxWidth="sm" sx={{mt: 8}}>
        <Paper elevation={3} sx={{p: 4}}>
          <Typography component="h1" variant="h4" align="center" gutterBottom>
            Crear Cuenta
          </Typography>
          {successMessage && (
            <Alert severity="success" sx={{mb: 2}}>
              {successMessage}
            </Alert>
          )}
          {verificationPreviewUrl && (
            <Alert severity="warning" sx={{mb: 2}}>
              Vista previa del enlace de verificacion: <a href={verificationPreviewUrl}>{verificationPreviewUrl}</a>
            </Alert>
          )}
          {errors.general && (
            <Alert severity="error" sx={{mb: 2}}>
              {errors.general}
            </Alert>
          )}
          <Box component="form" onSubmit={handleSubmit} sx={{mt: 1}}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="name"
              label="Nombre"
              name="name"
              value={formData.name}
              onChange={handleChange}
              error={Boolean(errors.name)}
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
              error={Boolean(errors.firstLastName)}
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
              error={Boolean(errors.secondLastName)}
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
                  error={Boolean(errors.birthday)}
                  helperText={errors.birthday}
                />
              )}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="phone"
              label="Telefono"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              inputProps={{
                maxLength: 10,
                inputMode: 'numeric',
                pattern: '[0-9]*',
              }}
              onKeyPress={(event) => {
                if (!/[0-9]/.test(event.key)) {
                  event.preventDefault();
                }
              }}
              error={Boolean(errors.phone)}
              helperText={errors.phone}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Correo Electronico"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={Boolean(errors.email)}
              helperText={errors.email}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="password"
              label="Contrasena"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              error={Boolean(errors.password)}
              helperText={errors.password || 'Minimo 8 caracteres, maximo 64. Usa una frase facil de recordar.'}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="confirmPassword"
              label="Confirmar Contrasena"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={Boolean(errors.confirmPassword)}
              helperText={errors.confirmPassword}
            />
            <Button type="submit" fullWidth variant="contained" sx={{mt: 3, mb: 2}}>
              Crear Cuenta
            </Button>
            <Box textAlign="center">
              <Link to="/login-client" style={{textDecoration: 'none'}}>
                Ya tienes cuenta? Inicia Sesion
              </Link>
            </Box>
          </Box>
        </Paper>
      </Container>
    </LocalizationProvider>
  );
};

export default Register;
