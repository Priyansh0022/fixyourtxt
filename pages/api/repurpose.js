import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const PLATFORM_CONFIGS = {
  twitter: {
    name: "Twitter/X",
    wordLimit: 280,
    description: "Short, engaging tweet"
  },
  linkedin: {
    name: "LinkedIn",
    wordLimit: 3000,
    description: "Professional post"
  },
  instagram: {
    name: "Instagram",
    wordLimit: 2200,
    description: "Engaging caption with emojis"
  },
  facebook: {
    name: "Facebook",
    wordLimit: 63206,
    description: "Engaging post for community"
  },
  threads: {
    name: "Threads (Meta)",
    wordLimit: 500,
    description: "Casual conversational post"
  },
  reddit: {
    name: "Reddit",
    titleLimit: 300,
    bodyLimit: 40000,
    description: "Reddit post with a title and body"
  }
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: "Text is required" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "Gemini API key not configured" });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const prompt = `You are a content repurposing expert. Convert the following text into 6 different versions optimized for different social media platforms. Each version should be tailored to the platform's audience and constraints.

Original text: "${text}"

Please provide the output in valid JSON format with the following structure:
{
  "original": "the original text",
  "platforms": {
    "twitter": {
      "content": "version for Twitter/X (max 280 characters)",
      "wordCount": 0
    },
    "linkedin": {
      "content": "version for LinkedIn (max 3000 characters, professional tone)",
      "wordCount": 0
    },
    "instagram": {
      "content": "version for Instagram (max 2200 characters, engaging with relevant emojis)",
      "wordCount": 0
    },
    "facebook": {
      "content": "version for Facebook (max 63206 characters, community-friendly)",
      "wordCount": 0
    },
    "threads": {
      "content": "version for Threads by Meta (max 500 characters, casual and conversational tone)",
      "wordCount": 0
    },
    "reddit": {
      "title": "a compelling Reddit post title (max 300 characters)",
      "body": "the Reddit post body — informative, conversational, community-friendly",
      "wordCount": 0
    }
  }
}

Make sure the JSON is valid and properly formatted. For reddit, always include both title and body fields.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const generatedText = response.text();

    // Parse the JSON response
    const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(500).json({ error: "Invalid response from Gemini API" });
    }

    const repurposedContent = JSON.parse(jsonMatch[0]);

    return res.status(200).json(repurposedContent);
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({ error: error.message || "Internal server error" });
  }
}
