
import redis from "../../config/redis.js";

const getLeaderboardData = async (usernames, timeRange) => {
    if(!usernames.length) return [];
    
    const keys = usernames.map((user) => `cf:leaderboard:${user.toLowerCase()}:${timeRange}`);
    let cacheResults = [];

    try{
        cacheResults = await redis.mget(keys);
    } catch (error) {
        console.error("Redis MGET error (leaderboard):", error.message);
    }

    const leaderboardData = [];
    const missedUsernames = [];

    usernames.forEach((user, idx) => {
        if(cacheResults[idx])
            leaderboardData.push(JSON.parse(cacheResults[idx]));
        else
            missedUsernames.push(user);
    });

    console.log(`Leaderboard (${timeRange}d): ${leaderboardData.length} HIT, ${missedUsernames.length} MISS`);

    if(missedUsernames.length > 0) {
        const userInfo = await fetchUserInfoBatch(missedUsernames);

        for (let i=0; i<missedUsernames.length; i++) {
            const user = missedUsernames[i];
            const data = await buildLeaderboardDataForUser( user, userInfo[user.toLowerCase()] || {}, timeRange );

            leaderboardData.push(data);

            if(!data.error){
                try{
                    await redis.set(`cf:leaderboard:${user.toLowerCase()}:${timeRange}`, JSON.stringify(data), "EX", 900);
                } catch (error) {
                    console.error("Redis SET error (leaderboard):", error.message);
                }
            }

            if(i < missedUsernames.length-1)
                await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }

    return leaderboardData;
};

const fetchUserInfoBatch = async (usernames) => {
    if (usernames.length === 0) return {};

    const batchSize = 50;
    const batches = [];

    for (let i = 0; i < usernames.length; i += batchSize) {
        batches.push(usernames.slice(i, i + batchSize));
    }

    let combinedResults = {};
    let errorCount = 0;

    for (const batch of batches) {
        const handles = encodeURIComponent(batch.join(";"));

        try {
            const response = await fetch( `https://codeforces.com/api/user.info?handles=${handles}` );

            if (!response.ok) {
                errorCount++;
                continue;
            }

            const data = await response.json();

            if (data.status === "OK" && Array.isArray(data.result)) {
                data.result.forEach(user => {
                    combinedResults[user.handle.toLowerCase()] = user;
                });
            } else {
                errorCount++;
            }

        } catch (error) {
            errorCount++;
            console.error("Error fetching user info:", error);
        }

        if (batches.length > 0) {
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }

    if (errorCount === batches.length && batches.length > 0) {
        throw new Error("Failed to fetch user information from Codeforces");
    }

    return combinedResults;
};

const buildLeaderboardDataForUser = async (user, userInfo, timeRange) => {
    try {
        const now = new Date();
        now.setHours(0, 0, 0, 0);

        const rangeCutoff = Math.floor(now.getTime()) - ((timeRange - 1) * 24 * 60 * 60 * 1000);
        const recentSubmissions = await fetchRecentSubmissions( user, rangeCutoff );

        const acceptedSubmissions = recentSubmissions.filter( sub => sub.verdict === "OK" );
        const uniqueProblemIds = new Set();

        acceptedSubmissions.forEach(sub => {
            const problemId = `${sub.problem.contestId}-${sub.problem.index}`;
            uniqueProblemIds.add(problemId);
        });

        const submissionDays = new Set();
        recentSubmissions.forEach(sub => {
            const date = new Date(sub.creationTimeSeconds * 1000);
            submissionDays.add( `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}` );
        });

        return {
            username: user,
            totalSubmissions: recentSubmissions.length,
            acceptedSubmissions: acceptedSubmissions.length,
            uniqueProblemsSolved: uniqueProblemIds.size,
            activeDays: submissionDays.size,
            rating: userInfo?.rating || "N/A",
            rank: userInfo?.rank || "unrated",
            profileUrl: `https://codeforces.com/profile/${user}`,
            avatar: userInfo?.avatar,
            id: user
        };

    } catch (error) {
        console.error("Error fetching data for", user, error);

        return {
            username: user,
            acceptedSubmissions: 0,
            uniqueProblemsSolved: 0,
            activeDays: 0,
            totalSubmissions: 0,
            rating: userInfo?.rating || "N/A",
            rank: userInfo?.rank || "error",
            profileUrl: `https://codeforces.com/profile/${user}`,
            error: true,
            id: user
        };
    }
};

const fetchRecentSubmissions = async (username, rangeCutoff) => {
    const count = 1000;
    let from = 1;
    let recentSubmissions = [];

    while (true) {
        const response = await fetch( `https://codeforces.com/api/user.status?handle=${encodeURIComponent(username)}&from=${from}&count=${count}` );

        if (!response.ok) 
            throw new Error(`Submissions API failed: ${response.status}`);

        const data = await response.json();

        if (data.status !== "OK") 
            throw new Error("Failed to fetch submissions");

        const submissions = data.result || [];
        if (submissions.length === 0) break;

        const recent = submissions.filter( sub => sub.creationTimeSeconds * 1000 > rangeCutoff );
        recentSubmissions.push(...recent);

        const oldestSubmission = submissions[submissions.length - 1];

        if ( submissions.length < count || oldestSubmission.creationTimeSeconds * 1000 < rangeCutoff ) break;

        from += count;
        await new Promise(resolve => setTimeout(resolve, 2000));
    }

    return recentSubmissions;
};

export { getLeaderboardData };
