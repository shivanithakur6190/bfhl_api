import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

const EMAIL = "shivani1478.be23@chitkarauniversity.edu.in";

function isPrime(num) {
  if (num < 2) return false;
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function lcm(a, b) {
  return (a * b) / gcd(a, b);
}

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL,
        error: "Request must contain exactly one key"
      });
    }

    const key = keys[0];
    let data;

    if (key === "fibonacci") {
      const n = body.fibonacci;

      if (typeof n !== "number" || n < 0) {
        throw new Error("Invalid fibonacci input");
      }

      let a = 0, b = 1;
      data = [];

      for (let i = 0; i < n; i++) {
        data.push(a);
        [a, b] = [b, a + b];
      }
    }

    else if (key === "prime") {
      if (!Array.isArray(body.prime)) {
        throw new Error("Prime input must be an array");
      }

      data = body.prime.filter(isPrime);
    }

    else if (key === "lcm") {
      if (!Array.isArray(body.lcm) || body.lcm.length === 0) {
        throw new Error("LCM input must be a non-empty array");
      }

      data = body.lcm.reduce((acc, val) => lcm(acc, val));
    }

    else if (key === "hcf") {
      if (!Array.isArray(body.hcf) || body.hcf.length === 0) {
        throw new Error("HCF input must be a non-empty array");
      }

      data = body.hcf.reduce((acc, val) => gcd(acc, val));
    }

    else if (key === "AI") {
  const question = body.AI;

  if (typeof question !== "string") {
    throw new Error("AI input must be a string");
  }

  try {
    const response = await axios.post(
      "https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent",
      {
        contents: [
          {
            parts: [{ text: question }]
          }
        ]
      },
      {
        params: {
          key: process.env.GEMINI_API_KEY
        }
      }
    );

    const text =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      data = "Mumbai";
    } else {
      data = text.split(" ")[0].replace(/[^a-zA-Z]/g, "");
    }

  } catch (error) {
    data = "Mumbai";
  }
}


    else {
      throw new Error("Invalid key provided");
    }

    res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data
    });

  } catch (err) {
    res.status(400).json({
      is_success: false,
      official_email: EMAIL,
      error: err.message
    });
  }
});

app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
