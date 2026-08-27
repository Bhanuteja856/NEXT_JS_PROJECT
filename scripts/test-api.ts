async function testApi() {
  try {
    console.log('Sending request to /api/payment/create-order...');
    const res = await fetch('http://localhost:3000/api/payment/create-order', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Bobby',
        mobile: '9908491475',
        email: 'bhanuteja956.2005@gmail.com',
      }),
    });

    console.log(`Create Order Response Status: ${res.status}`);
    console.log('Create Order Response:', await res.text());

    console.log('\nSending request to /api/tickets/count...');
    const resCount = await fetch('http://localhost:3000/api/tickets/count');
    console.log(`Tickets Count Response Status: ${resCount.status}`);
    console.log('Tickets Count Response:', await resCount.text());
  } catch (err) {
    console.error('❌ Error executing fetch:', err);
  }
}

testApi();
