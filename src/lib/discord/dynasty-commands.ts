// src/lib/discord/dynasty-commands.ts
//
// Command definitions for the Rise Dynasty bot. These are POSTed to Discord by
// /api/discord/register-commands?bot=rise-dynasty, one command per name, so
// each definition here must list every option its handler reads (a POST by
// name replaces the whole command).
//
// Only the dynasty set lives here. The racing commands (setup, steward, ddv,
// cap, …) stay with PitBoss: their handlers query racing tables, so advertising
// them on the dynasty bot would offer commands that cannot serve the league.
//
// Option types: 1 = SUB_COMMAND, 3 = STRING, 6 = USER

// Option types: 3 = STRING
export const GAME_COMMAND = {
  name: 'game',
  description: "This league's game title, season structure and roster rules",
};

export const PACKET_COMMAND = {
  name: 'packet',
  description:
    'Governance packet: which documents are published, pending or missing',
  options: [
    {
      type: 3,
      name: 'document',
      description: 'Show one document by code, e.g. ROSTER (default: the whole packet)',
      required: false,
    },
  ],
};

const ROLE_CHOICES = [
  { name: 'Commissioner', value: 'commissioner' },
  { name: 'Admin', value: 'admin' },
  { name: 'Coach', value: 'coach' },
];

// /dynasty — the dynasty's identity and its coach list. Handlers live in
// src/lib/discord/commands/dynasty.ts.
export const DYNASTY_COMMAND = {
  name: 'dynasty',
  description: "Create or join this league's dynasty and manage its coaches",
  options: [
    {
      type: 1,
      name: 'create',
      description: 'Create the dynasty for this league (commissioner only)',
      options: [
        {
          type: 3,
          name: 'name',
          description: "Dynasty name (default: '<League> Dynasty')",
          required: false,
        },
        {
          type: 3,
          name: 'timezone',
          description: 'Advance timezone, e.g. America/New_York or Europe/London',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'join',
      description: 'Add yourself to the coach list',
    },
    {
      type: 1,
      name: 'leave',
      description: 'Leave the dynasty and release your team',
    },
    {
      type: 1,
      name: 'info',
      description: 'Dynasty state, team and coach counts, and your own role',
    },
    {
      type: 1,
      name: 'members',
      description: 'Every coach and the team they hold',
    },
    {
      type: 1,
      name: 'add',
      description: "Add a coach who hasn't joined yet (commissioner only)",
      options: [
        { type: 6, name: 'coach', description: 'Person to add', required: true },
        {
          type: 3,
          name: 'role',
          description: 'Role to give them (default: coach)',
          required: false,
          choices: ROLE_CHOICES,
        },
      ],
    },
    {
      type: 1,
      name: 'remove',
      description: 'Remove a coach and free their team (commissioner only)',
      options: [
        { type: 6, name: 'coach', description: 'Person to remove', required: true },
      ],
    },
    {
      type: 1,
      name: 'coach-role',
      description: "Change a coach's role (commissioner only)",
      options: [
        { type: 6, name: 'coach', description: 'Person to change', required: true },
        {
          type: 3,
          name: 'role',
          description: 'New role',
          required: true,
          choices: ROLE_CHOICES,
        },
      ],
    },
    {
      type: 1,
      name: 'role',
      description: 'Set the Discord role used for this dynasty (commissioner only)',
      options: [
        {
          type: 8,
          name: 'role',
          description: 'Discord role for this dynasty (empty shows the current role)',
          required: false,
        },
        {
          type: 5,
          name: 'clear',
          description: 'Remove the saved dynasty role',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'advance-timezone',
      description: 'Set the timezone used for advance times (commissioner only)',
      options: [
        {
          type: 3,
          name: 'timezone',
          description: 'IANA timezone, e.g. America/New_York or Europe/London',
          required: true,
          max_length: 64,
        },
      ],
    },
    {
      type: 1,
      name: 'bubble',
      description: 'Set or show the bubble teams (commissioner only)',
      options: [
        {
          type: 3,
          name: 'teams',
          description: 'Comma-separated team names, or clear (empty shows the current list)',
          required: false,
          max_length: 400,
        },
      ],
    },
    {
      type: 1,
      name: 'rankings',
      description: 'Publish up to 25 ranked teams, or show the current list',
      options: [
        {
          type: 3,
          name: 'teams',
          description: 'Ranked team names in order, or clear (empty shows the current list)',
          required: false,
          max_length: 1200,
        },
      ],
    },
    {
      type: 1,
      name: 'ready',
      description: 'Mark yourself ready or not ready for the next advance',
      options: [
        {
          type: 3,
          name: 'state',
          description: 'Ready or not ready (empty shows who is ready)',
          required: false,
          choices: [
            { name: 'Ready', value: 'ready' },
            { name: 'Not ready', value: 'not-ready' },
          ],
        },
      ],
    },
    {
      type: 1,
      name: 'rules',
      description: 'Set the quick rules shown on the panel (commissioner only)',
      options: [
        {
          type: 3,
          name: 'text',
          description: 'Quick rules text, or clear (empty shows the current text)',
          required: false,
          max_length: 1000,
        },
      ],
    },
    {
      type: 1,
      name: 'timezone',
      description: 'Set your timezone for the 9 PM advance reminder',
      options: [
        {
          type: 3,
          name: 'timezone',
          description: 'IANA timezone, e.g. America/New_York or Europe/London',
          required: false,
          max_length: 64,
        },
      ],
    },
    {
      type: 1,
      name: 'champion',
      description: 'Show the reigning champion, or set one (staff only)',
      options: [
        {
          type: 3,
          name: 'team',
          description: 'Champion team name or abbreviation (empty shows the champion)',
          required: false,
          max_length: 60,
        },
        {
          type: 4,
          name: 'season',
          description: 'Season number (default: current season)',
          required: false,
          min_value: 1,
          max_value: 100,
        },
        {
          type: 3,
          name: 'runner_up',
          description: 'Runner-up team name or abbreviation (optional)',
          required: false,
          max_length: 60,
        },
        {
          type: 3,
          name: 'record',
          description: 'Champion record, e.g. 14-1 (optional)',
          required: false,
          max_length: 20,
        },
        {
          type: 3,
          name: 'notes',
          description: 'Notes, e.g. championship game result (optional)',
          required: false,
          max_length: 300,
        },
      ],
    },
    {
      type: 1,
      name: 'coach-add',
      description: 'Add a coach by typed name (commissioner only)',
      options: [
        {
          type: 3,
          name: 'name',
          description: 'Coach name, e.g. Jordan Smith',
          required: true,
          max_length: 60,
        },
        {
          type: 3,
          name: 'role',
          description: 'Role to give them (default: coach)',
          required: false,
          choices: ROLE_CHOICES,
        },
        {
          type: 3,
          name: 'team',
          description: 'Team to give them (team name or abbreviation, optional)',
          required: false,
          max_length: 60,
        },
      ],
    },
    {
      type: 1,
      name: 'coach-remove',
      description: 'Remove a coach by typed name and free their team (commissioner only)',
      options: [
        {
          type: 3,
          name: 'name',
          description: 'Coach name as shown in /dynasty members',
          required: true,
          max_length: 60,
        },
      ],
    },
    {
      type: 1,
      name: 'connection',
      description: 'Show or change the link between this Discord server and Rise OS',
      options: [
        {
          type: 3,
          name: 'action',
          description: 'What to do (default: show)',
          required: false,
          choices: [
            { name: 'Show connection', value: 'show' },
            { name: 'Link this server to a league', value: 'link' },
            { name: 'Unlink this server', value: 'unlink' },
          ],
        },
        {
          type: 3,
          name: 'league',
          description: 'Staff: league name or slug to link this server to',
          required: false,
          max_length: 100,
        },
        {
          type: 5,
          name: 'confirm',
          description: 'Staff: confirm unlinking this server from the league',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'gotw',
      description: 'Show or pick the Game of the Week and post its card',
      options: [
        {
          type: 3,
          name: 'home',
          description: 'Home team name or abbreviation (empty shows the Game of the Week)',
          required: false,
          max_length: 60,
        },
        {
          type: 3,
          name: 'away',
          description: 'Away team name or abbreviation (needed with home)',
          required: false,
          max_length: 60,
        },
        {
          type: 4,
          name: 'week',
          description: 'Week for the matchup (default: current week)',
          required: false,
          min_value: 0,
          max_value: 60,
        },
        {
          type: 7,
          name: 'channel',
          description: 'Channel to post the card in (default: announcement channel)',
          required: false,
        },
      ],
    },
  ],
};

// /league — league tools: schedule, scores, standings, roster players, audit
// log, backups, league history, coach careers, audits, offseason progression
// and public panels. Handlers live in src/lib/discord/commands/league.ts.
// Option types: 1 = SUB_COMMAND, 3 = STRING, 4 = INTEGER, 6 = USER
export const LEAGUE_COMMAND = {
  name: 'league',
  description: 'League tools: schedule, scores, standings, roster, history and panels',
  options: [
    {
      type: 1,
      name: 'audit-log',
      description: 'Review recent recorded changes for this dynasty (staff only)',
      options: [
        {
          type: 4,
          name: 'limit',
          description: 'How many changes to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'backup-create',
      description: 'Create a timestamped backup of all dynasty data (staff only)',
      options: [
        {
          type: 3,
          name: 'label',
          description: 'Short label for the backup (optional)',
          required: false,
          max_length: 80,
        },
      ],
    },
    {
      type: 1,
      name: 'backup-list',
      description: 'List recent dynasty backups (staff only)',
      options: [
        {
          type: 4,
          name: 'limit',
          description: 'How many backups to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'champion',
      description: 'Record the season champion and championship details (staff only)',
      options: [
        {
          type: 3,
          name: 'team',
          description: 'Champion team name or abbreviation',
          required: true,
        },
        {
          type: 4,
          name: 'season',
          description: 'Season number (default: the current season)',
          required: false,
          min_value: 1,
          max_value: 100,
        },
        {
          type: 3,
          name: 'runner_up',
          description: 'Runner-up team name or abbreviation (optional)',
          required: false,
          max_length: 60,
        },
        {
          type: 3,
          name: 'record',
          description: 'Champion record, e.g. 14-1 (optional)',
          required: false,
          max_length: 20,
        },
        {
          type: 3,
          name: 'notes',
          description: 'Notes, e.g. the championship game result (optional)',
          required: false,
          max_length: 300,
        },
      ],
    },
    {
      type: 1,
      name: 'history-record',
      description: 'Add a historical champion, conference winner, division, award or note (staff only)',
      options: [
        {
          type: 3,
          name: 'kind',
          description: 'What kind of record this is',
          required: true,
          choices: [
            { name: 'Champion', value: 'champion' },
            { name: 'Conference winner', value: 'conference' },
            { name: 'Division winner', value: 'division' },
            { name: 'Award', value: 'award' },
            { name: 'Other', value: 'other' },
          ],
        },
        {
          type: 3,
          name: 'team',
          description: 'Team name or abbreviation',
          required: true,
        },
        {
          type: 3,
          name: 'label',
          description: 'Conference, division or award name, e.g. SEC or Heisman (optional)',
          required: false,
          max_length: 80,
        },
        {
          type: 4,
          name: 'season',
          description: 'Season number (default: the current season)',
          required: false,
          min_value: 1,
          max_value: 100,
        },
        {
          type: 3,
          name: 'notes',
          description: 'Notes (optional)',
          required: false,
          max_length: 300,
        },
      ],
    },
    {
      type: 1,
      name: 'coach-career',
      description: 'Staff: add or update a coach career tenure with record and titles',
      options: [
        { type: 6, name: 'coach', description: 'Registered coach', required: true },
        {
          type: 3,
          name: 'team',
          description: 'Team for this tenure (team name, abbreviation or typed name)',
          required: true,
          max_length: 60,
        },
        {
          type: 3,
          name: 'seasons',
          description: 'Seasons, e.g. 2024-2027 (optional)',
          required: false,
          max_length: 60,
        },
        {
          type: 4,
          name: 'wins',
          description: 'Wins in this tenure (optional)',
          required: false,
          min_value: 0,
          max_value: 1000,
        },
        {
          type: 4,
          name: 'losses',
          description: 'Losses in this tenure (optional)',
          required: false,
          min_value: 0,
          max_value: 1000,
        },
        {
          type: 4,
          name: 'titles',
          description: 'Titles won in this tenure (optional)',
          required: false,
          min_value: 0,
          max_value: 100,
        },
        {
          type: 3,
          name: 'notes',
          description: 'Notes (optional)',
          required: false,
          max_length: 300,
        },
      ],
    },
    {
      type: 1,
      name: 'coach-legacy',
      description: 'Staff: rank registered coaches using recorded careers',
      options: [
        {
          type: 4,
          name: 'limit',
          description: 'How many coaches to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'coach-panel',
      description: 'Create or refresh the public coach profile panel (staff only)',
    },
    {
      type: 1,
      name: 'history-panel',
      description: 'Create or refresh the public league history panel (staff only)',
    },
    {
      type: 1,
      name: 'offseason-review',
      description: 'Staff: preview roster progression and signed recruits',
      options: [
        {
          type: 3,
          name: 'team',
          description: 'Only this team (optional)',
          required: false,
          max_length: 60,
        },
        {
          type: 4,
          name: 'limit',
          description: 'Players to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'offseason-advance',
      description: 'Staff: apply player progression after the season closes',
      options: [
        {
          type: 3,
          name: 'team',
          description: 'Only this team (default: whole league)',
          required: false,
          max_length: 60,
        },
      ],
    },
    {
      type: 1,
      name: 'panel',
      description: 'Create or refresh the public competition panel (staff only)',
    },
    {
      type: 1,
      name: 'player-history-audit',
      description: 'Staff: check draft, Heisman, award and history records',
      options: [
        {
          type: 4,
          name: 'limit',
          description: 'Awards to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'rankings',
      description: 'Publish the official Top 25 (CFB) or league rankings (staff only)',
      options: [
        {
          type: 4,
          name: 'limit',
          description: 'Teams to show (default 25, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'recruit-prospect',
      description: 'Staff: add or update a recruiting prospect for a team',
      options: [
        {
          type: 3,
          name: 'team',
          description: 'Team the prospect belongs to',
          required: true,
          max_length: 60,
        },
        {
          type: 3,
          name: 'name',
          description: 'Prospect name',
          required: true,
          max_length: 60,
        },
        {
          type: 3,
          name: 'position',
          description: 'Position, e.g. QB',
          required: true,
          max_length: 8,
        },
        {
          type: 4,
          name: 'stars',
          description: 'Stars 1-5 (optional)',
          required: false,
          min_value: 1,
          max_value: 5,
        },
        {
          type: 3,
          name: 'status',
          description: 'Recruiting status (optional)',
          required: false,
          choices: [
            { name: 'Target', value: 'target' },
            { name: 'Offered', value: 'offered' },
            { name: 'Committed', value: 'committed' },
            { name: 'Signed', value: 'signed' },
            { name: 'Dropped', value: 'dropped' },
          ],
        },
        {
          type: 4,
          name: 'priority',
          description: 'Board priority 1-5 (optional)',
          required: false,
          min_value: 1,
          max_value: 5,
        },
        {
          type: 3,
          name: 'class',
          description: 'Recruit class, e.g. 2028 (optional)',
          required: false,
          max_length: 12,
        },
        {
          type: 3,
          name: 'hometown',
          description: 'Hometown (optional)',
          required: false,
          max_length: 60,
        },
        {
          type: 3,
          name: 'state',
          description: 'State (optional)',
          required: false,
          max_length: 60,
        },
        {
          type: 3,
          name: 'height',
          description: 'Height, e.g. 6\'2" (optional)',
          required: false,
          max_length: 12,
        },
        {
          type: 4,
          name: 'weight',
          description: 'Weight in pounds (optional)',
          required: false,
          min_value: 100,
          max_value: 500,
        },
        {
          type: 3,
          name: 'notes',
          description: 'Notes (optional)',
          required: false,
          max_length: 1000,
        },
      ],
    },
    {
      type: 1,
      name: 'report',
      description: 'Submit a game score for manager approval',
      options: [
        {
          type: 3,
          name: 'home',
          description: 'Home team name or abbreviation',
          required: false,
          max_length: 60,
        },
        {
          type: 3,
          name: 'away',
          description: 'Away team name or abbreviation',
          required: false,
          max_length: 60,
        },
        {
          type: 4,
          name: 'home_score',
          description: 'Home final score',
          required: false,
          min_value: 0,
          max_value: 500,
        },
        {
          type: 4,
          name: 'away_score',
          description: 'Away final score',
          required: false,
          min_value: 0,
          max_value: 500,
        },
        {
          type: 4,
          name: 'week',
          description: 'Week (default: current week)',
          required: false,
          min_value: 0,
          max_value: 30,
        },
        {
          type: 3,
          name: 'notes',
          description: 'Notes for the reviewer (optional)',
          required: false,
          max_length: 300,
        },
        {
          type: 3,
          name: 'report',
          description: 'Staff: report number to approve or reject, e.g. R-001',
          required: false,
          max_length: 12,
        },
        {
          type: 3,
          name: 'decision',
          description: 'Staff: approve (default) or reject',
          required: false,
          choices: [
            { name: 'Approve', value: 'approve' },
            { name: 'Reject', value: 'reject' },
          ],
        },
      ],
    },
    {
      type: 1,
      name: 'result',
      description: 'Record or correct a final game score (staff only)',
      options: [
        {
          type: 3,
          name: 'home',
          description: 'Home team name or abbreviation',
          required: true,
          max_length: 60,
        },
        {
          type: 3,
          name: 'away',
          description: 'Away team name or abbreviation',
          required: true,
          max_length: 60,
        },
        {
          type: 4,
          name: 'home_score',
          description: 'Home final score',
          required: true,
          min_value: 0,
          max_value: 500,
        },
        {
          type: 4,
          name: 'away_score',
          description: 'Away final score',
          required: true,
          min_value: 0,
          max_value: 500,
        },
        {
          type: 4,
          name: 'week',
          description: 'Week (default: current week)',
          required: false,
          min_value: 0,
          max_value: 30,
        },
      ],
    },
    {
      type: 1,
      name: 'roster-audit',
      description: 'Staff: check roster and recruiting records for data problems',
      options: [
        {
          type: 3,
          name: 'team',
          description: 'Only this team (optional)',
          required: false,
          max_length: 60,
        },
        {
          type: 4,
          name: 'limit',
          description: 'Teams with gaps to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'roster-player',
      description: 'Add/update players on your team; commissioners can edit any team',
      options: [
        { type: 3, name: 'name', description: 'Player name', required: true, max_length: 60 },
        {
          type: 3,
          name: 'team',
          description: 'Team name or abbreviation (default: your team)',
          required: false,
          max_length: 60,
        },
        { type: 3, name: 'position', description: 'Position, e.g. QB', required: false, max_length: 8 },
        {
          type: 3,
          name: 'class_year',
          description: 'Class year, e.g. Freshman, R-So',
          required: false,
          max_length: 16,
        },
        {
          type: 4,
          name: 'ovr',
          description: 'Overall 40-99',
          required: false,
          min_value: 40,
          max_value: 99,
        },
        {
          type: 4,
          name: 'jersey',
          description: 'Jersey number 0-99',
          required: false,
          min_value: 0,
          max_value: 99,
        },
        { type: 3, name: 'height', description: 'Height, e.g. 6\'2"', required: false, max_length: 12 },
        {
          type: 4,
          name: 'weight',
          description: 'Weight in pounds (100-500)',
          required: false,
          min_value: 100,
          max_value: 500,
        },
        { type: 3, name: 'hometown', description: 'Hometown', required: false, max_length: 60 },
        {
          type: 3,
          name: 'dev_trait',
          description: 'Development trait (optional)',
          required: false,
          choices: [
            { name: 'Elite', value: 'elite' },
            { name: 'Star', value: 'star' },
            { name: 'Impact', value: 'impact' },
            { name: 'Normal', value: 'normal' },
            { name: 'X-Factor', value: 'x-factor' },
          ],
        },
      ],
    },
    {
      type: 1,
      name: 'schedule',
      description: 'View the current season schedule and completion',
      options: [
        {
          type: 3,
          name: 'team',
          description: "Only this team's games",
          required: false,
          max_length: 60,
        },
        {
          type: 4,
          name: 'week',
          description: 'Show one week in detail (0-60)',
          required: false,
          min_value: 0,
          max_value: 60,
        },
      ],
    },
    {
      type: 1,
      name: 'schedule-add',
      description: 'Add a game to the current season schedule',
      options: [
        {
          type: 3,
          name: 'home',
          description: 'Home team name or abbreviation',
          required: true,
          max_length: 60,
        },
        {
          type: 3,
          name: 'away',
          description: 'Away team name or abbreviation',
          required: true,
          max_length: 60,
        },
        {
          type: 4,
          name: 'week',
          description: 'Week (default: current week)',
          required: false,
          min_value: 0,
          max_value: 30,
        },
      ],
    },
    {
      type: 1,
      name: 'schedule-generate',
      description: 'Generate a balanced no-rematch round-robin schedule',
      options: [
        {
          type: 4,
          name: 'start_week',
          description: 'First week (default: Week 0 or 1)',
          required: false,
          min_value: 0,
          max_value: 30,
        },
        {
          type: 4,
          name: 'weeks',
          description: 'Weeks to spread the rounds across (default: the minimum)',
          required: false,
          min_value: 1,
          max_value: 30,
        },
      ],
    },
    {
      type: 1,
      name: 'season-audit',
      description: 'Check the current season schedule and results for problems',
      options: [
        {
          type: 4,
          name: 'limit',
          description: 'Rows to show per list (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'season-status',
      description: 'Review season phase, schedule completion, and readiness',
    },
    {
      type: 1,
      name: 'standings',
      description: 'Calculate standings from recorded final scores',
      options: [
        {
          type: 4,
          name: 'limit',
          description: 'Teams to show (default 25, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
  ],
};

// /league-admin — league administration: team conferences, the playoff
// bracket and field, playoff results, and season close/start. Handlers live in
// src/lib/discord/commands/league.ts.
// Option types: 1 = SUB_COMMAND, 3 = STRING, 4 = INTEGER, 5 = BOOLEAN
export const LEAGUE_ADMIN_COMMAND = {
  name: 'league-admin',
  description: 'League administration: conferences and the playoff bracket',
  options: [
    {
      type: 1,
      name: 'conference-set',
      description: 'Assign a registered team to a conference',
      options: [
        {
          type: 3,
          name: 'team',
          description: 'Registered team name or abbreviation',
          required: true,
          max_length: 60,
        },
        {
          type: 3,
          name: 'conference',
          description: 'Conference name, or "clear" to remove it',
          required: true,
          max_length: 60,
        },
      ],
    },
    {
      type: 1,
      name: 'playoff-bracket',
      description: 'View the current season playoff bracket',
    },
    {
      type: 1,
      name: 'playoff-qualify',
      description: 'Select the playoff teams from conference champions and standings',
      options: [
        {
          type: 3,
          name: 'teams',
          description: 'Team names in seed order, comma-separated (optional)',
          required: false,
          max_length: 1200,
        },
      ],
    },
    {
      type: 1,
      name: 'playoff-setup',
      description: 'Create or reset the current season playoff bracket',
      options: [
        {
          type: 5,
          name: 'reset',
          description: "Reset to round 1 and clear this season's playoff games",
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'playoff-result',
      description: 'Record a playoff result; the winner advances automatically',
      options: [
        {
          type: 3,
          name: 'home',
          description: 'Home team name or abbreviation',
          required: true,
          max_length: 60,
        },
        {
          type: 3,
          name: 'away',
          description: 'Away team name or abbreviation',
          required: true,
          max_length: 60,
        },
        {
          type: 4,
          name: 'home_score',
          description: 'Home final score',
          required: true,
          min_value: 0,
          max_value: 500,
        },
        {
          type: 4,
          name: 'away_score',
          description: 'Away final score',
          required: true,
          min_value: 0,
          max_value: 500,
        },
      ],
    },
    {
      type: 1,
      name: 'season-close',
      description: 'Close a completed season after all games and data are checked',
      options: [
        {
          type: 5,
          name: 'force',
          description: 'Close even if some games have no final score',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'season-start',
      description: 'Start the next season after the prior season has closed',
      options: [
        {
          type: 4,
          name: 'weeks',
          description: "Regular-season length in weeks (default: the game title's own)",
          required: false,
          min_value: 1,
          max_value: 40,
        },
      ],
    },
  ],
};

// /import-screenshot — read one screenshot and import a week of results or the
// rankings. Handler lives in src/lib/discord/commands/import-screenshot.ts.
// Option types: 1 = SUB_COMMAND, 3 = STRING, 4 = INTEGER, 5 = BOOLEAN, 11 = ATTACHMENT
export const IMPORT_SCREENSHOT_COMMAND = {
  name: 'import-screenshot',
  description: 'Read a screenshot and import rankings or a week of results',
  options: [
    {
      type: 11,
      name: 'picture',
      description: 'Screenshot of the rankings screen or the week results',
      required: false,
    },
    {
      type: 3,
      name: 'kind',
      description: 'What the picture shows (default: week)',
      required: false,
      choices: [
        { name: 'Week results', value: 'week' },
        { name: 'Rankings', value: 'rankings' },
      ],
    },
    {
      type: 4,
      name: 'week',
      description: 'Week to record results for (week kind only; default: this week)',
      required: false,
      min_value: 0,
      max_value: 30,
    },
    {
      type: 5,
      name: 'confirm',
      description: 'Save what the preview showed — without it, nothing is saved',
      required: false,
    },
    {
      type: 3,
      name: 'token',
      description: "Token a preview gave you — saves exactly what it showed",
      required: false,
    },
  ],
};

// /teams — the team list and who holds each one. Handlers live in
// src/lib/discord/commands/dynasty-teams.ts.
export const TEAMS_COMMAND = {
  name: 'teams',
  description: "Set up this dynasty's teams and assign coaches to them",
  options: [
    {
      type: 1,
      name: 'setup',
      description: 'Add teams by name, or create the team selection panel',
      options: [
        {
          type: 3,
          name: 'names',
          description: 'Comma-separated names, e.g. Alabama, Georgia, Oregon',
          required: false,
        },
        {
          type: 3,
          name: 'conference',
          description: 'Conference to put them in (optional)',
          required: false,
        },
        {
          type: 3,
          name: 'division',
          description: 'Division to put them in (optional)',
          required: false,
        },
        {
          type: 7,
          name: 'channel',
          description: 'Channel for the team selection panel (default: this channel)',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'sync',
      description:
        "Pull the team list from this league's Rise OS franchises (commissioner only)",
    },
    {
      type: 1,
      name: 'list',
      description: 'Every team and the coach who holds it',
    },
    {
      type: 1,
      name: 'info',
      description: 'One team: its record, titles and roster from Rise OS',
      options: [
        {
          type: 3,
          name: 'team',
          description: 'Team name or abbreviation',
          required: true,
        },
        {
          type: 4,
          name: 'limit',
          description: 'How many roster players to list (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'assign',
      description: 'Put a coach on a team (commissioner only)',
      options: [
        { type: 6, name: 'coach', description: 'Coach to assign', required: true },
        {
          type: 3,
          name: 'team',
          description: 'Team name or abbreviation',
          required: true,
        },
      ],
    },
    {
      type: 1,
      name: 'transfer',
      description: "Move a coach to a different team (commissioner only)",
      options: [
        { type: 6, name: 'coach', description: 'Coach to move', required: true },
        { type: 3, name: 'team', description: 'Team to move them to', required: true },
      ],
    },
    {
      type: 1,
      name: 'emoji',
      description: 'Set the emoji shown beside a team (commissioner only)',
      options: [
        { type: 3, name: 'team', description: 'Team name or abbreviation', required: true },
        { type: 3, name: 'emoji', description: 'Emoji or custom emoji', required: true },
      ],
    },
    {
      type: 1,
      name: 'emoji-sync',
      description: 'Match team emojis by name from this server',
      options: [
        {
          type: 5,
          name: 'overwrite',
          description: 'Replace emojis already set (default: keep them)',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'history',
      description: 'View recent team claim, release, and repair events',
      options: [
        {
          type: 4,
          name: 'limit',
          description: 'Events to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'refresh',
      description: 'Refresh the existing team selection panel',
    },
    {
      type: 1,
      name: 'repair',
      description: 'Preview or repair inconsistent team claims',
      options: [
        {
          type: 5,
          name: 'apply',
          description: 'Save the fixes (default: preview only)',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'diagnostics',
      description: 'Inspect team claims and team panel references',
    },
  ],
};

// /season — the week and season state machine. Handlers live in
// src/lib/discord/commands/season.ts. `start` opens the preseason (and can set
// how long the regular season runs); `status` is the read-only view.
// `playoffs` names the field by hand; `bowls` names the bowl games on a
// post-season week, which the app's fixtures don't carry.
// Option types: 1 = SUB_COMMAND, 3 = STRING, 4 = INTEGER, 11 = ATTACHMENT
export const SEASON_COMMAND = {
  name: 'season',
  description: "Open the season and see where the dynasty is in it",
  options: [
    {
      type: 1,
      name: 'start',
      description: 'Open the preseason for this season (commissioner only)',
      options: [
        {
          type: 4,
          name: 'weeks',
          description:
            "Regular-season length in weeks (default: the game title's own)",
          required: false,
          min_value: 1,
          max_value: 40,
        },
      ],
    },
    {
      type: 1,
      name: 'status',
      description: 'Current season, phase and week, and what /advance does next',
    },
    {
      type: 1,
      name: 'bowls',
      description: 'Name the bowl games for a post-season week (commissioner only)',
      options: [
        {
          type: 4,
          name: 'week',
          description:
            'Calendar week the names belong to, e.g. 16 — `/season status` lists them',
          required: true,
          min_value: 0,
          max_value: 60,
        },
        {
          type: 3,
          name: 'games',
          // Discord caps an option description at 100 characters, and over
          // that the whole /season write is refused (50035, "Invalid Form
          // Body") — the command then never appears. Keep this short.
          description:
            '"Team = Bowl", e.g. "Memphis = Citrus Bowl"; "auto" fills, "clear" empties, empty lists them',
          required: false,
        },
        {
          type: 11,
          name: 'picture',
          description:
            "Screenshot of the game's bowl screen — the bowl names are read off it instead",
          required: false,
        },
        {
          type: 5,
          name: 'confirm',
          description: 'Save the names the preview showed — without it, nothing is saved',
          required: false,
        },
        {
          type: 3,
          name: 'token',
          description: 'Token a preview gave you — saves exactly what it showed, no second read',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'playoffs',
      description: 'Name the post-season field by hand, in seed order (commissioner only)',
      options: [
        {
          type: 3,
          name: 'teams',
          description:
            'Seed order, e.g. "Miami, Oklahoma, LSU, …" — or "clear" to seed from the standings',
          required: true,
        },
      ],
    },
  ],
};

// /week — this week's matchups from the league's Rise OS fixtures. Handlers
// live in src/lib/discord/commands/week.ts. `show` is a lookup, `post` is the
// same card said in the channel; `scores` and `schedule` read a picture of the
// game's own screens and write what's missing.
// Option types: 1 = SUB_COMMAND, 4 = INTEGER, 5 = BOOLEAN, 11 = ATTACHMENT
export const WEEK_COMMAND = {
  name: 'week',
  description: "This week's matchups from the league's Rise OS schedule",
  options: [
    {
      type: 1,
      name: 'show',
      description: "This week's matchups and what's still unplayed",
    },
    {
      type: 1,
      name: 'post',
      description: "Post this week's matchups in the channel (commissioner only)",
    },
    {
      type: 1,
      name: 'scores',
      description: "Record a week's results from a picture (commissioner only)",
      options: [
        {
          type: 11,
          name: 'picture',
          description: "Screenshot of the week's results — or the token a preview gave you",
          required: false,
        },
        {
          type: 4,
          name: 'week',
          description:
            'Week to record results for — a past week or a bowl week; defaults to the week being played',
          required: false,
          min_value: 0,
          max_value: 30,
        },
        {
          type: 5,
          name: 'confirm',
          description: 'Write the results the preview showed — without it, nothing is saved',
          required: false,
        },
        {
          type: 3,
          name: 'token',
          description: 'Token a preview gave you — saves exactly what it showed, no second read',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'schedule',
      description: 'Add fixtures from a picture of the schedule (commissioner only)',
      options: [
        {
          type: 11,
          name: 'picture',
          description: 'Screenshot of the schedule, with the week numbers showing — or its token',
          required: false,
        },
        {
          type: 5,
          name: 'confirm',
          description: 'Add the fixtures the preview showed — without it, nothing is written',
          required: false,
        },
        {
          type: 3,
          name: 'token',
          description: 'Token a preview gave you — saves exactly what it showed, no second read',
          required: false,
        },
      ],
    },
  ],
};

// /advance — one week (or several) of the dynasty's calendar. Handlers live in
// src/lib/discord/commands/season.ts. It answers publicly: a week turning over
// is league-wide news.
// Option types: 4 = INTEGER, 5 = BOOLEAN
export const ADVANCE_COMMAND = {
  name: 'advance',
  description: "Advance the dynasty's week (commissioner only)",
  options: [
    {
      type: 4,
      name: 'weeks',
      description: 'How many weeks to advance (default 1)',
      required: false,
      min_value: 1,
      max_value: 20,
    },
    {
      type: 5,
      name: 'force',
      description: 'Advance even though this week still has unplayed games',
      required: false,
    },
    {
      type: 5,
      name: 'confirm',
      description:
        'Seed the playoff bracket from the standings even if the season sample is short',
      required: false,
    },
  ],
};

// /commissioner-center — the commissioner's dashboard for this dynasty:
// state, blockers and the next command to run.
export const COMMISSIONER_CENTER_COMMAND = {
  name: 'commissioner-center',
  description: "Commissioner tools for this dynasty: state, blockers and what to do next",
};

// /advance-audit — review recent week advances (rise_os.dynasty_advances).
// Option types: 4 = INTEGER
export const ADVANCE_AUDIT_COMMAND = {
  name: 'advance-audit',
  description: 'Review recent week advances: who moved the dynasty, from where, and what stopped it',
  options: [
    {
      type: 4,
      name: 'limit',
      description: 'How many advances to show (default 5, max 20)',
      required: false,
      min_value: 1,
      max_value: 20,
    },
  ],
};

// /motion — SportsBoss league governance: motions (rule-change proposals),
// votes, quorum and thresholds. Handlers live in src/lib/discord/commands/motion.ts.
// Option types: 1 = SUB_COMMAND, 3 = STRING
const MOTION_CATEGORY_CHOICES = [
  { name: 'Bylaws & amendments', value: 'bylaws' },
  { name: 'Competition rules', value: 'competition' },
  { name: 'Roster & cap rules', value: 'roster' },
  { name: 'Draft, recruiting & transfers', value: 'draft' },
  { name: 'Code of conduct', value: 'conduct' },
  { name: 'Discipline & appeals', value: 'discipline' },
  { name: 'Other', value: 'other' },
];

const MOTION_THRESHOLD_CHOICES = [
  { name: 'Simple majority', value: 'simple_majority' },
  { name: 'Two thirds', value: 'two_thirds' },
  { name: 'Unanimous', value: 'unanimous' },
];

export const MOTION_COMMAND = {
  name: 'motion',
  description: 'SportsBoss governance: put rule changes to a vote',
  options: [
    {
      type: 1,
      name: 'list',
      description: 'Every motion with its live vote count',
    },
    {
      type: 1,
      name: 'open',
      description: 'Open a rule-change motion for votes (commissioner or governor)',
      options: [
        {
          type: 3,
          name: 'title',
          description: 'Short name, e.g. Adopt a two-thirds rule for roster changes',
          required: true,
        },
        {
          type: 3,
          name: 'body',
          description: 'What changes, and from when',
          required: true,
        },
        {
          type: 3,
          name: 'category',
          description: 'Which part of the rulebook it changes (default: other)',
          required: false,
          choices: MOTION_CATEGORY_CHOICES,
        },
        {
          type: 3,
          name: 'threshold',
          description: 'Votes needed to pass (default: simple majority)',
          required: false,
          choices: MOTION_THRESHOLD_CHOICES,
        },
      ],
    },
    {
      type: 1,
      name: 'vote',
      description: 'Vote on an open motion (active coaches only)',
      options: [
        {
          type: 3,
          name: 'motion',
          description: 'Motion number, e.g. M-001',
          required: true,
        },
        {
          type: 3,
          name: 'choice',
          description: 'yes, no or abstain',
          required: true,
          choices: [
            { name: 'Yes', value: 'yes' },
            { name: 'No', value: 'no' },
            { name: 'Abstain', value: 'abstain' },
          ],
        },
      ],
    },
    {
      type: 1,
      name: 'close',
      description: 'Count the votes and close a motion, or withdraw it (commissioner)',
      options: [
        {
          type: 3,
          name: 'motion',
          description: 'Motion number, e.g. M-001',
          required: true,
        },
        {
          type: 3,
          name: 'action',
          description: 'close (default) or withdraw',
          required: false,
          choices: [
            { name: 'Close and count', value: 'close' },
            { name: 'Withdraw', value: 'withdraw' },
          ],
        },
      ],
    },
  ],
};

// /scout — CFB 27 scouting board. Handlers live in
// src/lib/discord/commands/scout.ts and call the same scouting-data module as
// the app, so app and Discord share one board.
// Option types: 1 = SUB_COMMAND, 3 = STRING, 4 = INTEGER
const SCOUT_STATUS_CHOICES = [
  { name: 'Target', value: 'target' },
  { name: 'Offered', value: 'offered' },
  { name: 'Committed', value: 'committed' },
  { name: 'Signed', value: 'signed' },
  { name: 'Dropped', value: 'dropped' },
];

export const SCOUT_COMMAND = {
  name: 'scout',
  description: 'CFB 27 recruiting board: list, add, update or remove prospects',
  options: [
    {
      type: 1,
      name: 'list',
      description: 'Show the scouting board',
      options: [
        {
          type: 3,
          name: 'status',
          description: 'Only this recruiting status',
          required: false,
          choices: SCOUT_STATUS_CHOICES,
        },
        {
          type: 3,
          name: 'position',
          description: 'Only this position, e.g. QB',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'add',
      description: 'Add a prospect to the scouting board',
      options: [
        { type: 3, name: 'name', description: 'Prospect name', required: true },
        { type: 3, name: 'position', description: 'Position, e.g. QB, WR, EDGE', required: true },
        {
          type: 4,
          name: 'stars',
          description: 'Star rating 1-5',
          required: false,
          min_value: 1,
          max_value: 5,
        },
        { type: 3, name: 'height', description: 'Height, e.g. 6\'2"', required: false, max_length: 12 },
        {
          type: 4,
          name: 'weight',
          description: 'Weight in pounds',
          required: false,
          min_value: 100,
          max_value: 500,
        },
        { type: 3, name: 'class', description: 'Recruit class, e.g. 2028', required: false },
        { type: 3, name: 'hometown', description: 'Hometown', required: false },
        { type: 3, name: 'state', description: 'State', required: false },
        {
          type: 4,
          name: 'priority',
          description: 'Board priority 1 (top) to 5',
          required: false,
          min_value: 1,
          max_value: 5,
        },
        {
          type: 3,
          name: 'status',
          description: 'Recruiting status (default: target)',
          required: false,
          choices: SCOUT_STATUS_CHOICES,
        },
        {
          type: 3,
          name: 'notes',
          description: 'Scouting notes',
          required: false,
          max_length: 1000,
        },
      ],
    },
    {
      type: 1,
      name: 'update',
      description: 'Change a prospect status, stars, priority or notes',
      options: [
        { type: 3, name: 'name', description: 'Prospect name', required: true },
        {
          type: 3,
          name: 'position',
          description: 'Position, if two prospects share the name',
          required: false,
        },
        {
          type: 3,
          name: 'status',
          description: 'New recruiting status',
          required: false,
          choices: SCOUT_STATUS_CHOICES,
        },
        {
          type: 4,
          name: 'stars',
          description: 'New star rating 1-5',
          required: false,
          min_value: 1,
          max_value: 5,
        },
        {
          type: 4,
          name: 'priority',
          description: 'New board priority 1 (top) to 5',
          required: false,
          min_value: 1,
          max_value: 5,
        },
        {
          type: 3,
          name: 'notes',
          description: 'New scouting notes',
          required: false,
          max_length: 1000,
        },
        { type: 3, name: 'class', description: 'New recruit class', required: false },
        { type: 3, name: 'hometown', description: 'New hometown', required: false },
        { type: 3, name: 'state', description: 'New state', required: false },
        { type: 3, name: 'height', description: 'New height, e.g. 6\'2"', required: false, max_length: 12 },
        {
          type: 4,
          name: 'weight',
          description: 'New weight in pounds',
          required: false,
          min_value: 100,
          max_value: 500,
        },
      ],
    },
    {
      type: 1,
      name: 'remove',
      description: 'Remove a prospect from the scouting board',
      options: [
        { type: 3, name: 'name', description: 'Prospect name', required: true },
        {
          type: 3,
          name: 'position',
          description: 'Position, if two prospects share the name',
          required: false,
        },
      ],
    },
  ],
};

// /draft — SportsBoss drafts. Handlers live in src/lib/discord/commands/draft.ts
// and use the same draft-data module as the app page.
// Option types: 1 = SUB_COMMAND, 3 = STRING, 4 = INTEGER
const DRAFT_COMMAND = {
  name: 'draft',
  description: 'SportsBoss draft: board, picks, create, undo and reset',
  options: [
    { type: 1, name: 'list', description: 'Drafts in this league, with the team on the clock' },
    {
      type: 1,
      name: 'board',
      description: 'Picks in a draft',
      options: [
        {
          type: 3,
          name: 'draft',
          description: 'Draft name (default: the open draft)',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'create',
      description: 'Create a draft from the dynasty teams (governor only)',
      options: [
        {
          type: 3,
          name: 'name',
          description: 'Draft name, e.g. 2027 Rookie Draft',
          required: true,
        },
        {
          type: 4,
          name: 'rounds',
          description: 'Number of rounds (default: the game title draft length)',
          required: false,
          min_value: 1,
          max_value: 20,
        },
      ],
    },
    {
      type: 1,
      name: 'pick',
      description: 'Record a pick for the team on the clock',
      options: [
        { type: 3, name: 'player', description: 'Player name', required: true },
        { type: 3, name: 'position', description: 'Position, e.g. QB', required: false },
        {
          type: 3,
          name: 'draft',
          description: 'Draft name (default: the open draft)',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'undo',
      description: 'Undo the last pick (governor only)',
      options: [
        {
          type: 3,
          name: 'draft',
          description: 'Draft name (default: the open draft)',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'reset',
      description: 'Clear every pick and reopen a draft (governor only)',
      options: [
        {
          type: 3,
          name: 'draft',
          description: 'Draft name (default: the open draft)',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'delete',
      description: 'Delete a draft and its picks (governor only)',
      options: [
        {
          type: 3,
          name: 'draft',
          description: 'Draft name (default: the open draft)',
          required: false,
        },
      ],
    },
  ],
};

// /coach — coaching staff and coach profiles. Handlers live in
// src/lib/discord/commands/coach.ts and share the coaching module with the app.
// Option types: 1 = SUB_COMMAND, 3 = STRING
const COACH_COMMAND = {
  name: 'coach',
  description: 'Coaching staff: list coaches and teams, or set your profile',
  options: [
    { type: 1, name: 'list', description: 'Coaches, their teams and profiles' },
    {
      type: 1,
      name: 'profile',
      description: 'Set your offense and defense scheme and notes',
      options: [
        {
          type: 6,
          name: 'coach',
          description: 'Another coach to edit (governor only; default: yourself)',
          required: false,
        },
        { type: 3, name: 'offense', description: 'Offense scheme, e.g. Air Raid', required: false },
        { type: 3, name: 'defense', description: 'Defense scheme, e.g. 4-3', required: false },
        {
          type: 3,
          name: 'notes',
          description: 'Coaching notes',
          required: false,
          max_length: 1000,
        },
      ],
    },
    {
      type: 1,
      name: 'assign',
      description: 'Put a coach on a team, move them, or release them (governor only)',
      options: [
        { type: 6, name: 'coach', description: 'Coach to move', required: true },
        {
          type: 3,
          name: 'team',
          description: 'Team name or abbreviation, or "none" to release them',
          required: true,
        },
      ],
    },
  ],
};

// /standings — team records for a team-sport league. The handler in
// src/lib/discord/commands/standings.ts branches on the league's sport: racing
// leagues keep driver standings, team sports show franchise records.
// Option types: 4 = INTEGER
export const STANDINGS_COMMAND = {
  name: 'standings',
  description: 'Team standings: every franchise with its record, best first',
  options: [
    {
      type: 4,
      name: 'limit',
      description: 'How many teams to show (default 15, max 25)',
      required: false,
      min_value: 1,
      max_value: 25,
    },
  ],
};

// /development — SportsBoss player development (CFB/Madden rosters). Handlers
// live in src/lib/discord/commands/development.ts.
// Option types: 1 = SUB_COMMAND, 3 = STRING, 4 = INTEGER
const DEVELOPMENT_COMMAND = {
  name: 'development',
  description: 'Player development: set overall, potential and focus, review growth, apply it',
  options: [
    {
      type: 1,
      name: 'set',
      description: "Set a roster player's overall, potential and focus",
      options: [
        { type: 3, name: 'player', description: 'Player name', required: true },
        {
          type: 3,
          name: 'team',
          description: 'Team name or abbreviation, if two players share the name',
          required: false,
        },
        {
          type: 4,
          name: 'overall',
          description: 'Current overall (40-99)',
          required: false,
          min_value: 40,
          max_value: 99,
        },
        {
          type: 4,
          name: 'potential',
          description: 'Potential ceiling (40-99)',
          required: false,
          min_value: 40,
          max_value: 99,
        },
        {
          type: 3,
          name: 'focus',
          description: 'Development focus, e.g. Deep threat (use clear to remove)',
          required: false,
          max_length: 60,
        },
      ],
    },
    {
      type: 1,
      name: 'review',
      description: "Preview this season's player growth from overall to projected",
      options: [
        { type: 3, name: 'team', description: 'Only this team', required: false },
        {
          type: 4,
          name: 'limit',
          description: 'How many players to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'apply',
      description: 'Apply the reviewed growth after the season (commissioner only)',
      options: [
        {
          type: 3,
          name: 'team',
          description: 'Only this team (default: whole league)',
          required: false,
        },
      ],
    },
  ],
};

// /dispute — SportsBoss league dispute queue. Handlers live in
// src/lib/discord/commands/dispute.ts.
// Option types: 1 = SUB_COMMAND, 3 = STRING, 4 = INTEGER, 6 = USER
const DISPUTE_CATEGORY_CHOICES = [
  { name: 'Game result', value: 'game' },
  { name: 'Roster', value: 'roster' },
  { name: 'Rules', value: 'rules' },
  { name: 'Conduct', value: 'conduct' },
  { name: 'Other', value: 'other' },
];

const DISPUTE_STATUS_CHOICES = [
  { name: 'Open', value: 'open' },
  { name: 'Assigned', value: 'assigned' },
  { name: 'Resolved', value: 'resolved' },
  { name: 'Dismissed', value: 'dismissed' },
];

const DISPUTE_COMMAND = {
  name: 'dispute',
  description: 'League disputes: open a case, staff queue, assign and decisions',
  options: [
    {
      type: 1,
      name: 'open',
      description: 'Open a dispute case',
      options: [
        {
          type: 3,
          name: 'title',
          description: 'Short title, e.g. Score error in Week 5',
          required: true,
          max_length: 120,
        },
        {
          type: 3,
          name: 'body',
          description: 'What happened and what you want reviewed',
          required: true,
          max_length: 2000,
        },
        {
          type: 3,
          name: 'category',
          description: 'What kind of dispute (default: other)',
          required: false,
          choices: DISPUTE_CATEGORY_CHOICES,
        },
      ],
    },
    {
      type: 1,
      name: 'submit',
      description: 'Submit a dispute with screenshot evidence',
      options: [
        {
          type: 3,
          name: 'title',
          description: 'Short title, e.g. Score error in Week 5',
          required: true,
          max_length: 120,
        },
        {
          type: 3,
          name: 'body',
          description: 'What happened and what you want reviewed',
          required: true,
          max_length: 2000,
        },
        {
          type: 3,
          name: 'category',
          description: 'What kind of dispute (default: other)',
          required: false,
          choices: DISPUTE_CATEGORY_CHOICES,
        },
        {
          type: 11,
          name: 'screenshot',
          description: 'Screenshot showing the problem (saved with the case)',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'list',
      description: 'Disputes in this league',
      options: [
        {
          type: 3,
          name: 'status',
          description: 'Only this status',
          required: false,
          choices: DISPUTE_STATUS_CHOICES,
        },
        {
          type: 4,
          name: 'limit',
          description: 'How many to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'cases',
      description: 'Staff case queue: search and filter disputes',
      options: [
        {
          type: 3,
          name: 'status',
          description: 'Default: active (open + assigned)',
          required: false,
          choices: [{ name: 'Active', value: 'active' }, { name: 'All', value: 'all' }, ...DISPUTE_STATUS_CHOICES],
        },
        {
          type: 3,
          name: 'search',
          description: 'Search title, details, coach or number',
          required: false,
          max_length: 100,
        },
        {
          type: 4,
          name: 'limit',
          description: 'How many to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'assign',
      description: 'Assign a pending dispute to a commissioner or admin',
      options: [
        { type: 3, name: 'dispute', description: 'Dispute number, e.g. D-001', required: true },
        {
          type: 6,
          name: 'staff',
          description: 'Staff member to assign it to (default: you)',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'decide',
      description: 'Record the decision on a dispute (staff only)',
      options: [
        { type: 3, name: 'dispute', description: 'Dispute number, e.g. D-001', required: true },
        {
          type: 3,
          name: 'decision',
          description: 'The ruling and why',
          required: true,
          max_length: 1000,
        },
        {
          type: 3,
          name: 'outcome',
          description: 'Resolved (default) or dismissed',
          required: false,
          choices: [
            { name: 'Resolved', value: 'resolved' },
            { name: 'Dismissed', value: 'dismissed' },
          ],
        },
      ],
    },
    {
      type: 1,
      name: 'history',
      description: 'Recent dispute decisions',
      options: [
        {
          type: 4,
          name: 'limit',
          description: 'How many to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'panel',
      description: 'Post or refresh the dynasty support panel (staff only)',
    },
    {
      type: 1,
      name: 'reconcile',
      description: 'Restore saved dispute rulings on their Discord messages (staff only)',
    },
    {
      type: 1,
      name: 'retry-notifications',
      description: 'Retry failed dispute ruling DMs (staff only)',
    },
  ],
};

// /matchup — game-time requests between coaches. Handlers live in
// src/lib/discord/commands/matchup.ts.
// Option types: 1 = SUB_COMMAND, 3 = STRING, 4 = INTEGER, 6 = USER
export const MATCHUP_COMMAND = {
  name: 'matchup',
  description: 'Game-time requests between coaches',
  options: [
    {
      type: 1,
      name: 'propose',
      description: 'Propose a game time to an opponent',
      options: [
        {
          type: 6,
          name: 'opponent',
          description: 'Coach to send the request to',
          required: true,
        },
        {
          type: 3,
          name: 'time',
          description: 'Proposed game time, e.g. Friday 8 PM ET',
          required: true,
          max_length: 120,
        },
        {
          type: 3,
          name: 'note',
          description: 'Short note for the opponent',
          required: false,
          max_length: 200,
        },
      ],
    },
    {
      type: 1,
      name: 'list',
      description: 'List recent scheduling requests',
      options: [
        {
          type: 4,
          name: 'limit',
          description: 'How many to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'respond',
      description: 'Accept, decline, or counter a request',
      options: [
        {
          type: 3,
          name: 'request',
          description: 'Request number, e.g. M-001',
          required: true,
          max_length: 20,
        },
        {
          type: 3,
          name: 'action',
          description: 'Accept, decline or counter',
          required: true,
          choices: [
            { name: 'Accept', value: 'accept' },
            { name: 'Decline', value: 'decline' },
            { name: 'Counter with a new time', value: 'counter' },
          ],
        },
        {
          type: 3,
          name: 'time',
          description: 'New time when you counter',
          required: false,
          max_length: 120,
        },
        {
          type: 3,
          name: 'note',
          description: 'Short note for the other coach',
          required: false,
          max_length: 200,
        },
      ],
    },
    {
      type: 1,
      name: 'cancel',
      description: 'Cancel an open request',
      options: [
        {
          type: 3,
          name: 'request',
          description: 'Request number, e.g. M-001',
          required: true,
          max_length: 20,
        },
      ],
    },
  ],
};

// /notifications — public announcement channel and categories. Handlers live in
// src/lib/discord/commands/notifications.ts.
// Option types: 1 = SUB_COMMAND, 3 = STRING, 5 = BOOLEAN, 7 = CHANNEL
export const NOTIFICATIONS_COMMAND = {
  name: 'notifications',
  description: 'Public announcements: channel, categories and a test message',
  options: [
    {
      type: 1,
      name: 'channel',
      description: 'Staff: set the public announcement channel',
      options: [
        {
          type: 7,
          name: 'channel',
          description: 'Channel for announcements (default: this channel)',
          required: false,
          channel_types: [0, 5],
        },
      ],
    },
    {
      type: 1,
      name: 'event',
      description: 'Staff: enable or disable an announcement category',
      options: [
        {
          type: 3,
          name: 'event',
          description: 'Announcement category',
          required: true,
          choices: [
            { name: 'Final scores', value: 'results' },
            { name: 'Week and season advances', value: 'advance' },
            { name: 'Playoff and season endings', value: 'playoffs' },
            { name: 'Game-time requests', value: 'matchups' },
          ],
        },
        {
          type: 5,
          name: 'enabled',
          description: 'Turn this category on or off',
          required: true,
        },
      ],
    },
    {
      type: 1,
      name: 'test',
      description: 'Staff: send a test message to the configured channel',
    },
  ],
};

// /panels — refresh the saved public panels. Handlers live in
// src/lib/discord/commands/panels.ts.
export const PANELS_COMMAND = {
  name: 'panels',
  description: 'Refresh saved public panels for a dynasty',
  options: [
    {
      type: 1,
      name: 'refresh',
      description: 'Refresh every existing panel for a dynasty in one go',
    },
  ],
};

// /poll — public polls in the Competition panel channel. Handlers live in
// src/lib/discord/commands/poll.ts.
export const POLL_COMMAND = {
  name: 'poll',
  description: 'Polls posted in the Competition panel channel',
  options: [
    {
      type: 1,
      name: 'create',
      description: 'Publish a public poll in the existing Competition panel',
      options: [
        {
          type: 3,
          name: 'question',
          description: 'Poll question (max 200 characters)',
          required: true,
          max_length: 200,
        },
        {
          type: 3,
          name: 'options',
          description: 'Answers separated by commas (2-10)',
          required: true,
          max_length: 1200,
        },
      ],
    },
  ],
};

// /reliability — one coach's dispute history in this dynasty. Handlers live in
// src/lib/discord/commands/reliability.ts.
// Option types: 1 = SUB_COMMAND, 6 = USER
export const RELIABILITY_COMMAND = {
  name: 'reliability',
  description: 'Coach dispute history and reliability in this dynasty',
  options: [
    {
      type: 1,
      name: 'profile',
      description: 'Show a coach dispute history in this dynasty',
      options: [
        {
          type: 6,
          name: 'coach',
          description: 'Coach to look up (default: you)',
          required: false,
        },
      ],
    },
  ],
};

// /reset-dynasty — back up and restart the dynasty at Off-Season, week 0.
// Handler lives in src/lib/discord/commands/reset-dynasty.ts.
// Option types: 3 = STRING, 5 = BOOLEAN
export const RESET_DYNASTY_COMMAND = {
  name: 'reset-dynasty',
  description: 'Back up and restart one dynasty at Off-Season week 0',
  options: [
    {
      type: 5,
      name: 'confirm',
      description: 'Confirm the reset (a backup is saved first)',
      required: true,
    },
    {
      type: 3,
      name: 'note',
      description: 'Short note saved on the backup',
      required: false,
      max_length: 80,
    },
  ],
};

// /season-schedule — import the whole season schedule from one paste.
// Handler lives in src/lib/discord/commands/season-schedule.ts.
export const SEASON_SCHEDULE_COMMAND = {
  name: 'season-schedule',
  description: 'Import the entire season schedule once',
  options: [
    {
      type: 3,
      name: 'schedule',
      description: 'Games with weeks, e.g. Week 1: Alabama vs Georgia',
      required: true,
      max_length: 6000,
    },
  ],
};

// /teamnotifications — notification delivery history, health and alerts.
// Handlers live in src/lib/discord/commands/teamnotifications.ts.
// Option types: 1 = SUB_COMMAND, 4 = INTEGER
export const TEAMNOTIFICATIONS_COMMAND = {
  name: 'teamnotifications',
  description: 'Notification delivery history, health and alerts',
  options: [
    {
      type: 1,
      name: 'alerts',
      description: 'Check for repeated notification failures and counts',
      options: [
        {
          type: 4,
          name: 'days',
          description: 'How many days back to check (default 14, max 90)',
          required: false,
          min_value: 1,
          max_value: 90,
        },
      ],
    },
    {
      type: 1,
      name: 'export',
      description: 'Export recent notification history as a CSV attachment',
      options: [
        {
          type: 4,
          name: 'days',
          description: 'How many days back to export (default 30, max 90)',
          required: false,
          min_value: 1,
          max_value: 90,
        },
      ],
    },
    {
      type: 1,
      name: 'health',
      description: 'View notification delivery outcomes and counts',
      options: [
        {
          type: 4,
          name: 'days',
          description: 'How many days back to check (default 30, max 90)',
          required: false,
          min_value: 1,
          max_value: 90,
        },
      ],
    },
    {
      type: 1,
      name: 'history',
      description: 'Browse recent notification events and failures',
      options: [
        {
          type: 3,
          name: 'status',
          description: 'Filter by outcome (default: all)',
          required: false,
          choices: [
            { name: 'All outcomes', value: 'all' },
            { name: 'Sent', value: 'sent' },
            { name: 'Failed', value: 'failed' },
            { name: 'Skipped', value: 'skipped' },
          ],
        },
        {
          type: 4,
          name: 'limit',
          description: 'Records to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'retention',
      description: 'View or configure how many notification events to keep',
      options: [
        {
          type: 4,
          name: 'days',
          description: 'Days to keep (omit to view the current setting)',
          required: false,
          min_value: 1,
          max_value: 365,
        },
      ],
    },
    {
      type: 1,
      name: 'status',
      description: 'Check channel configuration, permissions, and delivery',
    },
    {
      type: 1,
      name: 'summary',
      description: 'View a compact notification delivery summary',
      options: [
        {
          type: 4,
          name: 'days',
          description: 'Days to summarize (default 7, max 90)',
          required: false,
          min_value: 1,
          max_value: 90,
        },
      ],
    },
    {
      type: 1,
      name: 'test',
      description: 'Send a test embed to the configured team channel',
    },
    {
      type: 1,
      name: 'timeline',
      description: 'View the notification incident timeline and recovery',
      options: [
        {
          type: 4,
          name: 'days',
          description: 'Days to review (default 7, max 90)',
          required: false,
          min_value: 1,
          max_value: 90,
        },
      ],
    },
  ],
};

// /week-control — commissioner override for the dynasty clock.
// Handler lives in src/lib/discord/commands/week-control.ts.
// Option types: 3 = STRING, 4 = INTEGER
export const WEEK_CONTROL_COMMAND = {
  name: 'week-control',
  description: "Commissioner: set, advance, or regress a dynasty's week",
  options: [
    {
      type: 3,
      name: 'action',
      description: 'What to do with the dynasty week',
      required: true,
      choices: [
        { name: 'Advance one step', value: 'advance' },
        { name: 'Set a week', value: 'set' },
        { name: 'Regress a week', value: 'regress' },
      ],
    },
    {
      type: 4,
      name: 'week',
      description: 'Week to move to (needed for set; target for regress)',
      required: false,
      min_value: 0,
      max_value: 60,
    },
    {
      type: 3,
      name: 'phase',
      description: 'Phase to set (optional; default: current phase)',
      required: false,
      choices: [
        { name: 'Setup', value: 'setup' },
        { name: 'Preseason', value: 'preseason' },
        { name: 'Regular season', value: 'regular' },
        { name: 'Playoffs', value: 'postseason' },
        { name: 'Off-season', value: 'offseason' },
      ],
    },
  ],
};

// /weekly-ops — official weekly matchup posts.
// Handlers live in src/lib/discord/commands/weekly-ops.ts.
// Option types: 1 = SUB_COMMAND, 3 = STRING, 4 = INTEGER, 7 = CHANNEL
export const WEEKLY_OPS_COMMAND = {
  name: 'weekly-ops',
  description: 'Publish and manage official weekly matchup posts',
  options: [
    {
      type: 1,
      name: 'add',
      description: 'Publish an official matchup',
      options: [
        { type: 3, name: 'home', description: 'Home team name or abbreviation', required: true },
        { type: 3, name: 'away', description: 'Away team name or abbreviation', required: true },
        {
          type: 4,
          name: 'week',
          description: 'Week number (default: the current dynasty week)',
          required: false,
          min_value: 0,
          max_value: 60,
        },
        {
          type: 3,
          name: 'note',
          description: 'Short note under the matchup (optional)',
          required: false,
          max_length: 200,
        },
        {
          type: 7,
          name: 'channel',
          description: 'Channel to post in (default: announcement channel)',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'edit',
      description: 'Edit an official matchup',
      options: [
        {
          type: 3,
          name: 'id',
          description: 'Item id from /weekly-ops add or list',
          required: true,
        },
        { type: 3, name: 'home', description: 'New home team (optional)', required: false },
        { type: 3, name: 'away', description: 'New away team (optional)', required: false },
        {
          type: 4,
          name: 'week',
          description: 'New week number (optional)',
          required: false,
          min_value: 0,
          max_value: 60,
        },
        {
          type: 3,
          name: 'note',
          description: 'New note; use - to clear it (optional)',
          required: false,
          max_length: 200,
        },
      ],
    },
    {
      type: 1,
      name: 'feature',
      description: 'Set Game of the Week',
      options: [
        {
          type: 3,
          name: 'id',
          description: 'Published item to feature (optional)',
          required: false,
        },
        {
          type: 3,
          name: 'home',
          description: 'Home team (when no id is given)',
          required: false,
        },
        {
          type: 3,
          name: 'away',
          description: 'Away team (when no id is given)',
          required: false,
        },
        {
          type: 4,
          name: 'week',
          description: 'Week for the matchup (default: current week)',
          required: false,
          min_value: 0,
          max_value: 60,
        },
        {
          type: 7,
          name: 'channel',
          description: 'Channel to post in when publishing a new card',
          required: false,
        },
      ],
    },
    {
      type: 1,
      name: 'list',
      description: 'View official weekly matchups',
      options: [
        {
          type: 4,
          name: 'week',
          description: 'Only show items for this week',
          required: false,
          min_value: 0,
          max_value: 60,
        },
      ],
    },
    {
      type: 1,
      name: 'remove',
      description: 'Remove official matchup',
      options: [
        {
          type: 3,
          name: 'id',
          description: 'Item id from /weekly-ops add or list',
          required: true,
        },
      ],
    },
    {
      type: 1,
      name: 'team-season',
      description: 'View every scheduled game for one team this season',
      options: [
        {
          type: 3,
          name: 'team',
          description: 'Team name or abbreviation',
          required: true,
        },
      ],
    },
  ],
};

// /awards — staff review of recorded season awards. Handler lives in
// src/lib/discord/commands/awards.ts.
// Option types: 1 = SUB_COMMAND, 4 = INTEGER
export const AWARDS_COMMAND = {
  name: 'awards',
  description: 'Staff: review recorded season awards',
  options: [
    {
      type: 1,
      name: 'review',
      description: 'Review the award records for a season',
      options: [
        {
          type: 4,
          name: 'season',
          description: 'Season number (default: current season)',
          required: false,
          min_value: 1,
          max_value: 100,
        },
        {
          type: 4,
          name: 'limit',
          description: 'Awards to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
  ],
};

// /community — community requests: channel setup, pending queue and review.
// Handlers live in src/lib/discord/commands/community.ts.
// Option types: 1 = SUB_COMMAND, 3 = STRING, 4 = INTEGER, 5 = BOOLEAN, 7 = CHANNEL
export const COMMUNITY_COMMAND = {
  name: 'community',
  description: 'Community requests: channel setup, pending queue and review',
  options: [
    {
      type: 1,
      name: 'setup',
      description: 'Staff: set the community requests channel',
      options: [
        {
          type: 7,
          name: 'channel',
          description: 'Channel for community requests (default: this channel)',
          required: false,
          channel_types: [0, 5],
        },
      ],
    },
    {
      type: 1,
      name: 'queue',
      description: 'Staff: view community requests waiting for review',
      options: [
        {
          type: 3,
          name: 'status',
          description: 'Filter by status (default: pending)',
          required: false,
          choices: [
            { name: 'Pending', value: 'pending' },
            { name: 'Approved', value: 'approved' },
            { name: 'Declined', value: 'declined' },
            { name: 'All', value: 'all' },
          ],
        },
        {
          type: 4,
          name: 'limit',
          description: 'Requests to show (default 10, max 25)',
          required: false,
          min_value: 1,
          max_value: 25,
        },
      ],
    },
    {
      type: 1,
      name: 'review',
      description: 'Staff: approve, decline or reopen one community request',
      options: [
        {
          type: 3,
          name: 'request',
          description: 'Request id from /community queue',
          required: true,
        },
        {
          type: 3,
          name: 'action',
          description: 'What to do with the request',
          required: true,
          choices: [
            { name: 'Approve', value: 'approved' },
            { name: 'Decline', value: 'declined' },
            { name: 'Reopen', value: 'pending' },
          ],
        },
        {
          type: 3,
          name: 'note',
          description: 'Short note saved with the review (optional)',
          required: false,
          max_length: 400,
        },
      ],
    },
  ],
};

// /database-recovery — staff data checks and restore from a saved backup.
// Handlers live in src/lib/discord/commands/database-recovery.ts.
// Option types: 1 = SUB_COMMAND, 3 = STRING, 5 = BOOLEAN
export const DATABASE_RECOVERY_COMMAND = {
  name: 'database-recovery',
  description: 'Staff: verify dynasty data or restore it from a backup',
  options: [
    {
      type: 1,
      name: 'verify',
      description: 'Check dynasty data for problems',
    },
    {
      type: 1,
      name: 'restore',
      description: 'Restore dynasty data from a saved backup (staff only)',
      options: [
        {
          type: 3,
          name: 'backup',
          description: 'Backup id from /league backup-list',
          required: true,
        },
        {
          type: 5,
          name: 'confirm',
          description: 'Save a safety copy first, then restore this backup',
          required: true,
        },
      ],
    },
  ],
};

export const RISE_DYNASTY_COMMANDS = [
  GAME_COMMAND,
  PACKET_COMMAND,
  DYNASTY_COMMAND,
  TEAMS_COMMAND,
  STANDINGS_COMMAND,
  SEASON_COMMAND,
  WEEK_COMMAND,
  ADVANCE_COMMAND,
  COMMISSIONER_CENTER_COMMAND,
  ADVANCE_AUDIT_COMMAND,
  MOTION_COMMAND,
  SCOUT_COMMAND,
  DRAFT_COMMAND,
  COACH_COMMAND,
  DEVELOPMENT_COMMAND,
  DISPUTE_COMMAND,
  LEAGUE_COMMAND,
  LEAGUE_ADMIN_COMMAND,
  MATCHUP_COMMAND,
  NOTIFICATIONS_COMMAND,
  PANELS_COMMAND,
  POLL_COMMAND,
  RELIABILITY_COMMAND,
  RESET_DYNASTY_COMMAND,
  SEASON_SCHEDULE_COMMAND,
  TEAMNOTIFICATIONS_COMMAND,
  IMPORT_SCREENSHOT_COMMAND,
  WEEK_CONTROL_COMMAND,
  WEEKLY_OPS_COMMAND,
  AWARDS_COMMAND,
  COMMUNITY_COMMAND,
  DATABASE_RECOVERY_COMMAND,
];
