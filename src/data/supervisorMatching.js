const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'in', 'into',
  'is', 'it', 'of', 'on', 'or', 'our', 'project', 'team', 'the', 'their', 'to',
  'with', 'work', 'working', 'student', 'students', 'provided', 'not', 'interested', 'interest',
  'interests', 'prefer', 'prefers',
  'preference', 'preferences', 'practical', 'focused', 'focus', 'building',
]);

function termsFrom(value) {
  const values = Array.isArray(value) ? value : [value];
  return new Set(values
    .filter(Boolean)
    .map(value => typeof value === 'string' ? value : `${value.name || ''} ${value.proficiency || ''}`)
    .join(' ')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+#.]+/g, ' ')
    .split(/\s+/)
    .map((term) => term.trim())
    .filter((term) => term.length > 2 && !STOP_WORDS.has(term)));
}

function overlap(left, right) {
  if (!left.size || !right.size) return { score: 0, shared: [] };
  const shared = [...left].filter((term) => right.has(term));
  return {
    score: shared.length / left.size,
    shared,
  };
}

function usableWorkType(value) {
  return value && value !== 'Not provided' ? value : '';
}

function workTypeTerms(values) {
  const joined = values.filter(Boolean).join(' ').toLowerCase();
  const types = new Set();
  if (joined.includes('research')) types.add('research');
  if (joined.includes('application')) types.add('application');
  return types;
}

export function rankSupervisorsForTeam(team, supervisors = [], teams = []) {
  if (!team) return [];

  const projectTerms = termsFrom([team.domain, team.description, team.tags || []]);
  const memberTerms = termsFrom((team.members || []).flatMap((member) => [
    member.skills || [],
    member.interests || [],
    member.preferences || '',
  ]));
  const teamWorkTypes = workTypeTerms((team.members || [])
    .map((member) => usableWorkType(member.workType)));

  return supervisors.map((supervisor) => {
    const supervisorFocus = termsFrom([
      supervisor.specialization,
      supervisor.skills || '',
      supervisor.interests || '',
      supervisor.researchInterests || '',
      supervisor.biography || '',
      supervisor.preferences || '',
    ]);
    const projectOverlap = overlap(projectTerms, supervisorFocus);
    const profileOverlap = overlap(memberTerms, supervisorFocus);
    const supervisorWorkTypes = workTypeTerms([usableWorkType(supervisor.workType)]);
    const workOverlap = overlap(teamWorkTypes, supervisorWorkTypes);
    const workload = teams.filter((item) => item.supervisorId === supervisor.id).length;
    const workloadScore = Math.max(0, 1 - workload / 4);
    const workTypeScore = teamWorkTypes.size && supervisorWorkTypes.size
      ? workOverlap.score
      : 0;
    const rawScore = (projectOverlap.score * 0.45)
      + (profileOverlap.score * 0.4)
      + (workTypeScore * 0.1)
      + (workloadScore * 0.05);
    const matchPercentage = Math.round(Math.max(0, Math.min(100, rawScore * 100)));
    const sharedTerms = [...new Set([...projectOverlap.shared, ...profileOverlap.shared])]
      .slice(0, 3);
    const explanation = sharedTerms.length
      ? `Shared project and team-profile topics include ${sharedTerms.join(', ')}. ${workload} assigned ${workload === 1 ? 'team' : 'teams'} affects workload balance.`
      : `The available profiles share few specific keywords; workload balance reflects ${workload} assigned ${workload === 1 ? 'team' : 'teams'}.`;

    return {
      supervisor,
      workload,
      matchPercentage,
      explanation,
      sharedTerms,
    };
  }).sort((a, b) => b.matchPercentage - a.matchPercentage || a.workload - b.workload);
}
