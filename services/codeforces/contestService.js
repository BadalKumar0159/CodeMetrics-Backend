const fetchContestData = async () => {
    const response = await fetch("https://codeforces.com/api/contest.list");
    
    if(!response.ok)
        throw new Error(`Contest API failed: ${response.status}`);
    
    const contests = await response.json();

    if(contests.status !== "OK")
        throw new Error("Failed to fetch contests");

    const contestData = contests.result
        .filter((contest) => contest.phase === "BEFORE")
        .sort((a, b) => a.startTimeSeconds - b.startTimeSeconds)

    return contestData;
}

export { fetchContestData };