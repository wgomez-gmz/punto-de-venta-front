import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { confirmPurchaseOrderPayment } from '../../services/apiFunctions';

const PaymentReturn = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { token } = useSelector((state) => state.user);
  const [message, setMessage] = useState('Procesando respuesta de pago...');

  useEffect(() => {
    const processPaymentReturn = async () => {
      const purchaseOrderId = searchParams.get('purchaseOrderId');
      const flow = searchParams.get('flow');
      const providerReference = searchParams.get('token');
      const payerId = searchParams.get('PayerID');

      if (!token || !purchaseOrderId) {
        navigate('/client');
        return;
      }

      try {
        if (flow === 'cancel') {
          setMessage('Regresando al checkout...');
          navigate('/client/checkout', {
            state: {
              pendingOrderId: purchaseOrderId,
              paymentMessage: 'El pago con PayPal no se completo. Puedes reintentar o cambiar el metodo de pago.',
            },
            replace: true,
          });
          return;
        }

        setMessage('Confirmando pago...');
        const orderData = await confirmPurchaseOrderPayment(
          purchaseOrderId,
          {
            providerReference,
            metadata: {
              payerId,
              source: 'paypal-return',
            },
          },
          token,
        );

        navigate('/client/purchase-summary', {
          state: { orderData },
          replace: true,
        });
      } catch (error) {
        setMessage(error.message || 'No fue posible confirmar el pago.');
      }
    };

    processPaymentReturn();
  }, [navigate, searchParams, token]);

  return (
    <div className="container py-5 text-center">
      <h2 className="mb-3">Pasarela de pago</h2>
      <p className="text-muted">{message}</p>
    </div>
  );
};

export default PaymentReturn;
