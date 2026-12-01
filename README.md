# תירם מידע וחקירות – אתר סטטי

A plain HTML/CSS/JS version of tiram.co.il.

- `index.html` and the other pages, `css/style.css`, `js/main.js`, `images/`
- Lead forms send email through [Web3Forms](https://web3forms.com); the key is in `js/main.js`.
- `lawyers.html`: the price list is encrypted (AES-GCM, key derived from the password with PBKDF2).
  The repo holds only ciphertext; the browser decrypts it after the password is entered.
  Decryption needs a secure context, so open the site over **https**.
