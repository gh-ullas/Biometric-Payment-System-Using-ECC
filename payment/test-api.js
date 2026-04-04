async function test() {
  try {
    const regRes = await fetch('http://localhost:8080/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'TestUser', phone: '1111111111', password: 'password', role: 'USER' })
    });
    console.log("Register:", await regRes.text());

    const loginRes = await fetch('http://localhost:8080/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '1111111111', password: 'password', role: 'USER' })
    });
    const loginData = await loginRes.json();
    console.log("Login User:", JSON.stringify(loginData, null, 2));

  } catch (err) {
    console.log("Error:", err);
  }
}

test();
