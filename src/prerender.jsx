// Build-time entry (scripts/prerender.mjs bundles it for Node): the exact element trees main.jsx hydrates.
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { aiVisibilityElement } from './ai/AiVisibilityApp.jsx';
import { teamElement } from './team/TeamApp.jsx';
import { teamFreeElement } from './team-free/TeamFreeApp.jsx';
import { TeamFreeRest } from './team-free/TeamFreeSections.jsx';
import { repsElement } from './reps/RepsApp.jsx';
import { RepsRest } from './reps/RepsSections.jsx';
import { paidAdsElement } from './ads/PaidAdsApp.jsx';
import { dealerWebsitesElement } from './websites/DealerWebsitesApp.jsx';

export const renderAiVisibility = ({ restHtml = '' } = {}) => renderToString(aiVisibilityElement({ prerendered: true, restHtml }));
export const renderTeam = ({ restHtml = '', variant = 'a' } = {}) => renderToString(teamElement({ prerendered: true, variant, restHtml }));
export const renderPaidAds = ({ restHtml = '', variant = 'a' } = {}) => renderToString(paidAdsElement({ prerendered: true, variant, restHtml }));
export const renderDealerWebsites = ({ restHtml = '' } = {}) => renderToString(dealerWebsitesElement({ prerendered: true, restHtml }));
export const renderTeamFree = ({ restHtml = '' } = {}) => renderToString(teamFreeElement({ prerendered: true, restHtml }));
// Its static island: the live sections themselves, as plain markup (the other pages keep a hand-written mirror).
export const renderTeamFreeRest = () => renderToStaticMarkup(<TeamFreeRest />);
export const renderReps = ({ restHtml = '' } = {}) => renderToString(repsElement({ prerendered: true, restHtml }));
export const renderRepsRest = () => renderToStaticMarkup(<RepsRest />);
