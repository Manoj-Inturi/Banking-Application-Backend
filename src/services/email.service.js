require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Cheppanu Brotherr" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Envelope:', info.envelope);
    console.log('Accepted:', info.accepted, 'Rejected:', info.rejected);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

async function sendRegistrationEmail(userEmail, name) {
  const subject = 'Welcome to Banking Mafia 🕶️💼 (No Refunds, Only Vibes)';
  const text = `Ey ${name},

Congratulations — you just made an offer your wallet couldn't refuse. Welcome to the Banking Mafia! 🕶️

Your account is now officially active, which means:
1. Your balance is our top priority (mostly for admiring and judging silently).
2. Our interest rates are strictly classified — "Cheppanu Brotherr" 🤫
3. Zero paperwork, 100% drama, and emotional support when you check your balance on Mondays.

Spend wisely, or don't — we aren't your dad.

With questionable financial advice,
The Don & The Ledger Legends`;

  const html = `
    <p>Ey <strong>${name}</strong>,</p>
    <p>Congratulations — you just made an offer your wallet couldn't refuse. Welcome to the <strong>Banking Mafia</strong>! 🕶️</p>
    <p>Your account is now officially active, which means:</p>
    <ol>
      <li>Your balance is our top priority (mostly for admiring and judging silently).</li>
      <li>Our interest rates are strictly classified — <em>"Cheppanu Brotherr"</em> 🤫</li>
      <li>Zero paperwork, 100% drama, and emotional support when you check your balance on Mondays.</li>
    </ol>
    <p>Spend wisely, or don't — we aren't your dad.</p>
    <p>With questionable financial advice,<br><strong>The Don &amp; The Ledger Legends</strong></p>
  `;

  await sendEmail(userEmail, subject, text, html);
}

async function sendTransactionEmail(userEmail, name, amount, toAccount) {
  const subject = `💸 Bye-Bye ₹${amount}! Your Money Just Left the Chat`;
  const text = `Ey ${name},

Blink and you missed it — ₹${amount} just packed its bags, didn't even say goodbye, and moved into account ${toAccount}. 🏃‍♂️💨

Quick reality check:
- If you meant to send this: nice, look at you being a generous legend.
- If you accidentally added an extra zero: deep breaths, it's too late for regrets now.
- If you didn't send this at all: someone out there is living their best life on your budget, so maybe lock things down!

May your remaining balance recover emotionally,
The Don & The Ledger Legends`;

  const html = `
    <p>Ey <strong>${name}</strong>,</p>
    <p>Blink and you missed it — <strong>₹${amount}</strong> just packed its bags, didn't even say goodbye, and moved into account <strong>${toAccount}</strong>. 🏃‍♂️💨</p>
    <p>Quick reality check:</p>
    <ul>
      <li><strong>If you meant to send this:</strong> nice, look at you being a generous legend.</li>
      <li><strong>If you accidentally added an extra zero:</strong> deep breaths, it's too late for regrets now.</li>
      <li><strong>If you didn't send this at all:</strong> someone out there is living their best life on your budget, so maybe lock things down!</li>
    </ul>
    <p>May your remaining balance recover emotionally,<br><strong>The Don &amp; The Ledger Legends</strong></p>
  `;

  await sendEmail(userEmail, subject, text, html);
}

async function sendTransactionFailureEmail(userEmail, name, amount, toAccount) {
  const subject = `💥 Declined! Your Wallet Said "Cheppanu Brotherr"`;
  const text = `Ey ${name},

Awkward news: your attempt to send ₹${amount} to account ${toAccount} just face-planted at the finish line. 🫠

Even our servers looked at that transaction and said, "Cheppanu Brotherr, not today."

Possible reasons:
1. Your account balance is currently doing intermittent fasting.
2. One of the account details had a mild identity crisis.
3. The financial gods simply woke up and chose chaos.

Check your balance and account details before trying again (and maybe grab a chai first).

Still rooting for your bank balance,
The Don & The Ledger Legends`;

  const html = `
    <p>Ey <strong>${name}</strong>,</p>
    <p>Awkward news: your attempt to send <strong>₹${amount}</strong> to account <strong>${toAccount}</strong> just face-planted at the finish line. 🫠</p>
    <p>Even our servers looked at that transaction and said, <em>"Cheppanu Brotherr, not today."</em></p>
    <p>Possible reasons:</p>
    <ol>
      <li>Your account balance is currently doing intermittent fasting.</li>
      <li>One of the account details had a mild identity crisis.</li>
      <li>The financial gods simply woke up and chose chaos.</li>
    </ol>
    <p>Check your balance and account details before trying again (and maybe grab a chai first).</p>
    <p>Still rooting for your bank balance,<br><strong>The Don &amp; The Ledger Legends</strong></p>
  `;

  await sendEmail(userEmail, subject, text, html);
}

module.exports = {
  sendRegistrationEmail,
  sendTransactionEmail,
  sendTransactionFailureEmail,
};