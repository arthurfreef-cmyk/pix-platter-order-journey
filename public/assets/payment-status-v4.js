// Use the local authenticated status endpoint, never an imported server-function ID.
export async function paymentStatus({ data }) {
  if (!data || !data.id || (['fruitfy', 'invictus', 'mangofy'].includes(data.gateway) && !data.paymentProof)) {
    return { ok: false, error: 'Consulta de pagamento não autorizada.' };
  }
  const response = await fetch('/api/status', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ externalId: data.id, gateway: data.gateway,
      gatewayTransactionId: data.gatewayTransactionId, paymentProof: data.paymentProof }),
  });
  return response.json();
}
