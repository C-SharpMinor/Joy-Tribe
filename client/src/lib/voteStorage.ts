const STORAGE_KEY = 'joy_tribe_voted_polls';

export type VotedPollsMap = Record<string, string>;

export function getAllVotedPolls(): VotedPollsMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as VotedPollsMap;
    }
    return {};
  } catch {
    return {};
  }
}

export function saveVotedPoll(pollId: string, optionId: string): VotedPollsMap {
  const updated: VotedPollsMap = {
    ...getAllVotedPolls(),
    [pollId]: optionId,
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota or private browsing errors
  }
  return updated;
}