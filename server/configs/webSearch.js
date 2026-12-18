const searchCache = new Map()

export const searchCareerMarket = async (query) => {
  const key = query.toLowerCase().trim()
  if (searchCache.has(key)) return searchCache.get(key)

  try {
    const url = new URL("https://api.duckduckgo.com/")
    url.searchParams.set("q", `${query} jobs salary demand India`)
    url.searchParams.set("format", "json")
    url.searchParams.set("no_html", "1")
    url.searchParams.set("skip_disambig", "1")

    const response = await fetch(url, { signal: AbortSignal.timeout(2500) })
    if (!response.ok) throw new Error(`Search returned ${response.status}`)
    const data = await response.json()
    const topics = [...(data.RelatedTopics || [])]
      .flatMap((topic) => topic.Topics ? topic.Topics : [topic])
      .filter((topic) => topic.Text && topic.FirstURL)
      .slice(0, 5)
      .map((topic) => ({
        title: topic.Text.slice(0, 160),
        url: topic.FirstURL,
        source: "DuckDuckGo",
      }))

    const results = {
      summary: data.AbstractText || "",
      sourceUrl: data.AbstractURL || "",
      source: data.AbstractSource || "",
      results: topics,
    }
    searchCache.set(key, results)
    return results
  } catch (error) {
    return { summary: "", sourceUrl: "", source: "", results: [], unavailable: true }
  }
}
