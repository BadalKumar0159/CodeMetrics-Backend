import redis from "../../config/redis.js";

const getUserProfileData = async (username) => {
    const cacheKey = `cf:profile:${username.toLowerCase()}`;

    try {
        const cached = await redis.get(cacheKey);
        if (cached) {
            console.log(`Profile (${username}): Cache HIT`);
            return JSON.parse(cached);
        }
    } catch (err) {
        console.error("Redis read error (profile):", err.message);
    }
    console.log(`Profile (${username}): Cache MISS`);

    const userInfo = await fetchUserInfo(username);
    const allSubmissions = await fetchAllSubmissions(username);

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const rangeCutoff = Math.floor(now.getTime()) - (29 * 24 * 60 * 60 * 1000); // Last 30 days

    const recentSubmissions = allSubmissions.filter( sub => sub.creationTimeSeconds * 1000 >= rangeCutoff );
    const acceptedSubmissions = recentSubmissions.filter( sub => sub.verdict === "OK" );

    const uniqueProblemsSolved = new Set(
        acceptedSubmissions.map( sub => `${sub.problem.contestId}-${sub.problem.index}` )
    );

    const submissionDays = new Set();
    recentSubmissions.forEach(sub => {
        const date = new Date(sub.creationTimeSeconds * 1000);
        submissionDays.add( `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}` );
    });

    const problemsByRating = calculateProblemsByRating(allSubmissions);
    const verdictStats = calculateVerdictStats(allSubmissions);
    const languageStats = calculateLanguageStats(allSubmissions);
    const tagStats = calculateTagStats(acceptedSubmissions);
    const recentActivity = calculateRecentActivity(recentSubmissions);

    const profileData = {
        ...userInfo,
        submissions: allSubmissions,
        recentAcceptedSubmissions: acceptedSubmissions.length,
        uniqueProblemsSolved: uniqueProblemsSolved.size,
        activeDays: submissionDays.size,
        totalSubmissions: recentSubmissions.length,
        problemsByRating,
        verdictStats,
        languageStats,
        tagStats,
        recentActivity,
        profileUrl: `https://codeforces.com/profile/${username}`
    };

    try {
        await redis.set(cacheKey, JSON.stringify(profileData), "EX", 900);
    } catch (error) {
        console.error("Redis write error (profile):", error.message);
    }

    return profileData;
};


const fetchUserInfo = async (username) => {

    const response = await fetch( `https://codeforces.com/api/user.info?handles=${username}` );

    if (!response.ok)
        throw new Error(`User info API failed: ${response.status}`);

    const data = await response.json();

    if (data.status !== "OK" || !data.result?.length)
        throw new Error("Failed to fetch user information");

    return data.result[0];
};

const fetchAllSubmissions = async (username) => {
    const cacheKey = `cf:submissions:${username.toLowerCase()}`;

    try {
        const cached = await redis.get(cacheKey);
        if (cached) {
            console.log(`Submissions (${username}): Cache HIT`);
            return JSON.parse(cached);
        }
    } catch (err) {
        console.error("Redis read error (submissions):", err.message);
    }
    console.log(`Submissions (${username}): Cache MISS`);
   
    const response = await fetch( `https://codeforces.com/api/user.status?handle=${username}` );

    if (!response.ok)
        throw new Error(`Submissions API failed: ${response.status}`);

    const data = await response.json();

    if (data.status !== "OK")
        throw new Error("Failed to fetch submissions");

    const submissions = data.result || [];

    try {
        await redis.set(cacheKey, JSON.stringify(submissions), "EX", 600);
    } catch (err) {
        console.error("Redis write error (submissions):", err.message);
    }

    return submissions;
};

const calculateProblemsByRating = (submissions) => {
    const solvedProblems = new Map();
    const attemptedProblems = new Map();

    submissions.forEach(sub => {
        const problemRating = sub.problem.rating || "Unknown";
        const problemId = `${sub.problem.contestId}-${sub.problem.index}`;

        if (!attemptedProblems.has(problemRating))
            attemptedProblems.set(problemRating, new Set());
        attemptedProblems.get(problemRating).add(problemId);

        if (sub.verdict === "OK") {
            if (!solvedProblems.has(problemRating))
                solvedProblems.set(problemRating, new Set());
            solvedProblems.get(problemRating).add(problemId);
        }
    });

    const ratings = [800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000, 2100, 2200, 2300, 2400, 2500, 2600, 2700, 2800, 2900, 3000, 3100, 3200, 3300, 3400, 3500];

    return ratings.map(rating => ({
        rating: rating,
        solved: solvedProblems.has(rating) ? solvedProblems.get(rating).size : 0,
        attempted: attemptedProblems.has(rating) ? attemptedProblems.get(rating).size : 0,
        unsolved: attemptedProblems.has(rating) ? attemptedProblems.get(rating).size - (solvedProblems.has(rating) ? solvedProblems.get(rating).size : 0) : 0
    })).filter(data => data.attempted > 0);
};

const calculateVerdictStats = (submissions) => {
    const verdicts = {};

    submissions.forEach(sub => {
        const verdict = sub.verdict || "UNKNOWN";
        verdicts[verdict] = (verdicts[verdict] || 0) + 1;
    });

    return Object.entries(verdicts).map(([verdict, count]) => ({
        value: count,
        verdict: verdict
    }));
};

const calculateLanguageStats = (submissions) => {
    const languages = {};

    submissions.forEach(sub => {
        const lang = sub.programmingLanguage || "Unknown";
        languages[lang] = (languages[lang] || 0) + 1;
    });

    return Object.entries(languages).map(([lang, count]) => ({
        name: lang,
        value: count
    })).sort((a, b) => b.value - a.value).slice(0, 5);
};

const calculateTagStats = (acceptedSubmissions) => {
    const tags = {};
    const processedProblems = new Set();

    acceptedSubmissions.forEach(sub => {
        const problemId = `${sub.problem.contestId}-${sub.problem.index}`;

        if (processedProblems.has(problemId)) return;
        processedProblems.add(problemId);

        sub.problem.tags?.forEach(tag => {
            tags[tag] = (tags[tag] || 0) + 1;
        });
    });

    return Object.entries(tags).map(([tag, count]) => ({
        name: tag,
        value: count
    })).sort((a, b) => b.value - a.value).slice(0, 10);
};

const calculateRecentActivity = (recentSubmissions) => {
    const submissionsByDay = {};
    const acceptedByDay = {};

    for (let i = 0; i < 30; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        submissionsByDay[dateStr] = 0;
        acceptedByDay[dateStr] = 0;
    }

    recentSubmissions.forEach(sub => {
        const date = new Date(sub.creationTimeSeconds * 1000);
        const dateStr = date.toISOString().split('T')[0];

        if (submissionsByDay[dateStr] !== undefined) {
            submissionsByDay[dateStr]++;

            if (sub.verdict === "OK")
                acceptedByDay[dateStr]++;
        }
    });

    return Object.entries(submissionsByDay).map(([date, count]) => ({
        date,
        submissions: count,
        accepted: acceptedByDay[date] || 0
    })).sort((a, b) => a.date.localeCompare(b.date));
};

export { getUserProfileData, fetchAllSubmissions };