// Two short hand-offs to the team plan page (/team/), used by the pages salespeople and managers land on.
// One source, so the price and the promise cannot drift between pages. Section objects follow the page
// contract in shell.mjs (callout bodies take [anchor](/path/) links); the compare pages, which render
// their own HTML, use the html versions.
//
// The rep version gives a salesperson something to take to their manager; the manager version speaks to the
// buyer directly.
import { TIERS } from '../../shared/team-content.js';
import { TEAM_FROM_USD } from './data-team.mjs';
import { NAV } from './registry.mjs';

const REP = {
  title: 'Three or more of you posting?',
  before: 'Show your manager the team plan. The store pays for the seats, everyone keeps their own login and '
    + `Facebook profile, and your manager sees who posted and what sold. Three seats start at $${TEAM_FROM_USD} a month. `,
  anchor: 'See how team plans work',
};

const MANAGER = {
  title: 'Buying for a sales team?',
  before: `The Dealer Plan puts three or more salespeople on one AutoLander account, from $${TEAM_FROM_USD} a month for three seats. `
    + 'Each rep posts through their own Facebook profile, and a Manager Dashboard shows posts, live listings and '
    + 'sold units rep by rep. Managers who only watch don’t take a paid seat. ',
  anchor: 'See team plans',
};

const callout = ({ title, before, anchor }) => ({ type: 'callout', title, body: `${before}[${anchor}](${NAV.team.path}).` });
const html = ({ title, before, anchor }) => `    <section class="take" id="team-plan">
      <h2>${title}</h2>
      <p>${before}<a href="${NAV.team.path}">${anchor}</a>.</p>
    </section>`;

export const repTeamBridge = () => callout(REP);
export const managerTeamBridge = () => callout(MANAGER);
export const managerTeamBridgeHtml = () => html(MANAGER);

const usd = (n) => `$${n}/mo`;
// Monthly cost of a floor of `seats` salespeople on one tier, straight from the published seat prices.
export const teamCostRows = (sizes = [3, 5, 10]) => sizes.map((seats) => [
  String(seats), ...TIERS.map((tier) => usd(tier.price * seats)),
]);
export const teamCostHead = ['Reps', ...TIERS.map((tier) => `All ${tier.name}`)];
