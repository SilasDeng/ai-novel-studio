import {
  checkWorksheetSectionRemote,
  generateChapterSummaryRemote,
  isRemoteAI,
  requestChapterRewriteRemote,
  streamChapterRemote,
} from './aiClient';
import {
  generateChapterSummary as generateChapterSummaryLocal,
  requestChapterRewrite as requestChapterRewriteLocal,
  streamChapterText as streamChapterTextLocal,
} from './aiDemo';
import { buildCheckFeedback } from './framework';

export { isRemoteAI };

export async function checkWorksheetSection({ bible, sectionId, requiredMissing = [] }) {
  if (!isRemoteAI) {
    await new Promise((resolve) => setTimeout(resolve, 560));
    return buildCheckFeedback(bible, sectionId);
  }
  return checkWorksheetSectionRemote({ bible, sectionId, requiredMissing });
}

export async function* streamChapterText(options) {
  if (isRemoteAI) {
    yield* streamChapterRemote(options);
    return;
  }
  yield* streamChapterTextLocal(options);
}

export async function requestChapterRewrite(options) {
  if (isRemoteAI) return requestChapterRewriteRemote(options);
  return requestChapterRewriteLocal(options);
}

export async function generateChapterSummary(options) {
  if (isRemoteAI) return generateChapterSummaryRemote(options);
  return generateChapterSummaryLocal(options);
}
