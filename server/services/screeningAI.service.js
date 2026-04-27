const axios = require('axios');

const screenResume = async (data) => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  
  if (!apiKey) {
    throw new Error("API Key is missing from process.env!");
  }

  try {
    const prompt = `
      You are an expert HR recruiter. Analyze the following resume against the job requirements.
      
      JOB TITLE: ${data.jobTitle}
      JOB DESCRIPTION: ${data.jobDescription}
      REQUIREMENTS: ${data.requirements}
      
      RESUME TEXT: ${data.resumeText}

      Return ONLY a JSON object with this structure:
      {
        "score": (number 0-100),
        "verdict": "shortlist" | "review" | "reject",
        "reasons": ["reason1", "reason2"],
        "gaps": ["gap1", "gap2"]
      }
    `;
    
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;

    const response = await axios.post(url, {
      contents: [{ parts: [{ text: prompt }] }]
    });

    const aiText = response.data.candidates[0].content.parts[0].text;
    
    // Clean the response and parse JSON
    return JSON.parse(aiText.replace(/```json|```/g, ""));
  } catch (error) {
    console.error("Manual Fetch Error:", error.response?.data || error.message);
    throw new Error("AI screening failed.");
  }
};

const generateSummary = async ({ resumeText, applicantProfile, jobTitle }) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const name = applicantProfile ? `${applicantProfile.firstName} ${applicantProfile.lastName}` : 'The applicant';
    
    const prompt = `Write a 3-paragraph summary of ${name} for the role of ${jobTitle}. Resume: ${resumeText}`;
    
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;

    const response = await axios.post(url, {
      contents: [{ parts: [{ text: prompt }] }]
    });

    return response.data.candidates[0].content.parts[0].text.trim();
  } catch (e) {
    console.error('Manual Summary Error:', e.response?.data || e.message);
    return "Could not generate summary at this time.";
  }
};

module.exports = { 
  screenResume, 
  generateSummary 
};