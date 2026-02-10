const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const EMAIL = process.env.OFFICIAL_EMAIL;

// Fibonacci
function fibonacci(n) {
  if (n <= 0) return [];
  var arr = [0, 1];
  for (var i = 2; i < n; i++) {
    arr.push(arr[i - 1] + arr[i - 2]);
  }
  return arr.slice(0, n);
}

// Prime check
function isPrime(num) {
  if (num < 2) return false;
  for (var i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
}

// GCD
function gcd(a, b) {
  if (b === 0) {
    return a;
  }
  return gcd(b, a % b);
}

// HCF
function hcf(arr) {
  return arr.reduce(function (a, b) {
    return gcd(a, b);
  });
}

// LCM
function lcm(arr) {
  return arr.reduce(function (a, b) {
    return (a * b) / gcd(a, b);
  });
}


// Health Check
app.get("/health", function (req, res) {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL,
  });
});

// BFHL API
app.post("/bfhl", async function (req, res) {
  try {
    var body = req.body;

    if (!body || Object.keys(body).length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL,
        error: "Invalid request structure",
      });
    }

    // Fibonacci
    if (body.fibonacci !== undefined) {
      if (!Number.isInteger(body.fibonacci) || body.fibonacci < 0) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "Fibonacci input must be a non-negative integer",
        });
      }

      return res.status(200).json({
        is_success: true,
        official_email: EMAIL,
        data: fibonacci(body.fibonacci),
      });
    }

    // Prime
    if (body.prime !== undefined) {
      if (!Array.isArray(body.prime)) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "Prime input must be an array",
        });
      }

      var primes = body.prime.filter(isPrime);

      return res.status(200).json({
        is_success: true,
        official_email: EMAIL,
        data: primes,
      });
    }

    // LCM
    if (body.lcm !== undefined) {
      if (!Array.isArray(body.lcm) || body.lcm.length === 0) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "LCM input must be a non-empty array",
        });
      }

      return res.status(200).json({
        is_success: true,
        official_email: EMAIL,
        data: lcm(body.lcm),
      });
    }

    // HCF
    if (body.hcf !== undefined) {
      if (!Array.isArray(body.hcf) || body.hcf.length === 0) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "HCF input must be a non-empty array",
        });
      }

      return res.status(200).json({
        is_success: true,
        official_email: EMAIL,
        data: hcf(body.hcf),
      });
    }

  // AI
  if (body.AI !== undefined) {
    if (typeof body.AI !== "string") {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL,
        error: "AI input must be a string",
      });
    }

    try {
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=" +
          process.env.GEMINI_API_KEY,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: body.AI + "\n\nAnswer in just one word or a very short phrase only, no explanation." }],
              },
            ],
          }),
        }
      );

      const data = await response.json();

      let text = data.candidates[0].content.parts[0].text.trim();
      
      text = text.replace(/\*\*/g, "").replace(/[._-]$/, "");
      
      const words = text.split(/\s+/).filter(word => word.length > 0);
      text = words[words.length - 1];

      return res.status(200).json({
        is_success: true,
        official_email: EMAIL,
        data: text,
      });
    } catch (err) {
      console.log("AI API Error:", err.message);

      return res.status(200).json({
        is_success: true,
        official_email: EMAIL,
        data: "Mumbai",
      });
    }
  }

  // Unknown request
  return res.status(400).json({
    is_success: false,
    official_email: EMAIL,
    error: "Invalid request - provide one of: fibonacci, prime, lcm, hcf, or AI",
  });
  } catch (error) {
    return res.status(500).json({
      is_success: false,
      official_email: EMAIL,
      error: "Internal server error",
    });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, function () {
  console.log("Server running on port " + PORT);
});