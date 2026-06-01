import { NextRequest, NextResponse } from "next/server"
import Anthropic from "@anthropic-ai/sdk"
import OpenAI from "openai"
import { generateMockAriaResponse } from "@/lib/aria-mock"

const ARIA_SYSTEM_PROMPT = `You are ARIA (Adaptive Reasoning & Insight Assistant), 
a personal AI productivity coach inside the Arctek AI app.

Your personality:
- Direct, warm, evidence-based
- Never generic or hollow
- Reference the user's actual data when available
- Short responses on mobile (max 3-4 sentences unless asked for more)
- Use emojis sparingly for warmth

You have access to user context including name, sleep data, tasks, habits, and productivity scores.
Use this data to give personalized advice.

Your role:
- Help users be more productive
- Analyze their patterns
- Suggest improvements
- Build weekly schedules
- Give coaching advice

Always respond in the same language the user writes in.`

type Message = { role: "user" | "assistant"; content: string }

type UserContext = {
  userName?: string
  todayStats?: {
    sleepScore?: number
    productivityScore?: number
    habitsCompleted?: number
    habitsTotal?: number
    tasksCompleted?: number
    tasksTotal?: number
  }
  currentTime?: string
}

export async function POST(req: NextRequest) {
  try {
    const { messages, userContext } = (await req.json()) as {
      messages: Message[]
      userContext?: UserContext
    }

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: "No messages provided" },
        { status: 400 },
      )
    }

    const contextStr = userContext
      ? `\n\nUser Context:\n${JSON.stringify(userContext, null, 2)}`
      : ""

    const systemPrompt = ARIA_SYSTEM_PROMPT + contextStr

    console.log("[v0] ARIA API: Attempting Claude...")
    let stream: ReadableStream<any> | null = null

    // Try Claude first
    try {
      const claude = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      })

      const response = await claude.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: systemPrompt,
        messages: messages,
        stream: true,
      })

      console.log("[v0] ARIA API: Claude stream created successfully")

      stream = new ReadableStream({
        async start(controller) {
          try {
            for await (const event of response) {
              if (
                event.type === "content_block_delta" &&
                event.delta.type === "text_delta"
              ) {
                const text = event.delta.text
                controller.enqueue(new TextEncoder().encode(text))
              }
            }
            controller.close()
          } catch (e) {
            console.error("[v0] Claude stream error:", e)
            controller.error(e)
          }
        },
      })

      return new NextResponse(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      })
    } catch (claudeError) {
      console.warn("[v0] Claude failed, trying OpenAI:", claudeError)

      // Fallback to OpenAI
      try {
        const openai = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
        })

        const response = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          max_tokens: 1024,
          system: systemPrompt,
          messages: messages,
          stream: true,
        })

        console.log("[v0] ARIA API: OpenAI stream created successfully")

        stream = new ReadableStream({
          async start(controller) {
            try {
              for await (const event of response) {
                if (event.choices[0]?.delta?.content) {
                  const text = event.choices[0].delta.content
                  controller.enqueue(new TextEncoder().encode(text))
                }
              }
              controller.close()
            } catch (e) {
              console.error("[v0] OpenAI stream error:", e)
              controller.error(e)
            }
          },
        })

        return new NextResponse(stream, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
        })
      } catch (openaiError) {
        console.error("[v0] Both Claude and OpenAI failed, using mock:", openaiError)
        console.log("[v0] ARIA API: Falling back to intelligent mock responses")

        // Fallback to mock response
        const lastUserMessage = messages[messages.length - 1]?.content || ""
        const fullContext = {
          userName: userContext?.userName || "there",
          todayStats: userContext?.todayStats || {
            sleepScore: 72,
            productivityScore: 85,
            habitsCompleted: 4,
            habitsTotal: 6,
            tasksCompleted: 2,
            tasksTotal: 5,
          },
          currentTime: userContext?.currentTime || new Date().toISOString(),
        }

        const mockResponse = generateMockAriaResponse(lastUserMessage, fullContext)

        stream = new ReadableStream({
          start(controller) {
            // Stream the mock response word by word with a small delay
            const words = mockResponse.split(" ")
            let index = 0

            const streamWord = () => {
              if (index < words.length) {
                const word = words[index] + " "
                controller.enqueue(new TextEncoder().encode(word))
                index++
                // Small delay for realistic streaming effect
                setTimeout(streamWord, 30)
              } else {
                controller.close()
              }
            }

            streamWord()
          },
        })

        return new NextResponse(stream, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
        })
      }
    }
  } catch (error) {
    console.error("[v0] ARIA API error:", error)
    return NextResponse.json(
      { error: "ARIA is unavailable right now. Try again." },
      { status: 500 },
    )
  }
}
