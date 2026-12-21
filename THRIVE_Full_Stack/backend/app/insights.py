from statistics import mean

def sleep_insight(hours, goal):
    if not hours:
        return "Add a sleep entry to start seeing your sleep patterns."
    avg = mean(hours)
    if avg < goal - 1:
        return f"Your recent average is {avg:.1f} hours. Try moving bedtime earlier by 15–20 minutes."
    if avg < goal:
        return f"You're close to your {goal:g}-hour goal. A consistent bedtime may help."
    return f"Your recent average is {avg:.1f} hours. Keep a consistent sleep and wake schedule."

def wellness_summary(sleep_hours, activity_minutes, water_glasses, sleep_goal):
    score = 0
    if sleep_hours is not None:
        score += min(40, 40 * sleep_hours / max(sleep_goal, 1))
    score += min(35, activity_minutes / 30 * 35)
    score += min(25, water_glasses / 8 * 25)
    return round(score)
