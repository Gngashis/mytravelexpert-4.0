#!/bin/zsh

# Script to set up Git worktrees for agents
# Usage: ./setup_agent_worktrees.sh

# List of agents to create worktrees for
AGENTS=("qoder" "antigravity" "opencode" "devin")

# Base directory for worktrees
WORKTREES_DIR="agent_worktrees"

# Create the worktrees directory if it doesn't exist
mkdir -p "$WORKTREES_DIR"

# Function to create a worktree for an agent
create_worktree() {
    local agent="$1"
    local worktree_path="$WORKTREES_DIR/$agent"
    
    # Create a dedicated branch for the agent
    git checkout -b "agent/$agent" || {
        echo "Branch agent/$agent already exists. Skipping."
        return 0
    }
    
    # Create the worktree
    git worktree add "$worktree_path" "agent/$agent" || {
        echo "Worktree for $agent already exists. Skipping."
        return 0
    }
    
    echo "Created worktree for $agent at $worktree_path"
}

# Create worktrees for all agents
for agent in "${AGENTS[@]}"; do
    create_worktree "$agent"
    
    # Change to the worktree directory
    cd "$WORKTREES_DIR/$agent" || exit 1
    
    # Initialize a basic setup (e.g., install dependencies)
    echo "Setting up $agent worktree."
    cd - || exit 1
    
    echo "----------------------------------------"
    echo "Worktree setup complete for $agent"
    echo "----------------------------------------"
    echo ""
