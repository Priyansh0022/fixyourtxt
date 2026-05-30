export async function repurposeContent(text) {
  try {
    const response = await fetch("/api/repurpose", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to repurpose content");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error repurposing content:", error);
    throw error;
  }
}

export const PLATFORM_INFO = {
  twitter: {
    name: "Twitter/X",
    wordLimit: 280,
    icon: "𝕏"
  },
  linkedin: {
    name: "LinkedIn",
    wordLimit: 3000,
    icon: "in"
  },
  instagram: {
    name: "Instagram",
    wordLimit: 2200,
    icon: "📸"
  },
  facebook: {
    name: "Facebook",
    wordLimit: 63206,
    icon: "f"
  },
  tiktok: {
    name: "TikTok",
    wordLimit: 150,
    icon: "♪"
  }
};
