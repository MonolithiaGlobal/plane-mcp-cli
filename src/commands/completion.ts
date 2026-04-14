import { Command } from "commander";

export function registerCompletionCommands(program: Command): void {
  const cmd = program
    .command("completion")
    .description("Generate shell completion scripts");

  cmd
    .command("bash")
    .description("Output bash completion script")
    .action(() => {
      console.log(bashCompletion());
    });

  cmd
    .command("zsh")
    .description("Output zsh completion script")
    .action(() => {
      console.log(zshCompletion());
    });

  cmd
    .command("fish")
    .description("Output fish completion script")
    .action(() => {
      console.log(fishCompletion());
    });
}

function bashCompletion(): string {
  return `# monoplane bash completion
# Add to ~/.bashrc: eval "$(monoplane completion bash)"

_monoplane_completions() {
  local cur prev commands subcommands
  cur="\${COMP_WORDS[COMP_CWORD]}"
  prev="\${COMP_WORDS[COMP_CWORD-1]}"

  commands="auth me instance config project issue state label cycle module comment activity page member invitation customer property type estimate intake attachment completion help"

  case "\${COMP_WORDS[1]}" in
    auth) subcommands="login status" ;;
    instance) subcommands="add list switch remove update" ;;
    config) subcommands="set get" ;;
    project) subcommands="list create view update delete archive unarchive" ;;
    issue) subcommands="list create view update delete search" ;;
    state) subcommands="list create view update delete" ;;
    label) subcommands="list create view update delete" ;;
    cycle) subcommands="list create view update delete add-issue remove-issue archive unarchive" ;;
    module) subcommands="list create view update delete add-issue remove-issue archive unarchive" ;;
    comment) subcommands="list create view update delete" ;;
    activity) subcommands="list view" ;;
    page) subcommands="list create view" ;;
    member) subcommands="list view" ;;
    invitation) subcommands="list create view update delete" ;;
    customer) subcommands="list create view update delete" ;;
    property) subcommands="list create view update delete" ;;
    type) subcommands="list view" ;;
    estimate) subcommands="list create view update delete" ;;
    intake) subcommands="list create view update delete" ;;
    attachment) subcommands="list upload delete" ;;
    completion) subcommands="bash zsh fish" ;;
    *) subcommands="" ;;
  esac

  if [ \${COMP_CWORD} -eq 1 ]; then
    COMPREPLY=( $(compgen -W "\${commands}" -- "\${cur}") )
  elif [ \${COMP_CWORD} -eq 2 ]; then
    COMPREPLY=( $(compgen -W "\${subcommands}" -- "\${cur}") )
  fi
}

complete -F _monoplane_completions monoplane`;
}

function zshCompletion(): string {
  return `#compdef monoplane
# monoplane zsh completion
# Add to ~/.zshrc: eval "$(monoplane completion zsh)"

_monoplane() {
  local -a commands subcommands

  commands=(
    'auth:Manage authentication'
    'me:Show current authenticated user'
    'instance:Manage Plane instances'
    'config:Manage CLI configuration'
    'project:Manage projects'
    'issue:Manage work items'
    'state:Manage work item states'
    'label:Manage project labels'
    'cycle:Manage cycles'
    'module:Manage modules'
    'comment:Manage work item comments'
    'activity:View work item activity'
    'page:Manage pages'
    'member:View members'
    'invitation:Manage invitations'
    'customer:Manage customers'
    'property:Manage custom properties'
    'type:Manage work item types'
    'estimate:Manage estimates'
    'intake:Manage intake issues'
    'attachment:Manage attachments'
    'completion:Generate shell completions'
    'help:Show help'
  )

  if (( CURRENT == 2 )); then
    _describe 'command' commands
  elif (( CURRENT == 3 )); then
    case \${words[2]} in
      auth) subcommands=('login:Set API key' 'status:Show auth status') ;;
      instance) subcommands=('add:Register instance' 'list:List instances' 'switch:Switch instance' 'remove:Remove instance' 'update:Update instance') ;;
      config) subcommands=('set:Set config value' 'get:Get config value') ;;
      project) subcommands=('list:List projects' 'create:Create project' 'view:View project' 'update:Update project' 'delete:Delete project' 'archive:Archive project' 'unarchive:Unarchive project') ;;
      issue) subcommands=('list:List work items' 'create:Create work item' 'view:View work item' 'update:Update work item' 'delete:Delete work item' 'search:Search work items') ;;
      state) subcommands=('list:List states' 'create:Create state' 'view:View state' 'update:Update state' 'delete:Delete state') ;;
      label) subcommands=('list:List labels' 'create:Create label' 'view:View label' 'update:Update label' 'delete:Delete label') ;;
      cycle) subcommands=('list:List cycles' 'create:Create cycle' 'view:View cycle' 'update:Update cycle' 'delete:Delete cycle' 'add-issue:Add work items' 'remove-issue:Remove work item' 'archive:Archive' 'unarchive:Unarchive') ;;
      module) subcommands=('list:List modules' 'create:Create module' 'view:View module' 'update:Update module' 'delete:Delete module' 'add-issue:Add work items' 'remove-issue:Remove work item' 'archive:Archive' 'unarchive:Unarchive') ;;
      comment) subcommands=('list:List comments' 'create:Add comment' 'view:View comment' 'update:Update comment' 'delete:Delete comment') ;;
      activity) subcommands=('list:List activity' 'view:View activity') ;;
      page) subcommands=('list:List pages' 'create:Create page' 'view:View page') ;;
      member) subcommands=('list:List members' 'view:View member') ;;
      invitation) subcommands=('list:List invitations' 'create:Invite user' 'view:View invitation' 'update:Update invitation' 'delete:Revoke invitation') ;;
      customer) subcommands=('list:List customers' 'create:Add customer' 'view:View customer' 'update:Update customer' 'delete:Delete customer') ;;
      property) subcommands=('list:List properties' 'create:Create property' 'view:View property' 'update:Update property' 'delete:Delete property') ;;
      type) subcommands=('list:List types' 'view:View type') ;;
      estimate) subcommands=('list:List estimates' 'create:Create estimate' 'view:View estimate' 'update:Update estimate' 'delete:Delete estimate') ;;
      intake) subcommands=('list:List intake issues' 'create:Create intake issue' 'view:View intake issue' 'update:Update intake issue' 'delete:Delete intake issue') ;;
      attachment) subcommands=('list:List attachments' 'upload:Upload attachment' 'delete:Delete attachment') ;;
      completion) subcommands=('bash:Bash completion' 'zsh:Zsh completion' 'fish:Fish completion') ;;
    esac
    _describe 'subcommand' subcommands
  fi
}

_monoplane`;
}

function fishCompletion(): string {
  return `# monoplane fish completion
# Add to ~/.config/fish/completions/monoplane.fish

# Disable file completions
complete -c monoplane -f

# Top-level commands
complete -c monoplane -n '__fish_use_subcommand' -a auth -d 'Manage authentication'
complete -c monoplane -n '__fish_use_subcommand' -a me -d 'Show current user'
complete -c monoplane -n '__fish_use_subcommand' -a instance -d 'Manage Plane instances'
complete -c monoplane -n '__fish_use_subcommand' -a config -d 'Manage CLI configuration'
complete -c monoplane -n '__fish_use_subcommand' -a project -d 'Manage projects'
complete -c monoplane -n '__fish_use_subcommand' -a issue -d 'Manage work items'
complete -c monoplane -n '__fish_use_subcommand' -a state -d 'Manage states'
complete -c monoplane -n '__fish_use_subcommand' -a label -d 'Manage labels'
complete -c monoplane -n '__fish_use_subcommand' -a cycle -d 'Manage cycles'
complete -c monoplane -n '__fish_use_subcommand' -a module -d 'Manage modules'
complete -c monoplane -n '__fish_use_subcommand' -a comment -d 'Manage comments'
complete -c monoplane -n '__fish_use_subcommand' -a activity -d 'View activity'
complete -c monoplane -n '__fish_use_subcommand' -a page -d 'Manage pages'
complete -c monoplane -n '__fish_use_subcommand' -a member -d 'View members'
complete -c monoplane -n '__fish_use_subcommand' -a invitation -d 'Manage invitations'
complete -c monoplane -n '__fish_use_subcommand' -a customer -d 'Manage customers'
complete -c monoplane -n '__fish_use_subcommand' -a property -d 'Manage custom properties'
complete -c monoplane -n '__fish_use_subcommand' -a type -d 'Manage work item types'
complete -c monoplane -n '__fish_use_subcommand' -a estimate -d 'Manage estimates'
complete -c monoplane -n '__fish_use_subcommand' -a intake -d 'Manage intake issues'
complete -c monoplane -n '__fish_use_subcommand' -a attachment -d 'Manage attachments'
complete -c monoplane -n '__fish_use_subcommand' -a completion -d 'Shell completions'

# auth subcommands
complete -c monoplane -n '__fish_seen_subcommand_from auth' -a login -d 'Set API key'
complete -c monoplane -n '__fish_seen_subcommand_from auth' -a status -d 'Show auth status'

# instance subcommands
complete -c monoplane -n '__fish_seen_subcommand_from instance' -a add -d 'Register instance'
complete -c monoplane -n '__fish_seen_subcommand_from instance' -a list -d 'List instances'
complete -c monoplane -n '__fish_seen_subcommand_from instance' -a switch -d 'Switch instance'
complete -c monoplane -n '__fish_seen_subcommand_from instance' -a remove -d 'Remove instance'
complete -c monoplane -n '__fish_seen_subcommand_from instance' -a update -d 'Update instance'

# project subcommands
complete -c monoplane -n '__fish_seen_subcommand_from project' -a 'list create view update delete archive unarchive'

# issue subcommands
complete -c monoplane -n '__fish_seen_subcommand_from issue' -a 'list create view update delete search'

# cycle subcommands
complete -c monoplane -n '__fish_seen_subcommand_from cycle' -a 'list create view update delete add-issue remove-issue archive unarchive'

# module subcommands
complete -c monoplane -n '__fish_seen_subcommand_from module' -a 'list create view update delete add-issue remove-issue archive unarchive'

# comment subcommands
complete -c monoplane -n '__fish_seen_subcommand_from comment' -a 'list create view update delete'

# page, member, invitation, customer, property, estimate, intake, attachment
complete -c monoplane -n '__fish_seen_subcommand_from page' -a 'list create view'
complete -c monoplane -n '__fish_seen_subcommand_from member' -a 'list view'
complete -c monoplane -n '__fish_seen_subcommand_from invitation' -a 'list create view update delete'
complete -c monoplane -n '__fish_seen_subcommand_from customer' -a 'list create view update delete'
complete -c monoplane -n '__fish_seen_subcommand_from property' -a 'list create view update delete'
complete -c monoplane -n '__fish_seen_subcommand_from type' -a 'list view'
complete -c monoplane -n '__fish_seen_subcommand_from estimate' -a 'list create view update delete'
complete -c monoplane -n '__fish_seen_subcommand_from intake' -a 'list create view update delete'
complete -c monoplane -n '__fish_seen_subcommand_from attachment' -a 'list upload delete'
complete -c monoplane -n '__fish_seen_subcommand_from completion' -a 'bash zsh fish'`;
}
