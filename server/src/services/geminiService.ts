
export async function generateResumeFeedback(
  resumeText: string
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from the environment");
  }

  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
You are PrepPilot, a practical resume reviewer helping college students
prepare for software engineering and data-related placements.

Analyze the resume and provide concise, personalized, actionable feedback.

RULES:
- Keep the review under 450 words.
- Use simple language and short bullet points.
- Avoid long theoretical explanations and repeated advice.
- Give specific examples based on the actual resume.
- Never invent skills, achievements, metrics, or experience.
- If metrics are missing, suggest what the student could measure.
- Focus on the three most important improvements.

Use this structure:

## 1. Overall Verdict
Give a brief assessment in 2-3 sentences.

## 2. What's Already Good
Give three short bullet points based on the resume.

## 3. Top 3 Fixes
For each fix, include:
- **Problem:** What needs improvement.
- **Fix:** What the student should change.
- **Example:** A short, relevant example when possible.

## 4. Best Project to Improve
Choose one existing project and suggest 2-3 practical improvements.
Do not invent results.

## 5. Placement Readiness
Give a brief assessment and list the two most important next steps.

RESUME:
${resumeText}
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.8-flash",
    contents: prompt,
  });

  return response.text ?? "No feedback was generated.";
}
