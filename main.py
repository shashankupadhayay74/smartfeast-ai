from agents import AVAILABLE_AGENTS
from config import APP_NAME


def main() -> None:
    """List the agents without starting any design or development work."""
    print(f"Welcome to {APP_NAME}")
    print("Available agents:")
    for agent in AVAILABLE_AGENTS:
        print(f"- {agent.name}")


if __name__ == "__main__":
    main()
