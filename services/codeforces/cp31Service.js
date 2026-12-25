import { fetchAllSubmissions } from './profileService.js'

const getSolvedProblemIds  = async (username) => {
    const allSubmissions = await fetchAllSubmissions(username);

    const solvedProblems = new Set();

    allSubmissions.forEach((submission) => {
        if(submission.verdict === "OK")
            solvedProblems.add(`${submission.problem.contestId}${submission.problem.index}`);
    })

    return [ ...solvedProblems ];
}

export { getSolvedProblemIds };