const bcrypt = require('bcryptjs');

// Generate hash for admin password
const password = 'admin123';
const hash = bcrypt.hashSync(password, 10);

console.log('Password:', password);
console.log('Hash:', hash);
console.log('\nUse this hash in the database INSERT statement:');
console.log(`UPDATE users SET password = '${hash}' WHERE username = 'admin';`);
