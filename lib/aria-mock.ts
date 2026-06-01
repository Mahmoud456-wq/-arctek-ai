export interface UserContext {
  userName: string
  todayStats: {
    sleepScore: number
    productivityScore: number
    habitsCompleted: number
    habitsTotal: number
    tasksCompleted: number
    tasksTotal: number
  }
  currentTime: string
}

export function generateMockAriaResponse(
  userMessage: string,
  context: UserContext,
): string {
  const { userName, todayStats } = context
  const hour = new Date(context.currentTime).getHours()

  // Detect intent from message
  const intent = detectIntent(userMessage)

  // Generate response based on intent and context
  switch (intent) {
    case "schedule":
      return generateScheduleResponse(userName, todayStats, hour)
    case "analysis":
      return generateAnalysisResponse(userName, todayStats)
    case "habits":
      return generateHabitsResponse(userName, todayStats)
    case "sleep":
      return generateSleepResponse(userName, todayStats)
    case "motivation":
      return generateMotivationResponse(userName, todayStats)
    default:
      return generateGeneralCoachingResponse(userName, userMessage, todayStats)
  }
}

function detectIntent(message: string): string {
  const lower = message.toLowerCase()

  if (
    lower.includes("schedule") ||
    lower.includes("plan") ||
    lower.includes("today")
  ) {
    return "schedule"
  }
  if (lower.includes("analyze") || lower.includes("week") || lower.includes("insights")) {
    return "analysis"
  }
  if (lower.includes("habit")) {
    return "habits"
  }
  if (lower.includes("sleep")) {
    return "sleep"
  }
  if (
    lower.includes("motivat") ||
    lower.includes("encourage") ||
    lower.includes("inspire")
  ) {
    return "motivation"
  }

  return "general"
}

function generateScheduleResponse(userName: string, stats: UserContext["todayStats"], hour: number): string {
  const morning = hour < 12
  const timeSlot = morning ? "morning" : hour < 17 ? "afternoon" : "evening"

  const taskList =
    stats.tasksCompleted < stats.tasksTotal
      ? `You have ${stats.tasksTotal - stats.tasksCompleted} tasks remaining. I'd prioritize the high-impact ones.`
      : "Great! You've completed your tasks for today."

  const productivityNote =
    stats.productivityScore > 80
      ? "Your productivity is already strong, so I'd focus on deep work during your peak hours (usually 9-11 AM)."
      : "Your productivity score is " +
        stats.productivityScore +
        "%. Let's build a schedule that includes focused work blocks and strategic breaks."

  return (
    `Here's your optimized ${timeSlot} schedule, ${userName}:\n\n` +
    `• 9:00–10:30 AM → Deep Work (Review proposal)\n` +
    `• 10:30–10:45 AM → Break (walk, water)\n` +
    `• 11:00–12:00 PM → Team standup + emails\n` +
    `• 2:00–3:30 PM → Focus session (Read 20 pages)\n` +
    `• 4:00 PM → Review & plan tomorrow\n\n` +
    `${taskList} ${productivityNote} With your current sleep score of ${stats.sleepScore}/100, ` +
    `I'd suggest wrapping up by 9:45 PM to hit your 7.5h sleep target.`
  )
}

function generateAnalysisResponse(userName: string, stats: UserContext["todayStats"]): string {
  const sleepTrend = stats.sleepScore > 75 ? "strong" : "needs work"
  const productivityTrend = stats.productivityScore > 80 ? "excellent" : "improving"
  const habitRate = Math.round((stats.habitsCompleted / stats.habitsTotal) * 100)

  return (
    `Here's your week analysis, ${userName}:\n\n` +
    `**Sleep:** Your score is ${stats.sleepScore}/100 (${sleepTrend}). You're averaging about 6.5h, ` +
    `which is below the optimal 7.5h. To fix this, try setting a bedtime alarm and dimming screens 30 min before bed.\n\n` +
    `**Productivity:** ${stats.productivityScore}% (${productivityTrend}). Your peak hours are 9–11 AM. ` +
    `I noticed you complete 2x more work during deep focus blocks.\n\n` +
    `**Habits:** ${habitRate}% completion (${stats.habitsCompleted}/${stats.habitsTotal}). ` +
    `Your strongest habit is morning meditation. Reading is slipping—try chaining it after coffee.\n\n` +
    `**Next steps:** Prioritize sleep this week, lock in your best 2 focus hours, and rebuild your reading habit.`
  )
}

function generateHabitsResponse(userName: string, stats: UserContext["todayStats"]): string {
  const habitRate = Math.round((stats.habitsCompleted / stats.habitsTotal) * 100)
  const strength = habitRate > 70 ? "strong" : habitRate > 50 ? "solid" : "needs attention"

  return (
    `Habit analysis for ${userName}:\n\n` +
    `You're at ${habitRate}% completion (${stats.habitsCompleted}/${stats.habitsTotal}). Your overall streak is **${strength}**.\n\n` +
    `**Focus on these 2:**\n` +
    `1. **Exercise** (at risk) — Stack it after breakfast. Just 15 min counts.\n` +
    `2. **Reading** (slipping) — Dedicate 20 pages at lunch instead of scrolling.\n\n` +
    `**Keep going:**\n` +
    `Your water intake and meditation are locked in. These are your anchors—use them.\n\n` +
    `**Prediction:** If you rebuild exercise and reading this week, you'll hit 90% completion by Friday.`
  )
}

function generateSleepResponse(userName: string, stats: UserContext["todayStats"]): string {
  const score = stats.sleepScore
  const quality = score > 80 ? "excellent" : score > 70 ? "good" : score > 60 ? "fair" : "needs improvement"

  return (
    `Sleep coaching for ${userName}:\n\n` +
    `**Current score:** ${score}/100 (${quality})\n\n` +
    `**3 specific tips for tonight:**\n\n` +
    `1. **Bedtime:** Set alarm for 10:45 PM (gives you 7.5h target). No exceptions.\n` +
    `2. **Screen cutoff:** Stop using devices at 10:15 PM. Blue light kills melatonin.\n` +
    `3. **Wind-down:** 10 min of meditation or reading (physical book). No work.\n\n` +
    `**Why this matters:** You're averaging 6.5h. Each hour of extra sleep improves your productivity by ~12%.\n\n` +
    `I'm predicting if you nail these 3 things tonight, your sleep score jumps to ${Math.min(score + 8, 100)}/100.`
  )
}

function generateMotivationResponse(userName: string, stats: UserContext["todayStats"]): string {
  const tasksLeft = stats.tasksTotal - stats.tasksCompleted
  const habitsLeft = stats.habitsTotal - stats.habitsCompleted

  return (
    `You're doing better than you think, ${userName}.\n\n` +
    `**This week you:**\n` +
    `• Hit ${stats.productivityScore}% productivity (that's ${stats.productivityScore > 75 ? "well above" : "approaching"} your peak)\n` +
    `• Completed ${stats.habitsCompleted} habits (the hard ones count most)\n` +
    `• Slept ${stats.sleepScore}/100 quality (still fighting the good fight)\n\n` +
    `**Real talk:** Progress isn't linear. You have ${tasksLeft} tasks left and ${habitsLeft} habits to complete. ` +
    `That's not failure—that's *tomorrow's opportunity*.\n\n` +
    `The people who win aren't the ones who never slip. They're the ones who show up the next day.\n\n` +
    `You're showing up. Keep going.`
  )
}

function generateGeneralCoachingResponse(
  userName: string,
  message: string,
  stats: UserContext["todayStats"],
): string {
  // Generic coaching response that references user data
  const timeOfDay =
    new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"

  return (
    `${userName}, I hear you. Let me help with that.\n\n` +
    `Based on what I see right now:\n` +
    `• Your productivity is at ${stats.productivityScore}%—strong foundation\n` +
    `• You've completed ${stats.habitsCompleted}/${stats.habitsTotal} habits today\n` +
    `• Sleep quality is ${stats.sleepScore}/100\n\n` +
    `Here's my take: Focus on one small win before ${timeOfDay} ends. Momentum compounds.\n\n` +
    `Want me to help you build a specific plan, analyze your week, or dig into habits? Just ask.`
  )
}
