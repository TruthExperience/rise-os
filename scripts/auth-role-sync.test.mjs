// Tests for Phase 2 authentication role sync planning helpers.
// Run with plain Node: `npm run test:auth`.
import test from "node:test";
import assert from "node:assert/strict";
import { planDiscordRoleSync } from "../src/lib/pitboss/role-sync-plan.ts";

const ROLES = {
  commissioner: "r-commissioner",
  steward: "r-steward",
  driverA: "r-driver-a",
  driverB: "r-driver-b",
  headSteward: "r-head-steward",
};

test("grants and removes single-role flags from PitBoss flags", () => {
  const plan = planDiscordRoleSync({
    mappings: [
      { discord_role_id: ROLES.commissioner, flag: "is_commissioner" },
      { discord_role_id: ROLES.steward, flag: "is_steward" },
    ],
    members: [
      {
        name: "Alice",
        discordId: "111",
        flags: { is_commissioner: true, is_steward: false },
        currentRoles: [ROLES.steward],
      },
      {
        name: "Bob",
        discordId: "222",
        flags: { is_commissioner: true, is_steward: true },
        currentRoles: [ROLES.commissioner, ROLES.steward],
      },
    ],
  });

  assert.equal(plan.membersChecked, 2);
  assert.equal(plan.grantCount, 1);
  assert.equal(plan.removeCount, 1);
  assert.deepEqual(plan.actions, [
    {
      discordId: "111",
      name: "Alice",
      grant: [ROLES.commissioner],
      remove: [ROLES.steward],
    },
  ]);
  assert.deepEqual(plan.skippedFlags, []);
});

test("skips a flag mapped to multiple roles unless a driver role is configured", () => {
  const mappings = [
    { discord_role_id: ROLES.driverA, flag: "is_driver" },
    { discord_role_id: ROLES.driverB, flag: "is_driver" },
  ];
  const members = [
    {
      name: "Driver",
      discordId: "333",
      flags: { is_driver: true },
      currentRoles: [],
    },
  ];

  const ambiguous = planDiscordRoleSync({ mappings, members });
  assert.equal(ambiguous.actions.length, 0);
  assert.deepEqual(ambiguous.skippedFlags, [
    { flag: "is_driver", roleIds: [ROLES.driverA, ROLES.driverB] },
  ]);

  const configured = planDiscordRoleSync({
    mappings,
    members,
    driverRoleId: ROLES.driverB,
  });
  assert.deepEqual(configured.actions, [
    {
      discordId: "333",
      name: "Driver",
      grant: [ROLES.driverB],
      remove: [],
    },
  ]);
  assert.deepEqual(configured.skippedFlags, []);
});

test("does not remove a role still wanted by another true flag", () => {
  const plan = planDiscordRoleSync({
    mappings: [
      { discord_role_id: ROLES.headSteward, flag: "is_head_steward" },
      { discord_role_id: ROLES.headSteward, flag: "is_steward" },
    ],
    members: [
      {
        name: "Steward",
        discordId: "444",
        flags: { is_head_steward: true, is_steward: false },
        currentRoles: [ROLES.headSteward],
      },
    ],
  });

  assert.equal(plan.actions.length, 0);
  assert.equal(plan.managedFlags.includes("is_head_steward"), true);
  assert.equal(plan.managedFlags.includes("is_steward"), true);
});

test("never removes mapped roles from a league owner but still grants missing roles", () => {
  const plan = planDiscordRoleSync({
    everyoneRoleId: "guild-1",
    mappings: [
      { discord_role_id: "guild-1", flag: "is_driver" },
      { discord_role_id: ROLES.steward, flag: "is_steward" },
    ],
    members: [
      {
        name: "Owner",
        discordId: "555",
        isOwner: true,
        flags: { is_owner: true, is_bsac_chief: true, is_steward: false },
        currentRoles: [ROLES.steward],
      },
      {
        name: "Owner missing role",
        discordId: "556",
        isOwner: true,
        flags: { is_owner: true, is_steward: true },
        currentRoles: [],
      },
    ],
  });

  assert.deepEqual(plan.managedFlags, ["is_steward"]);
  assert.deepEqual(plan.skippedFlags, []);
  assert.equal(plan.protectedMembers, 2);
  assert.deepEqual(plan.actions, [
    {
      discordId: "556",
      name: "Owner missing role",
      grant: [ROLES.steward],
      remove: [],
    },
  ]);
});

test("protects the Discord server owner from role removal", () => {
  const plan = planDiscordRoleSync({
    mappings: [{ discord_role_id: ROLES.steward, flag: "is_steward" }],
    protectedDiscordIds: ["777"],
    members: [
      {
        name: "Server owner",
        discordId: "777",
        flags: { is_steward: false },
        currentRoles: [ROLES.steward],
      },
      {
        name: "Regular member",
        discordId: "888",
        flags: { is_steward: false },
        currentRoles: [ROLES.steward],
      },
    ],
  });

  assert.equal(plan.protectedMembers, 1);
  assert.deepEqual(plan.actions, [
    {
      discordId: "888",
      name: "Regular member",
      grant: [],
      remove: [ROLES.steward],
    },
  ]);
});

test("reports members without a linked Discord account and leaves aligned members alone", () => {
  const plan = planDiscordRoleSync({
    mappings: [{ discord_role_id: ROLES.commissioner, flag: "is_commissioner" }],
    members: [
      {
        name: "Email only",
        discordId: null,
        flags: { is_commissioner: true },
        currentRoles: [],
      },
      {
        name: "Aligned",
        discordId: "666",
        flags: { is_commissioner: true },
        currentRoles: [ROLES.commissioner],
      },
    ],
  });

  assert.equal(plan.membersChecked, 1);
  assert.deepEqual(plan.actions, []);
  assert.deepEqual(plan.skippedMembers, [
    { name: "Email only", reason: "No Discord account linked" },
  ]);
});
