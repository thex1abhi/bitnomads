const normalizeList = (value) =>
    Array.isArray(value)
        ? value.map((item) => String(item).trim()).filter(Boolean)
        : typeof value === "string"
            ? value.split(",").map((item) => item.trim()).filter(Boolean)
            : []

const formatEducation = (education) => {
    if (!education) return []

    const lines = []
    const sections = [
        ["10th", education.tenth],
        ["12th", education.twelth],
        ["Graduation", education.graduation],
    ]

    sections.forEach(([label, section]) => {
        if (!section) return
        const details = []
        if (section.degree) details.push(`degree: ${section.degree}`)
        if (section.specialization) details.push(`specialization: ${section.specialization}`)
        if (section.institution) details.push(`institution: ${section.institution}`)
        if (section.university) details.push(`university: ${section.university}`)
        if (section.board) details.push(`board: ${section.board}`)
        if (section.percentage !== undefined && section.percentage !== null) details.push(`percentage: ${section.percentage}%`)
        if (section.yearOfPassing !== undefined && section.yearOfPassing !== null) details.push(`year: ${section.yearOfPassing}`)
        if (details.length) lines.push(`${label}: ${details.join(", ")}`)
    })

    return lines
}

export const getUserProfileContext = (user) => {
    if (!user) return "No authenticated user profile is available."

    const profile = typeof user.toObject === "function" ? user.toObject() : user
    const details = []

    if (profile.name) details.push(`Name: ${profile.name}`)
    if (profile.email) details.push(`Email: ${profile.email}`)

    const skills = normalizeList(profile.skills)
    if (skills.length) details.push(`Skills: ${skills.join(", ")}`)

    if (profile.experience !== undefined && profile.experience !== null) {
        details.push(`Work experience: ${profile.experience} year(s)`)
    }

    const interests = normalizeList(profile.interests)
    if (interests.length) details.push(`Interests: ${interests.join(", ")}`)

    const education = formatEducation(profile.educationalQualification)
    if (education.length) details.push(`Education:\n${education.map((line) => `- ${line}`).join("\n")}`)

    if (!details.length) return "The authenticated user's profile is empty."
    return `Authenticated user profile:\n${details.join("\n")}`
}
