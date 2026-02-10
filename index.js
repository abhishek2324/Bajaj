const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(express.json());

const EMAIL = process.env.OFFICIAL_EMAIL;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;


const isPrime = (n) => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
};

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const lcm = (a, b) => (a * b) / gcd(a, b);


app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL
  });
});


app.post("/bfhl", async (req, res) => {
  try {
    const keys = Object.keys(req.body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        error: "Exactly one key is required"
      });
    }

    const key = keys[0];
    const value = req.body[key];
    let result;

    if (key === "fibonacci") {
      if (!Number.isInteger(value) || value < 0) {
        return res.status(422).json({ is_success: false });
      }

      const fib = [];
      for (let i = 0; i < value; i++) {
        if (i === 0) fib.push(0);
        else if (i === 1) fib.push(1);
        else fib.push(fib[i - 1] + fib[i - 2]);
      }
      result = fib;
    }

    else if (key === "prime") {
      if (!Array.isArray(value)) {
        return res.status(422).json({ is_success: false });
      }
      result = value.filter(
        (num) => Number.isInteger(num) && isPrime(num)
      );
    }

  
    else if (key === "lcm") {
      if (!Array.isArray(value) || value.length === 0) {
        return res.status(422).json({ is_success: false });
      }
      result = value.reduce((acc, curr) => lcm(acc, curr));
    }

    // ---------- HCF ----------
    else if (key === "hcf") {
      if (!Array.isArray(value) || value.length === 0) {
        return res.status(422).json({ is_success: false });
      }
      result = value.reduce((acc, curr) => gcd(acc, curr));
    }


    else if (key === "AI") {
      if (typeof value !== "string") {
        return res.status(422).json({ is_success: false });
      }

      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          contents: [
            {
              role: "user",
              parts: [{ text: value }]
            }
          ]
        }
      );

      const text =
        response.data.candidates[0].content.parts[0].text;

      
      result = text.trim().split(/\s+/)[0].replace(/[^a-zA-Z]/g, "");
    }

    else {
      return res.status(400).json({
        is_success: false,
        error: "Invalid key"
      });
    }

   
    res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data: result
    });

  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({
      is_success: false,
      error: "Internal Server Error"
    });
  }
});

// ---------- SERVER START ----------

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
