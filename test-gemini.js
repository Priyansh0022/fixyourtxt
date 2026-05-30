import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function testGeminiAPI() {
  const testText = "I am excited to announce that our new product launch is happening next week. This is a game-changer in the industry.";

  console.log("🚀 Testing Gemini API for Content Repurposing\n");
  console.log("=" .repeat(60));
  console.log("📝 Original Text:");
  console.log(testText);
  console.log("=" .repeat(60));
  console.log("\n⏳ Sending request to Gemini API...\n");

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const prompt = `You are a content repurposing expert. Convert the following text into 5 different versions optimized for different social media platforms. Each version should be tailored to the platform's audience and constraints.

Original text: "${testText}"

Please provide the output in valid JSON format with the following structure:
{
  "original": "the original text",
  "platforms": {
    "twitter": {
      "content": "version for Twitter/X (max 280 characters)",
      "wordCount": number
    },
    "linkedin": {
      "content": "version for LinkedIn (max 3000 characters, professional tone)",
      "wordCount": number
    },
    "instagram": {
      "content": "version for Instagram (max 2200 characters, engaging with relevant emojis)",
      "wordCount": number
    },
    "facebook": {
      "content": "version for Facebook (max 63206 characters, community-friendly)",
      "wordCount": number
    },
    "tiktok": {
      "content": "version for TikTok (max 150 characters, catchy and trending)",
      "wordCount": number
    }
  }
}

Make sure the JSON is valid and properly formatted.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const generatedText = response.text();

    console.log("✅ Raw Response from Gemini:\n");
    console.log(generatedText);
    console.log("\n" + "=" .repeat(60));

    // Parse the JSON response
    const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const repurposedContent = JSON.parse(jsonMatch[0]);
      
      console.log("\n✅ Parsed JSON Response:\n");
      console.log(JSON.stringify(repurposedContent, null, 2));

      console.log("\n" + "=" .repeat(60));
      console.log("📊 Platform Statistics:\n");

      Object.entries(repurposedContent.platforms).forEach(([platform, data]) => {
        console.log(`${platform.toUpperCase()}:`);
        console.log(`  Content: ${data.content}`);
        console.log(`  Character Count: ${data.content.length}`);
        console.log("");
      });
    } else {
      console.log("❌ Could not parse JSON from response");
    }
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

testGeminiAPI();
