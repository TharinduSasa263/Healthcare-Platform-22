const Groq = require("groq-sdk");
const SymptomCheck = require('../models/symptomCheck');

exports.analyzeSymptoms = async (req, res) => {
  try {
    const { symptoms } = req.body;
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a medical assistant. Respond ONLY in JSON. { \"suggestions\": \"string\", \"specialties\": [\"string\"] }"
        },
        {
          role: "user",
          content: symptoms
        }
      ],
      model: "llama-3.3-70b-versatile", 
      response_format: { type: "json_object" }
    });

    let aiResponse = JSON.parse(chatCompletion.choices[0].message.content);

    // --- DEFENSIVE CHECK ---
    // Ensure 'specialties' always exists as an array, even if AI forgets
    if (!aiResponse.specialties) {
        aiResponse.specialties = ["General Practitioner"]; 
    }
    if (!aiResponse.suggestions) {
        aiResponse.suggestions = "Please consult a doctor for a professional evaluation.";
    }

    // Save to Database
    const newEntry = new SymptomCheck({
      symptoms,
      suggestions: aiResponse.suggestions,
      specialties: aiResponse.specialties
    });
    await newEntry.save();

    res.status(200).json(aiResponse);
  } catch (error) {
    console.error("Groq Error:", error.message);
    res.status(500).json({ error: "Failed to analyze symptoms" });
  }
};