async function test() {
    const res = await fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            firstName: 'Test',
            lastName: 'User',
            email: 'testtest123@example.com',
            password: 'password123'
        })
    });
    console.log('Status Header:', res.status);
    console.log('Set-Cookie Header:', res.headers.get('set-cookie'));
    const data = await res.json();
    console.log('Response:', data);
}
test();
