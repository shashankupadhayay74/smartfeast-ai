"""Collect the agent classes in the order shown at startup."""

from .requirement_analyzer import RequirementAnalyzer
from .design_agent import DesignAgent
from .development_agent import DevelopmentAgent

# Keep classes here so listing agents does not need to create instances.
AVAILABLE_AGENTS = (RequirementAnalyzer, DesignAgent, DevelopmentAgent)
