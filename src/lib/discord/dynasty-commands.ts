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

export const RISE_DYNASTY_COMMANDS = [GAME_COMMAND, PACKET_COMMAND];
