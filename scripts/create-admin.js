// Panel kullanıcısı oluşturur veya var olan kullanıcının şifresini değiştirir.
// Kullanım: npm run create-admin
const path = require('path');
const readline = require('readline');
const mongoose = require('mongoose');

process.loadEnvFile(path.join(__dirname, '..', '.env'));
const { saveUser } = require('../auth');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });

const ask = (question, hidden = false) => new Promise(resolve => {
  const write = rl._writeToOutput;
  rl.question(question, answer => {
    rl._writeToOutput = write;
    if (hidden) process.stdout.write('\n');
    resolve(answer);
  });
  if (hidden) rl._writeToOutput = () => {}; // Şifre ekranda görünmez
});

async function main() {
  const username = (await ask('Kullanıcı adı: ')).trim();
  if (!username) throw new Error('Kullanıcı adı boş olamaz');
  const password = await ask('Şifre (yazarken görünmez): ', true);
  if (password !== await ask('Şifre tekrar: ', true)) throw new Error('Şifreler aynı değil');

  await mongoose.connect(process.env.MONGODB_URI);
  const result = await saveUser(username, password);
  console.log(result === 'created' ? 'Kullanıcı oluşturuldu.' : 'Şifre değiştirildi, açık oturumlar kapatıldı.');
}

main()
  .catch(err => {
    console.error(`Hata: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => {
    rl.close();
    return mongoose.disconnect();
  });
