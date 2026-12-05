// src/lib/discord/command-validation.ts
//
// Discord checks every application-command definition when it is written, and
// refuses the WHOLE command with 50035 "Invalid Form Body" on the first problem
// it finds. That costs a production round trip per mistake, and the command
// simply does not exist until it is fixed: /sign-driver stayed unregistered for
// a day because two of its options were in the wrong order.
//
// So the same checks run here first. /api/discord/register-commands calls
// commandListProblems() before it sends anything, and reports every offender in
// one answer with the path Discord would have named (`options[2].options[1]
// .description`), instead of one 400 from Discord at a time.
//
// The rules are Discord's documented ones (Application Command Object and
// Application Command Option Structure), plus the constraints the API enforces
// without documenting them (required options before optional ones, one level of
// subcommand nesting, no mixing subcommands with plain options):
//
//   name          1–32 chars, `^[-_\u02BC\p{L}\p{N}\p{sc=Deva}\p{sc=Thai}]+$`,
//                 lowercase for CHAT_INPUT names and every option name
//   description   1–100 chars; required on CHAT_INPUT commands and on every
//                 option; must be empty on USER and MESSAGE commands
//   options       max 25 per level; unique names per level; only on CHAT_INPUT
//                 commands and on SUB_COMMAND / SUB_COMMAND_GROUP options
//   nesting       command → (subcommand | subcommand group → subcommand), one
//                 level deep; a group holds only subcommands; no mixing
//   required      only on plain options, and every required option before the
//                 first optional one
//   choices       max 25, name 1–100, string value 1–100, only on STRING /
//                 INTEGER / NUMBER, never together with autocomplete
//   min/max_value INTEGER ±(2^53−1), NUMBER ±2^53, whole numbers for INTEGER,
//                 only on INTEGER / NUMBER, min_value ≤ max_value
//   min/max_length only on STRING: min 0–6000, max 1–6000, min ≤ max
//   channel_types only on CHANNEL, from Discord's channel-type values
//   text budget   8000 characters of names, descriptions and choice values per
//                 command, counted across the whole option tree
//   list          100 global CHAT_INPUT commands, one command per name and type

/** One field Discord would refuse, named the way its own 50035 error names it. */
export type CommandProblem = {
  path: string;
  text: string;
  problem: string;
};

/** A problem plus which command in the list it belongs to. */
export type CommandListProblem = CommandProblem & { command: string };

const NAME_MAX = 32;
const DESCRIPTION_MAX = 100;
const CHOICE_NAME_MAX = 100;
const CHOICE_VALUE_MAX = 100;
const MAX_OPTIONS = 25;
const MAX_CHOICES = 25;
const MIN_LENGTH_MAX = 6000;
const MAX_LENGTH_MAX = 6000;
const MAX_TOTAL_TEXT = 8000;
const MAX_CHAT_INPUT_COMMANDS = 100;

// Discord: INTEGER is "any integer between -2^53+1 and 2^53-1", NUMBER "any
// double between -2^53 and 2^53".
const INTEGER_MAX = 2 ** 53 - 1;
const NUMBER_MAX = 2 ** 53;

// CHAT_INPUT command names and option names. `\u02BC` is the modifier letter
// apostrophe Discord allows alongside letters, numbers, `-` and `_`.
const NAME_PATTERN = /^[-_\u02BC\p{L}\p{N}\p{sc=Deva}\p{sc=Thai}]+$/u;

// Application command option types.
const SUB_COMMAND = 1;
const SUB_COMMAND_GROUP = 2;
const STRING = 3;
const INTEGER = 4;
const CHANNEL = 7;
const NUMBER = 10;

const OPTION_TYPES = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
// Types that take a value typed or picked by the user (everything but
// subcommands/groups), and the ones that can carry choices/autocomplete.
const VALUED_OPTION_TYPES = new Set([STRING, INTEGER, NUMBER]);

// Discord's channel types: guild text, DM, guild voice, group DM, category,
// announcement, announcement thread, public thread, private thread, stage,
// directory, forum, media.
const CHANNEL_TYPES = new Set([0, 1, 2, 3, 4, 5, 10, 11, 12, 13, 14, 15, 16]);

/** A value as it should read in an error line, without throwing on objects. */
function show(value: unknown): string {
  if (typeof value === "string") return value;
  if (value === undefined) return "";
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

/**
 * Every rule Discord checks on one command definition, with the path to the
 * field (`options[2].options[1].description`) so it can be read beside the
 * 50035 body Discord would have returned.
 */
export function commandDefinitionProblems(command: unknown): CommandProblem[] {
  const problems: CommandProblem[] = [];
  const add = (path: string, text: unknown, problem: string) => {
    problems.push({ path, text: show(text), problem });
  };

  if (!command || typeof command !== "object" || Array.isArray(command)) {
    add("", command, "a command definition must be an object");
    return problems;
  }
  const root = command as Record<string, unknown>;

  // Command type: 1 CHAT_INPUT (default), 2 USER, 3 MESSAGE.
  const type = root.type === undefined ? 1 : root.type;
  const chatInput = type === 1;
  if (type !== 1 && type !== 2 && type !== 3) {
    add("type", type, "must be 1 (CHAT_INPUT), 2 (USER) or 3 (MESSAGE)");
  }

  // 8000 characters of names, descriptions and choice values per command,
  // counted across the whole option tree.
  let totalText = 0;
  const countText = (value: unknown) => {
    if (typeof value === "string") totalText += value.length;
  };

  const checkName = (path: string, value: unknown, lowercase: boolean) => {
    if (typeof value !== "string") {
      add(path, value, `missing — Discord requires a name of 1–${NAME_MAX} characters`);
      return;
    }
    if (value.length < 1 || value.length > NAME_MAX) {
      add(path, value, `length ${value.length}, Discord allows 1–${NAME_MAX}`);
    }
    if (!NAME_PATTERN.test(value)) {
      add(path, value, "may only contain letters, numbers, hyphens (-) and underscores (_)");
    } else if (lowercase && value !== value.toLowerCase()) {
      add(
        path,
        value,
        "must be lowercase — Discord rejects a name with an upper-case letter that has a lowercase form"
      );
    }
  };

  const checkText = (path: string, value: unknown, min: number, max: number) => {
    if (value === undefined || value === null) {
      add(path, "", `missing — Discord requires ${min}–${max} characters`);
      return;
    }
    if (typeof value !== "string") {
      add(path, value, "must be a string");
      return;
    }
    if (value.length < min || value.length > max) {
      add(path, value, `length ${value.length}, Discord allows ${min}–${max}`);
    }
  };

  // One option array. `container` decides what may appear in it:
  //   "command"    — subcommands, groups, or plain options (never both)
  //   "subcommand" — plain options only
  //   "group"      — subcommands only
  const checkOptions = (
    value: unknown,
    prefix: string,
    container: "command" | "subcommand" | "group"
  ) => {
    const listPath = `${prefix}options`;
    if (!Array.isArray(value)) {
      add(listPath, value, "must be an array of options");
      return;
    }
    if (value.length > MAX_OPTIONS) {
      add(listPath, `${value.length} options`, `maximum ${MAX_OPTIONS} options per level`);
    }

    const seenNames = new Set<string>();
    let sawOptional = false;
    // At the command level, subcommands and plain options cannot be mixed.
    let kind: "subcommand" | "plain" | null = null;

    value.forEach((entry, index) => {
      const path = `${prefix}options[${index}]`;
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
        add(path, entry, "must be an option object");
        return;
      }
      const option = entry as Record<string, unknown>;

      checkName(`${path}.name`, option.name, true);
      countText(option.name);
      checkText(`${path}.description`, option.description, 1, DESCRIPTION_MAX);
      countText(option.description);
      const optionType = option.type;
      if (typeof optionType !== "number" || !OPTION_TYPES.has(optionType)) {
        add(`${path}.type`, optionType, "must be 1–11 (SUB_COMMAND … ATTACHMENT)");
        return;
      }

      if (typeof option.name === "string") {
        if (seenNames.has(option.name)) {
          add(
            `${path}.name`,
            option.name,
            "duplicate name — option names must be unique within one array"
          );
        }
        seenNames.add(option.name);
      }

      const isSubcommand = optionType === SUB_COMMAND;
      const isGroup = optionType === SUB_COMMAND_GROUP;

      if (isSubcommand || isGroup) {
        if (container === "subcommand") {
          add(
            `${path}.type`,
            optionType,
            "subcommands cannot contain another subcommand — Discord nests only command → group → subcommand"
          );
        }
        if (container === "group" && !isSubcommand) {
          add(`${path}.type`, optionType, "a SUB_COMMAND_GROUP may only contain SUB_COMMAND options");
        }
        if (container === "command") {
          if (kind === "plain") {
            add(
              `${path}.type`,
              optionType,
              "cannot mix subcommands with plain options in one command — Discord allows one or the other"
            );
          }
          kind = "subcommand";
        }

        // Fields that only make sense on an option the user fills in.
        if (option.required === true) {
          add(
            `${path}.required`,
            true,
            "not allowed on a SUB_COMMAND or SUB_COMMAND_GROUP — it is a path, not a value"
          );
        }
        for (const key of [
          "choices",
          "autocomplete",
          "min_value",
          "max_value",
          "min_length",
          "max_length",
          "channel_types",
        ]) {
          if (option[key] !== undefined && option[key] !== null) {
            add(`${path}.${key}`, option[key], "not allowed on a SUB_COMMAND or SUB_COMMAND_GROUP");
          }
        }

        if (isGroup && option.options === undefined) {
          add(
            `${path}.options`,
            "",
            "a SUB_COMMAND_GROUP must contain at least one SUB_COMMAND"
          );
        } else if (option.options !== undefined || isGroup) {
          checkOptions(option.options, `${path}.`, isGroup ? "group" : "subcommand");
        }
        return;
      }

      // A plain option: everything else.
      if (container === "group") {
        add(`${path}.type`, optionType, "a SUB_COMMAND_GROUP may only contain SUB_COMMAND options");
      }
      if (container === "command") {
        if (kind === "subcommand") {
          add(
            `${path}.type`,
            optionType,
            "cannot mix subcommands with plain options in one command — Discord allows one or the other"
          );
        }
        kind = "plain";
      }

      // The 50035 that left /sign-driver unregistered: a required option after
      // an optional one.
      if (option.required === true && sawOptional) {
        add(
          `${path}.required`,
          option.name,
          "required option placed after an optional one — Discord requires required options first"
        );
      }
      if (option.required !== true) sawOptional = true;
      if (option.required !== undefined && option.required !== null && typeof option.required !== "boolean") {
        add(`${path}.required`, option.required, "must be a boolean");
      }

      if (option.options !== undefined) {
        add(
          `${path}.options`,
          "",
          "only SUB_COMMAND and SUB_COMMAND_GROUP options can hold nested options"
        );
      }

      if (option.autocomplete !== undefined && typeof option.autocomplete !== "boolean") {
        add(`${path}.autocomplete`, option.autocomplete, "must be a boolean");
      }
      if (option.autocomplete === true && !VALUED_OPTION_TYPES.has(optionType)) {
        add(
          `${path}.autocomplete`,
          true,
          "only STRING, INTEGER and NUMBER options can be autocompleted"
        );
      }

      // min_value / max_value: INTEGER and NUMBER only, inside their ranges.
      const minValue = option.min_value;
      const maxValue = option.max_value;
      if (minValue !== undefined || maxValue !== undefined) {
        if (optionType !== INTEGER && optionType !== NUMBER) {
          add(
            `${path}.min_value`,
            minValue ?? maxValue ?? "",
            "only INTEGER and NUMBER options can have min_value / max_value"
          );
        } else {
          const limit = optionType === INTEGER ? INTEGER_MAX : NUMBER_MAX;
          const label = optionType === INTEGER ? "integer" : "number";
          for (const [key, value] of [
            ["min_value", minValue],
            ["max_value", maxValue],
          ] as const) {
            if (value === undefined || value === null) continue;
            if (typeof value !== "number" || !Number.isFinite(value)) {
              add(`${path}.${key}`, value, "must be a number");
              continue;
            }
            if (optionType === INTEGER && !Number.isInteger(value)) {
              add(`${path}.${key}`, value, "must be a whole number for an INTEGER option");
            }
            if (Math.abs(value) > limit) {
              add(`${path}.${key}`, value, `outside Discord's ${label} range (±${limit})`);
            }
          }
          if (typeof minValue === "number" && typeof maxValue === "number" && minValue > maxValue) {
            add(`${path}.max_value`, maxValue, `must be at least min_value (${minValue})`);
          }
        }
      }

      // min_length / max_length: STRING only.
      const minLength = option.min_length;
      const maxLength = option.max_length;
      if (minLength !== undefined || maxLength !== undefined) {
        if (optionType !== STRING) {
          add(
            `${path}.min_length`,
            minLength ?? maxLength ?? "",
            "only STRING options can have min_length / max_length"
          );
        } else {
          for (const [key, value, lower, upper] of [
            ["min_length", minLength, 0, MIN_LENGTH_MAX],
            ["max_length", maxLength, 1, MAX_LENGTH_MAX],
          ] as const) {
            if (value === undefined || value === null) continue;
            if (typeof value !== "number" || !Number.isInteger(value)) {
              add(`${path}.${key}`, value, "must be a whole number");
              continue;
            }
            if (value < lower || value > upper) {
              add(`${path}.${key}`, value, `must be ${lower}–${upper}`);
            }
          }
          if (typeof minLength === "number" && typeof maxLength === "number" && minLength > maxLength) {
            add(`${path}.max_length`, maxLength, `must be at least min_length (${minLength})`);
          }
        }
      }

      // channel_types: CHANNEL only.
      if (option.channel_types !== undefined) {
        if (optionType !== CHANNEL) {
          add(`${path}.channel_types`, "", "only CHANNEL options can have channel_types");
        } else if (!Array.isArray(option.channel_types) || option.channel_types.length === 0) {
          add(`${path}.channel_types`, option.channel_types, "must be a non-empty array of channel types");
        } else {
          option.channel_types.forEach((channelType, i) => {
            if (typeof channelType !== "number" || !CHANNEL_TYPES.has(channelType)) {
              add(
                `${path}.channel_types[${i}]`,
                channelType,
                "not a Discord channel type (0–5 or 10–16)"
              );
            }
          });
        }
      }

      // choices: STRING / INTEGER / NUMBER only, and never with autocomplete.
      if (option.choices !== undefined) {
        if (!VALUED_OPTION_TYPES.has(optionType)) {
          add(
            `${path}.choices`,
            "",
            "choices are only allowed on STRING, INTEGER and NUMBER options"
          );
        } else if (!Array.isArray(option.choices)) {
          add(`${path}.choices`, option.choices, "must be an array of choices");
        } else {
          if (option.choices.length > MAX_CHOICES) {
            add(
              `${path}.choices`,
              `${option.choices.length} choices`,
              `maximum ${MAX_CHOICES} choices`
            );
          }
          if (option.autocomplete === true) {
            add(`${path}.choices`, "", "choices cannot be combined with autocomplete");
          }
          option.choices.forEach((entry: unknown, i: number) => {
            const choicePath = `${path}.choices[${i}]`;
            if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
              add(choicePath, entry, "must be a choice object");
              return;
            }
            const choice = entry as Record<string, unknown>;
            checkText(`${choicePath}.name`, choice.name, 1, CHOICE_NAME_MAX);
            countText(choice.name);
            const value = choice.value;
            if (optionType === STRING) {
              if (typeof value !== "string") {
                add(`${choicePath}.value`, value, "must be a string for a STRING option");
              } else if (value.length < 1 || value.length > CHOICE_VALUE_MAX) {
                add(
                  `${choicePath}.value`,
                  value,
                  `length ${value.length}, Discord allows 1–${CHOICE_VALUE_MAX}`
                );
              }
              countText(value);
              return;
            }

            if (typeof value !== "number" || !Number.isFinite(value)) {
              add(
                `${choicePath}.value`,
                value,
                optionType === INTEGER ? "must be a number for an INTEGER option" : "must be a number"
              );
              return;
            }
            if (optionType === INTEGER && !Number.isInteger(value)) {
              add(`${choicePath}.value`, value, "must be a whole number for an INTEGER option");
            }
            const limit = optionType === INTEGER ? INTEGER_MAX : NUMBER_MAX;
            if (Math.abs(value) > limit) {
              add(
                `${choicePath}.value`,
                value,
                `outside Discord's ${optionType === INTEGER ? "integer" : "number"} range (±${limit})`
              );
            }
            if (typeof minValue === "number" && value < minValue) {
              add(`${choicePath}.value`, value, `below the option's min_value (${minValue})`);
            }
            if (typeof maxValue === "number" && value > maxValue) {
              add(`${choicePath}.value`, value, `above the option's max_value (${maxValue})`);
            }
          });
        }
      }
    });
  };

  checkName("name", root.name, chatInput);
  countText(root.name);

  if (chatInput) {
    checkText("description", root.description, 1, DESCRIPTION_MAX);
  } else if (typeof root.description === "string" && root.description.length > 0) {
    add("description", root.description, "must be empty for USER and MESSAGE commands");
  }
  countText(root.description);

  if (root.default_member_permissions !== undefined && root.default_member_permissions !== null) {
    const permissions = root.default_member_permissions;
    if (typeof permissions !== "string" || !/^\d+$/.test(permissions)) {
      add(
        "default_member_permissions",
        permissions,
        'must be a permission bit set written as a decimal string, e.g. "8"'
      );
    }
  }
  for (const key of ["nsfw", "dm_permission"] as const) {
    if (root[key] !== undefined && typeof root[key] !== "boolean") {
      add(key, root[key], "must be a boolean");
    }
  }
  if (root.options !== undefined && root.options !== null) {
    if (!chatInput) {
      add("options", "", "only CHAT_INPUT commands can have options");
    } else {
      checkOptions(root.options, "", "command");
    }
  }

  if (totalText > MAX_TOTAL_TEXT) {
    add(
      "",
      `${totalText} characters`,
      `names, descriptions and choice values add up to ${totalText}; Discord allows ${MAX_TOTAL_TEXT} per command`
    );
  }

  return problems;
}

/**
 * Every command in one registration list that Discord would refuse, plus the
 * list-level rules: one command per name and type, and at most 100 global
 * CHAT_INPUT commands.
 */
export function commandListProblems(commands: readonly unknown[]): CommandListProblem[] {
  const problems: CommandListProblem[] = [];
  const seen = new Map<string, number>();
  let chatInput = 0;

  for (const command of commands) {
    const name =
      command && typeof command === "object" && typeof (command as { name?: unknown }).name === "string"
        ? (command as { name: string }).name
        : "(unnamed)";
    for (const problem of commandDefinitionProblems(command)) {
      problems.push({ command: name, ...problem });
    }

    if (!command || typeof command !== "object" || Array.isArray(command)) continue;
    const listed = command as { name?: unknown; type?: unknown };
    const type = listed.type === undefined ? 1 : listed.type;
    if (type === 1) chatInput += 1;
    if (typeof listed.name !== "string") continue;
    const key = `${String(type)}:${listed.name}`;
    const count = seen.get(key) ?? 0;
    seen.set(key, count + 1);
    if (count > 0) {
      problems.push({
        command: listed.name,
        path: "name",
        text: listed.name,
        problem:
          "two commands in this list share a name and type — Discord allows one command per name, so the second write would replace the first",
      });
    }
  }

  if (chatInput > MAX_CHAT_INPUT_COMMANDS) {
    problems.push({
      command: "(list)",
      path: "",
      text: `${chatInput} CHAT_INPUT commands`,
      problem: `Discord allows ${MAX_CHAT_INPUT_COMMANDS} global CHAT_INPUT commands`,
    });
  }

  return problems;
}
