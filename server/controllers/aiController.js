import ai from "../configs/ai.js";
import Resume from "../models/Resume.js";

// Enhance Professional Summary
export const enhanceProfessionalSummary = async (req, res) => {
  try {
    const { userContent } = req.body;

    if (!userContent) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    const prompt = `
    You are an expert resume writer.

    Enhance the following professional summary.

    Requirements:
    - ATS Friendly
    - 1-2 sentences
    - Highlight skills, experience and career objectives
    - Return ONLY the enhanced text

    Resume Summary:
    ${userContent}
    `;

    const result = await ai.generateContent(prompt);

    const enhancedContent =
      result.response.text().trim();

    res.status(200).json({
      enhancedContent,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Enhance Job Description
export const enhanceJobDescription = async (req, res) => {
  try {
    const { userContent } = req.body;

    if (!userContent) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    const prompt = `
    You are an expert resume writer.

    Enhance the following job description.

    Requirements:
    - ATS Friendly
    - 1-2 sentences
    - Highlight responsibilities and achievements
    - Use action verbs
    - Include measurable impact if possible
    - Return ONLY the enhanced text

    Job Description:
    ${userContent}
    `;

    const result = await ai.generateContent(prompt);

    const enhancedContent =
      result.response.text().trim();

    res.status(200).json({
      enhancedContent,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Upload Resume
export const uploadResume = async (req, res) => {
  try {
    const { resumeText, title } = req.body;
    const userId = req.userId;

    if (!resumeText) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    const prompt = `
You are a resume parsing expert.

Extract resume data and return ONLY valid JSON.

Resume:

${resumeText}

JSON Structure:

{
  "professional_summary": "",
  "skills": [],
  "personal_info": {
    "image": "",
    "full_name": "",
    "profession": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin": "",
    "website": ""
  },
  "experience": [
    {
      "company": "",
      "position": "",
      "start_date": "",
      "end_date": "",
      "description": "",
      "is_current": false
    }
  ],
  "project": [
    {
      "name": "",
      "type": "",
      "description": ""
    }
  ],
  "education": [
    {
      "institution": "",
      "degree": "",
      "field": "",
      "graduation_date": "",
      "gpa": ""
    }
  ]
}

Return ONLY JSON.
`;

    const result = await ai.generateContent(prompt);

    let extractedData = result.response.text();

    // Remove markdown if Gemini returns it
    extractedData = extractedData
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const parsedData = JSON.parse(extractedData);

    const newResume = await Resume.create({
      userId,
      title,
      ...parsedData,
    });

    res.json({
      resumeId: newResume._id,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};