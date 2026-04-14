import { Command } from "commander";
import { registerAuthCommands } from "./commands/auth.js";
import { registerInstanceCommands } from "./commands/instance.js";
import { registerConfigCommands } from "./commands/config-cmd.js";
import { registerProjectCommands } from "./commands/project.js";
import { registerIssueCommands } from "./commands/issue.js";
import { registerStateCommands } from "./commands/state.js";
import { registerLabelCommands } from "./commands/label.js";
import { registerCycleCommands } from "./commands/cycle.js";
import { registerModuleCommands } from "./commands/module.js";
import { registerCommentCommands } from "./commands/comment.js";
import { registerActivityCommands } from "./commands/activity.js";
import { registerPageCommands } from "./commands/page.js";
import { registerMemberCommands } from "./commands/member.js";
import { registerCustomerCommands } from "./commands/customer.js";
import { registerPropertyCommands } from "./commands/property.js";
import { registerEstimateCommands } from "./commands/estimate.js";
import { registerIntakeCommands } from "./commands/intake.js";
import { registerAttachmentCommands } from "./commands/attachment.js";
import { registerCompletionCommands } from "./commands/completion.js";

export function createProgram(): Command {
  const program = new Command();

  program
    .name("monoplane")
    .description(
      "CLI for Plane project management — works with Plane Cloud and self-hosted instances"
    )
    .version("0.1.0");

  // Auth & config
  registerAuthCommands(program);
  registerInstanceCommands(program);
  registerConfigCommands(program);

  // Resources
  registerProjectCommands(program);
  registerIssueCommands(program);
  registerStateCommands(program);
  registerLabelCommands(program);
  registerCycleCommands(program);
  registerModuleCommands(program);
  registerCommentCommands(program);
  registerActivityCommands(program);
  registerPageCommands(program);
  registerMemberCommands(program);
  registerCustomerCommands(program);
  registerPropertyCommands(program);
  registerEstimateCommands(program);
  registerIntakeCommands(program);
  registerAttachmentCommands(program);

  // Shell completions
  registerCompletionCommands(program);

  return program;
}
