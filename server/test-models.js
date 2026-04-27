const axios = require('axios');
require('dotenv').config();

const test = async () => {
  const key = process.env.GEMINI_API_KEY.trim();
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;
  
  try {
    const res = await axios.get(url);
    console.log("AVAILABLE MODELS:");
    res.data.models.forEach(m => console.log("- " + m.name));
  } catch (err) {
    console.error("List Models Error:", err.response?.data || err.message);
  }
};

test();