import redis from "../../config/redis.js";

const fetchContestData = async () => {

    try{
        const cached = await redis.get("cf:contests");
        if(cached){
            console.log("Contests: Cache HIT");
            return JSON.parse(cached);
        }     
    } catch (error) {
        console.error("Redis read error (contests):", error.message);
    }

    const response = await fetch("https://codeforces.com/api/contest.list");
    
    if(!response.ok)
        throw new Error(`Contest API failed: ${response.status}`);
    
    const contests = await response.json();

    if(contests.status !== "OK")
        throw new Error("Failed to fetch contests");

    const contestData = contests.result
        .filter((contest) => contest.phase === "BEFORE")
        .sort((a, b) => a.startTimeSeconds - b.startTimeSeconds)

    try{
        await redis.set("cf:contests", JSON.stringify(contestData), "EX", 600);
    } catch (error) {
        console.error("Redis write error (contests):", error.message);
    }

    return contestData;
}

export { fetchContestData };